export type Store = {
  get(key: string): Promise<Record<string, string>>;
  set(key: string, fields: Record<string, string>, expiresAt: number): Promise<void>;
  setOnce(key: string, field: string): Promise<boolean>;
  count(key: string, seconds: number): Promise<number>;
};

/** Single-process store for this localhost-only app; sessions reset on restart. */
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
  return (local.labStore ??= memoryStore());
}
