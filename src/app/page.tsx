"use client";

import { useEffect, useSyncExternalStore } from "react";
import { GrowthOS } from "@/shell/growth-os";

function subscribe(ready: () => void) {
  window.addEventListener("hashchange", ready);
  return () => window.removeEventListener("hashchange", ready);
}
function connectWorkspace() {
  return location.hash.startsWith("#/") || new URLSearchParams(location.search).get("workspace") === "connect";
}
export default function Page() {
  const internal = useSyncExternalStore(subscribe, connectWorkspace, () => false);
  useEffect(() => {
    if (!connectWorkspace()) location.replace("/survibe/index.html");
  }, []);
  return internal ? <GrowthOS /> : <a href="/survibe/index.html">Open Survibe Studio</a>;
}
