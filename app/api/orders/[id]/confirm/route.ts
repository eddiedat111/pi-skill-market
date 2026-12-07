import { NextResponse } from "next/server";
import { loadStore, saveStore, newId } from "@/lib/store";
import { canConfirmDelivery, releaseEscrow } from "@/lib/escrow";

/** Buyer confirms delivery -> escrow releases Pi to the seller. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const { buyerUid } = await req.json();
  const store = await loadStore();
  const order = store.orders.find((o) => o.id === id);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (!canConfirmDelivery(order, buyerUid)) {
    return NextResponse.json({ error: "Only the buyer can confirm a held order" }, { status: 403 });
  }
  const released = releaseEscrow(order, new Date());
  if (!released) return NextResponse.json({ error: "Order cannot be released" }, { status: 400 });
  Object.assign(order, released);
  store.audit.push({
    id: newId("aud"), at: new Date().toISOString(), action: "order.released",
    actorUid: buyerUid, actorUsername: order.buyerUsername,
    orderId: order.id, listingId: order.listingId, paymentId: order.paymentId, amountPi: order.amountPi,
    detail: `Buyer confirmed delivery; ${order.amountPi} Pi released to ${order.sellerUsername}`,
  });
  await saveStore(store);
  return NextResponse.json({ order });
}
