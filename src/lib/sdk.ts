import { createSurvibeClient, type SurvibeSdkClient } from "@/lib/survibe-sdk";

/**
 * Backward-compatible Connect provider client.
 *
 * The historical getZAI() call shape is retained for specialist UI code,
 * but the implementation now dispatches only to Survibe's allowlisted
 * command endpoint. No local provider SDK or environment-key fallback
 * remains. Callers must pass the inbound authenticated bearer.
 */
export async function getZAI(authorization: string | null | undefined): Promise<SurvibeSdkClient> {
  return createSurvibeClient(authorization);
}
