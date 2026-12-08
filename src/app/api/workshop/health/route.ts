import { NextResponse } from "next/server";
import { WORKSHOP_ENGINE_CATALOG } from "@/lib/workshop/engines";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "connect-workshop",
    status: "foundation",
    checks: {
      domainContracts: "ready",
      engineAdapters: "defined",
      persistence: "not-yet-connected",
      userIdentity: "requires-auth-integration",
      nestingExecution: "not-yet-connected",
      cncExport: "not-yet-connected",
    },
    engines: WORKSHOP_ENGINE_CATALOG.map(({ id, status }) => ({ id, status })),
  });
}
