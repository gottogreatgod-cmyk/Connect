/**
 * Maps statically extracted repository symbols onto existing Connect tools
 * and adapters before recommending a new adapter.
 */
import type { RepositoryCodeSymbol } from "@/engine/universal/source-extractor";
import { listTrustedAdapters } from "@/engine/universal/adapter-registry";

export interface ExistingCapabilityForMapping {
  id: string;
  name: string;
  description: string;
  tags?: string[];
  integrationMode?: string;
  availability?: string;
}

export type CompatibilityDecision =
  | "reuse-existing-adapter"
  | "reuse-existing-capability"
  | "extend-existing-capability"
  | "new-adapter-candidate"
  | "manual-review";

export interface CompatibilityMatch {
  symbolId: string;
  symbolName: string;
  decision: CompatibilityDecision;
  confidence: number;
  matchedCapabilityId?: string;
  matchedAdapterId?: string;
  executable: boolean;
  rationale: string;
}

function normalize(value: string): string {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}
function tokens(value: string): Set<string> {
  return new Set(normalize(value).split(" ").filter((part) => part.length > 2));
}
function overlap(left: Set<string>, right: Set<string>): number {
  if (!left.size || !right.size) return 0;
  let common = 0;
  for (const token of left) if (right.has(token)) common++;
  return common / (left.size + right.size - common);
}
function nameScore(sourceName: string, targetName: string): number {
  const left = normalize(sourceName);
  const right = normalize(targetName);
  if (!left || !right) return 0;
  if (left === right) return 1;
  if (left.replace(/\s+/g, "") === right.replace(/\s+/g, "")) return 0.98;
  if (left.includes(right) || right.includes(left)) return 0.88;
  return overlap(tokens(left), tokens(right));
}

export function mapRepositorySymbolsToCapabilities(
  symbols: RepositoryCodeSymbol[],
  existingCapabilities: ExistingCapabilityForMapping[],
): CompatibilityMatch[] {
  const adapters = listTrustedAdapters();
  const results: CompatibilityMatch[] = [];
  for (const symbol of symbols) {
    const sourceText = [
      symbol.name, symbol.description, symbol.signature, symbol.source.sourcePath,
      symbol.dependencies.join(" "),
    ].join(" ");
    const sourceTokens = tokens(sourceText);
    const adapterMatches = adapters.map((adapter) => {
      const contract = adapter.contract;
      const aliases = [contract.name, ...contract.aliases, ...contract.capabilityIds, contract.id];
      const bestName = Math.max(...aliases.map((alias) => nameScore(symbol.name, alias)), 0);
      const related = overlap(sourceTokens, tokens(contract.description + " " + contract.name + " " + contract.capabilityIds.join(" ")));
      return { adapter, score: Math.max(bestName, bestName * 0.7 + related * 0.3) };
    }).sort((a, b) => b.score - a.score);
    const capabilityMatches = existingCapabilities.map((capability) => {
      const bestName = nameScore(symbol.name, capability.name);
      const related = overlap(sourceTokens, tokens(capability.name + " " + capability.description + " " + (capability.tags || []).join(" ")));
      return { capability, score: Math.max(bestName, bestName * 0.65 + related * 0.35) };
    }).sort((a, b) => b.score - a.score);

    const adapterBest = adapterMatches[0];
    const capabilityBest = capabilityMatches[0];
    if (adapterBest && adapterBest.score >= 0.88) {
      results.push({
        symbolId: symbol.id, symbolName: symbol.name,
        decision: "reuse-existing-adapter", confidence: Math.round(adapterBest.score * 1000) / 1000,
        matchedCapabilityId: capabilityBest?.capability.id,
        matchedAdapterId: adapterBest.adapter.contract.id,
        executable: true,
        rationale: "A reviewed, version-controlled Connect adapter already covers this function. Reuse it instead of creating a duplicate.",
      });
      continue;
    }
    if (capabilityBest && capabilityBest.score >= 0.88) {
      const isExecutable = capabilityBest.capability.integrationMode === "execute"
        && capabilityBest.capability.availability === "available";
      results.push({
        symbolId: symbol.id, symbolName: symbol.name,
        decision: isExecutable ? "reuse-existing-capability" : "extend-existing-capability",
        confidence: Math.round(capabilityBest.score * 1000) / 1000,
        matchedCapabilityId: capabilityBest.capability.id,
        matchedAdapterId: adapterBest && adapterBest.score >= 0.82 ? adapterBest.adapter.contract.id : undefined,
        executable: isExecutable && Boolean(adapterBest && adapterBest.score >= 0.82),
        rationale: isExecutable
          ? "An existing Connect capability is a strong match. Verify that its callable handler is registered before routing execution."
          : "A related Connect capability already exists; extend its typed contract or handler rather than creating a parallel feature.",
      });
      continue;
    }
    if (capabilityBest && capabilityBest.score >= 0.58) {
      results.push({
        symbolId: symbol.id, symbolName: symbol.name,
        decision: "extend-existing-capability", confidence: Math.round(capabilityBest.score * 1000) / 1000,
        matchedCapabilityId: capabilityBest.capability.id,
        executable: false,
        rationale: "Partial overlap detected. Review this as an extension to the existing capability before creating a new adapter.",
      });
      continue;
    }
    const licenceKnown = symbol.source.sourceType === "local"
      || Boolean(symbol.source.license && symbol.source.license !== "NOASSERTION" && symbol.source.license !== "NONE");
    const sufficientlyTyped = licenceKnown
      && symbol.exported
      && symbol.inputs.length > 0
      && symbol.inputs.every((item) => item.type !== "unknown")
      && symbol.outputType !== "unknown"
      && symbol.metadataCompleteness >= 0.5;
    results.push({
      symbolId: symbol.id, symbolName: symbol.name,
      decision: sufficientlyTyped ? "new-adapter-candidate" : "manual-review",
      confidence: Math.round(Math.max(adapterBest?.score || 0, capabilityBest?.score || 0) * 1000) / 1000,
      executable: false,
      rationale: sufficientlyTyped
        ? "No sufficiently similar Connect adapter was found. The symbol has a usable static signature, but still needs a reviewed wrapper, permission declaration, tests and provenance/license checks."
        : "No safe reusable match was found and the static signature is incomplete. Keep it in review; do not generate or execute an adapter automatically.",
    });
  }
  return results;
}
