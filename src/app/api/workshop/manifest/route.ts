import { NextResponse } from "next/server";
import { WORKSHOP_ENGINE_CATALOG } from "@/lib/workshop/engines";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    product: {
      id: "connect-workshop",
      name: "Connect Workshop OS",
      version: "0.1.0-foundation",
      architecture: "single-terminal",
    },
    domain: {
      canonicalEntities: [
        "organization", "customer", "supplier", "project", "order", "module",
        "part", "material", "hardware", "nesting-run", "cnc-job", "production-job",
        "offcut", "document", "audit-event",
      ],
      units: { length: "mm", area: "mm2", currency: "per-record ISO currency code" },
      projectLifecycle: [
        "draft", "quoted", "approved", "planned", "in_production",
        "quality_check", "completed", "cancelled",
      ],
    },
    engines: WORKSHOP_ENGINE_CATALOG,
    executionPolicy: {
      sourceOfTruth: "Connect Workshop domain",
      providerAndAgentExecution: "Survibe gateway",
      credentialsStoredInConnect: false,
      machineOutputRequiresValidation: true,
      noDirectProviderFallback: true,
    },
  });
}
