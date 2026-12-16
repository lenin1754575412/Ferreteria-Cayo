import { neon } from "@neondatabase/serverless";
import { createHmac } from "node:crypto";
import { NextRequest } from "next/server";
import { session } from "./neon-auth";

let initialized: Promise<void> | undefined;

async function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database unavailable");

  const sql = neon(url);

  if (!initialized) {
    initialized = (async () => {
      const ready = await sql`SELECT to_regclass('public.cayo_ai_quota') IS NOT NULL AS present`;
      if (ready[0]?.present) return;
      try {
        await sql`
          CREATE TABLE IF NOT EXISTS public.cayo_ai_quota (
            subject TEXT PRIMARY KEY,
            used INTEGER NOT NULL DEFAULT 0,
            expires_at TIMESTAMPTZ NOT NULL
          )
        `;
      } catch (error: any) {
        if (!["23505", "42P07"].includes(error?.code)) throw error;

        await sql`
          CREATE TABLE IF NOT EXISTS public.cayo_ai_quota (
            subject TEXT PRIMARY KEY,
            used INTEGER NOT NULL DEFAULT 0,
            expires_at TIMESTAMPTZ NOT NULL
          )
        `;
      }
    })().catch(error => {
      initialized = undefined;
      throw error;
    });
  }

  await initialized;
  return sql;
}

async function identity(req: NextRequest) {
  const user = await session(
    req.cookies.get("cayo_session")?.value
  );

  const signedIn = Boolean(user);
  const limit = user?.role === "admin" ? 100 : signedIn ? 30 : 4;

  const ip = req.headers.get("x-forwarded-for")
    ?.split(",")[0]?.trim() || "unknown";

  const secret = process.env.CAYO_QUOTA_SECRET
    || process.env.DATABASE_URL;

  if (!secret) throw new Error("Quota unavailable");

  const subject = createHmac("sha256", secret)
    .update(user ? `cayo-ai:user:${user.id}` : `cayo-ai:guest:${ip}`)
    .digest("hex");

  return { subject, limit, signedIn };
}

export async function quotaStatus(req: NextRequest) {
  const { subject, limit, signedIn } = await identity(req);
  const sql = await database();

  const rows = await sql`
    SELECT used, expires_at
    FROM public.cayo_ai_quota
    WHERE subject = ${subject}
      AND expires_at > NOW()
  `;

  const used = Number(rows[0]?.used || 0);

  return {
    signedIn,
    limit,
    used,
    remaining: Math.max(0, limit - used),
    resetAt: rows[0]?.expires_at || null
  };
}

export async function consumeQuota(req: NextRequest) {
  const { subject, limit, signedIn } = await identity(req);
  const sql = await database();

  const rows = await sql`
    INSERT INTO public.cayo_ai_quota
      (subject, used, expires_at)
    VALUES
      (${subject}, 1, NOW() + INTERVAL '24 hours')
    ON CONFLICT (subject) DO UPDATE SET
      used = CASE
        WHEN cayo_ai_quota.expires_at <= NOW() THEN 1
        ELSE cayo_ai_quota.used + 1
      END,
      expires_at = CASE
        WHEN cayo_ai_quota.expires_at <= NOW()
          THEN NOW() + INTERVAL '24 hours'
        ELSE cayo_ai_quota.expires_at
      END
    WHERE cayo_ai_quota.expires_at <= NOW()
       OR cayo_ai_quota.used < ${limit}
    RETURNING used, expires_at
  `;

  if (!rows.length) {
    return {
      allowed: false,
      signedIn,
      limit,
      remaining: 0
    };
  }

  return {
    allowed: true,
    signedIn,
    limit,
    remaining: Math.max(0, limit - Number(rows[0].used))
  };
}