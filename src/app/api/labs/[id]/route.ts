import { NextResponse } from "next/server";
import { labsData } from "@/data/labsData";
import { act, start, type Result } from "@/server/sessions";
import { getStore } from "@/server/store";

const reply = ({ status, body }: Result) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const lab = labsData.find((l) => l.id === params.id);
  if (!lab) return reply({ status: 404, body: { error: "Unknown lab" } });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return reply({ status: 400, body: { error: "Bad request" } });
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
    if ((await getStore().count(`rate:${ip}`, 60)) > 240) return reply({ status: 429, body: { error: "Too many requests. Wait a minute." } });
    return reply(body.action === "start" ? await start(lab) : await act(lab, body));
  } catch (error) {
    console.error(error);
    return reply({ status: 503, body: { error: "Lab session service unavailable." } });
  }
}
