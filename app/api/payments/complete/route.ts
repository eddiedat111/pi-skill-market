import { NextResponse } from "next/server";
import { loadStore, saveStore, newId } from "@/lib/store";
import { completePayment, verifyAccessToken } from "@/lib/platform";
import { transitionPayment } from "@/lib/payments";

/**
 * Phase 3 of the Pi U2A payment flow: frontend calls this from
 * Pi.createPayment's onReadyForServerCompletion callback.
 * Server completes via Platform API, marks the order completed
 * (escrow still "held" until buyer confirms delivery) and bumps sales.
 */
export async function POST(req: Request) {
  const { paymentId, txid, listingId, buyer } = await req.json();
  if (!paymentId || !listingId || !buyer?.uid) {
    return NextResponse.json({ error: "paymentId, listingId and buyer are required" }, { status: 400 });
  }
  try {
    if (buyer.accessToken) await verifyAccessToken(buyer.accessToken);
    await completePayment(paymentId, txid);
    const store = await loadStore();
    const order = store.orders.find((o) => o.paymentId === paymentId);
    if (!order) return NextResponse.json({ error: "Order not found for this payment" }, { status: 404 });
    if (order.paymentState === "completed") {
      return NextResponse.json({ orderId: order.id, paymentId }); // idempotent
    }
    order.paymentState = transitionPayment(order.paymentState, "completed");
    const listing = store.listings.find((l) => l.id === order.listingId);
    if (listing) listing.sales += 1;
    const now = new Date().toISOString();
    store.audit.push({
      id: newId("aud"), at: now, action: "payment.completed",
      actorUid: buyer.uid, actorUsername: buyer.username,
      orderId: order.id, listingId: order.listingId, paymentId, amountPi: order.amountPi,
      detail: `Payment ${paymentId} completed${txid ? ` (tx ${txid})` : ""}; ${order.amountPi} Pi in escrow`,
    });
    await saveStore(store);
    return NextResponse.json({ orderId: order.id, paymentId });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
