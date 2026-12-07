import { NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/platform";

/** Verify a Pi access token server-side (GET /v2/me on the Platform API). */
export async function POST(req: Request) {
  const { accessToken } = await req.json();
  if (!accessToken || typeof accessToken !== "string") {
    return NextResponse.json({ error: "accessToken required" }, { status: 400 });
  }
  try {
    const user = await verifyAccessToken(accessToken);
    return NextResponse.json(user);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 401 });
  }
}
