export type Store = {
  get(key: string): Promise<Record<string, string>>;
  set(key: string, fields: Record<string, string>, expiresAt: number): Promise<void>;
  setOnce(key: string, field: string): Promise<boolean>;
  count(key: string, seconds: number): Promise<number>;
};

/** Upstash / Vercel KV over REST: shared by every serverless instance. */
export function redisStore(url: string, token: string): Store {
  const send = async (commands: (string | number)[][]) => {
    const res = await fetch(`${url}/pipeline`, { method: "POST", cache: "no-store", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(commands) });
    if (!res.ok) throw new Error(`Redis ${res.status}`);
    const out = (await res.json()) as { result?: unknown; error?: string }[];
    const failed = out.find((r) => r.error);
    if (failed) throw new Error(failed.error);
    return out.map((r) => r.result);
  };
  return {
    async get(key) {
      const flat = (await send([["HGETALL", key]]))[0] as string[];
      const out: Record<string, string> = {};
      for (let i = 0; i < flat.length; i += 2) out[flat[i]] = flat[i + 1];
      return out;
    },
    async set(key, fields, expiresAt) { await send([["HSET", key, ...Object.entries(fields).flat()], ["PEXPIREAT", key, expiresAt]]); },
    async setOnce(key, field) { return (await send([["HSETNX", key, field, "1"]]))[0] === 1; },
    async count(key, seconds) { return (await send([["INCR", key], ["EXPIRE", key, seconds, "NX"]]))[0] as number; },
  };
}

/** Single-process store for local development and tests only. */
function memoryStore(): Store {
  const data = new Map<string, { fields: Record<string, string>; expiresAt: number }>();
  const live = (key: string) => {
    const item = data.get(key);
    return item && item.expiresAt > Date.now() ? item : undefined;
  };
  return {
    async get(key) { return { ...live(key)?.fields }; },
    async set(key, fields, expiresAt) { data.set(key, { fields: { ...live(key)?.fields, ...fields }, expiresAt }); },
    async setOnce(key, field) {
      const item = live(key);
      if (!item || item.fields[field]) return false;
      item.fields[field] = "1";
      return true;
    },
    async count(key, seconds) {
      const n = Number(live(key)?.fields.n ?? 0) + 1;
      data.set(key, { fields: { n: String(n) }, expiresAt: live(key)?.expiresAt ?? Date.now() + seconds * 1000 });
      return n;
    },
  };
}

const local = globalThis as typeof globalThis & { labStore?: Store };
export function getStore(): Store {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) return redisStore(url, token);
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) throw new Error("No shared session store configured");
  return (local.labStore ??= memoryStore());
}
