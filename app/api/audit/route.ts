import { NextResponse } from "next/server";
import { loadStore } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const uid = searchParams.get("uid");
  const store = await loadStore();
  let audit = [...store.audit].sort((a, b) => +new Date(b.at) - +new Date(a.at));
  if (uid) audit = audit.filter((a) => a.actorUid === uid);
  return NextResponse.json({ audit: audit.slice(0, 100) });
}
