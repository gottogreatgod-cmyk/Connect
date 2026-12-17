"use client";

import { useSyncExternalStore } from "react";
import { getVariant, createInstance } from "@/modules/registry";

function readDesign() {
  try { return sessionStorage.getItem("survibe.components.v1") || ""; }
  catch { return ""; }
}

function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  return () => window.removeEventListener("storage", fn);
}

// Only project text and registered variants can cross the boundary.
// Do not merge arbitrary props, form actions, image URLs or HTML from storage.
function renderSections(raw: string) {
  if (!raw || raw.length > 20000) return [];
  try {
    const plan = JSON.parse(raw);
    if (!Array.isArray(plan?.items) || plan.items.length > 29) return [];
    return plan.items.map((row: unknown, index: number) => {
      if (!Array.isArray(row)) return null;
      const [id, variantId, title] = row;
      if (typeof id !== "string" || (variantId !== "a" && variantId !== "b")) return null;
      const def = getVariant(id, variantId);
      const item = createInstance(String(index), id, variantId);
      if (!def || !item) return null;
      const put = (key: string, value: unknown) => {
        if (typeof item.props[key] === "string" && typeof value === "string" && value.trim()) item.props[key] = value.slice(0, 300);
      };
      put("title", title);
      put("headline", title);
      put("heading", title);
      if (id === "site-header") put("logo", title || plan.name);
      if (id === "site-footer") put("brand", title || plan.name);
      if (id === "hero") {
        put("eyebrow", plan.city || plan.name);
        put("headline", plan.headline);
        put("subhead", plan.pitch);
      }
      const Component = def.component;
      return <Component key={item.uid} {...item.props} />;
    });
  } catch { return []; }
}

export default function Page() {
  const raw = useSyncExternalStore(subscribe, readDesign, () => "");
  const items = renderSections(raw);
  return <main className="bg-white text-stone-950">
    <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 bg-indigo-950 px-5 py-4 text-sm text-white">
      <span>Connect components · Sample content · Interactions disabled</span>
      <a className="underline" href="/survibe/index.html">Back to Survibe</a>
    </div>
    {items.length ? <div inert>{items}</div> : <p className="p-8">Select modules in Survibe and open this preview from Review.</p>}
  </main>;
}
