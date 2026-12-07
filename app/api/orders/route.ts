import { NextResponse } from "next/server";
import { loadStore } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const uid = searchParams.get("uid");
  const role = searchParams.get("role"); // "buyer" | "seller" | null (both)
  const store = await loadStore();
  let orders = store.orders;
  if (uid) {
    orders = orders.filter((o) =>
      role === "buyer" ? o.buyerUid === uid : role === "seller" ? o.sellerUid === uid : o.buyerUid === uid || o.sellerUid === uid,
    );
  }
  orders = [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  return NextResponse.json({ orders });
}
