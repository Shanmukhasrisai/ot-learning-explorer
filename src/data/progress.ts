export type Progress = Record<string, { flag?: string; defended?: boolean; completedAt?: string }>;
export const PROGRESS_EVENT = "ot-progress";
export function loadProgress(): Progress {
  try { return JSON.parse(localStorage.getItem("ot-labs-progress") || "{}") || {}; } catch { return {}; }
}
export const isSolved = (p: Progress, id: string) => Boolean(p[id]?.flag && p[id]?.defended);
export const score = (p: Progress) => Object.values(p).reduce((s, x) => s + (x.flag ? 100 : 0) + (x.defended ? 50 : 0), 0);
export function saveProgress(id: string, patch: Progress[string]) {
  const p = loadProgress();
  p[id] = { ...p[id], ...patch };
  if (isSolved(p, id)) p[id].completedAt ??= new Date().toISOString();
  try {
    localStorage.setItem("ot-labs-progress", JSON.stringify(p));
    localStorage.setItem("ot-labs-score", String(score(p)));
    localStorage.setItem("ot-labs-solved", JSON.stringify(Object.keys(p).filter((k) => isSolved(p, k))));
  } catch {}
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}
