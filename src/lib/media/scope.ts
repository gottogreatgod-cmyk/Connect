import { db } from "@/lib/db";

const MEDIA_OWNER_SCOPE = "connect.media.owner.v1";
const MEDIA_VIDEO_PROVIDER_SCOPE = "connect.media.video-provider.v1";

/** The scope key is a one-way digest of the Survibe bearer, never the bearer itself. */
export async function bindMediaToScope(mediaId: string, scopeKey: string): Promise<void> {
  await db.memory.upsert({
    where: { scope_key: { scope: MEDIA_OWNER_SCOPE, key: mediaId } },
    create: { scope: MEDIA_OWNER_SCOPE, key: mediaId, body: scopeKey },
    update: { body: scopeKey },
  });
}

export async function mediaBelongsToScope(mediaId: string, scopeKey: string): Promise<boolean> {
  const row = await db.memory.findUnique({
    where: { scope_key: { scope: MEDIA_OWNER_SCOPE, key: mediaId } },
  });
  return Boolean(row && row.body === scopeKey);
}

export async function listMediaIdsForScope(scopeKey: string): Promise<string[]> {
  const rows = await db.memory.findMany({
    where: { scope: MEDIA_OWNER_SCOPE, body: scopeKey },
    select: { key: true },
    take: 1000,
  });
  return rows.map((row) => row.key);
}

export async function releaseMediaScope(mediaId: string): Promise<void> {
  await db.memory.deleteMany({
    where: { scope: MEDIA_OWNER_SCOPE, key: mediaId },
  });
  await db.memory.deleteMany({
    where: { scope: MEDIA_VIDEO_PROVIDER_SCOPE, key: mediaId },
  });
}

export async function bindMediaVideoProvider(mediaId: string, providerId?: string): Promise<void> {
  if (!providerId) return;
  await db.memory.upsert({
    where: { scope_key: { scope: MEDIA_VIDEO_PROVIDER_SCOPE, key: mediaId } },
    create: { scope: MEDIA_VIDEO_PROVIDER_SCOPE, key: mediaId, body: providerId },
    update: { body: providerId },
  });
}

export async function getMediaVideoProvider(mediaId: string): Promise<string | undefined> {
  const row = await db.memory.findUnique({
    where: { scope_key: { scope: MEDIA_VIDEO_PROVIDER_SCOPE, key: mediaId } },
  });
  return row?.body || undefined;
}
