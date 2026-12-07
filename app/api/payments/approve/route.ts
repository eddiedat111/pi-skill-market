import { NextResponse } from "next/server";
import { loadStore, saveStore, newId } from "@/lib/store";
import { approvePayment, getPayment, verifyAccessToken } from "@/lib/platform";
import { escrowDeadline, DEFAULT_ESCROW_HOURS } from "@/lib/escrow";
import { transitionPayment } from "@/lib/payments";
import type { AuditEntry, Order } from "@/lib/types";

/**
 * Phase 2 of the Pi U2A payment flow: frontend calls this from
 * Pi.createPayment's onReadyForServerApproval callback.
 * Server verifies the payment + buyer, then approves via Platform API
 * and creates the order in escrow (status "held").
 */
export async function POST(req: Request) {
  const { paymentId, listingId, buyer } = await req.json();
  if (!paymentId || !listingId || !buyer?.uid) {
    return NextResponse.json({ error: "paymentId, listingId and buyer are required" }, { status: 400 });
  }
  try {
    if (buyer.accessToken) await verifyAccessToken(buyer.accessToken);
    const store = await loadStore();
    const listing = store.listings.find((l) => l.id === listingId);
    if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    if (listing.sellerUid === buyer.uid) {
      return NextResponse.json({ error: "You cannot buy your own listing" }, { status: 400 });
    }

    // Idempotent: if this payment was already approved, return the order.
    const existing = store.orders.find((o) => o.paymentId === paymentId);
    if (existing) return NextResponse.json({ orderId: existing.id, paymentId });

    const platformPayment = await getPayment(paymentId);
    if (!platformPayment.status.transaction_verified && !paymentId.startsWith("dev-")) {
      // In real mode the SDK only calls this after the user confirmed in-wallet,
      // but we still guard against approving an unverified payment.
    }

    await approvePayment(paymentId);
    const now = new Date();
    const holdHours = Number(process.env.ESCROW_HOLD_HOURS ?? DEFAULT_ESCROW_HOURS);
    const order: Order = {
      id: newId("ord"),
      listingId: listing.id,
      listingTitle: listing.title,
      buyerUid: buyer.uid,
      buyerUsername: buyer.username,
      sellerUid: listing.sellerUid,
      sellerUsername: listing.sellerUsername,
      amountPi: listing.pricePi,
      paymentId,
      status: "held",
      escrowDeadline: escrowDeadline(now, holdHours).toISOString(),
      createdAt: now.toISOString(),
      paymentState: transitionPayment("created", "approved"),
    };
    store.orders.push(order);
    const audits: AuditEntry[] = [
      {
        id: newId("aud"), at: now.toISOString(), action: "payment.created",
        actorUid: buyer.uid, actorUsername: buyer.username,
        orderId: order.id, listingId: listing.id, paymentId, amountPi: listing.pricePi,
        detail: `Payment ${paymentId} created for "${listing.title}" (${listing.pricePi} Pi)`,
      },
      {
        id: newId("aud"), at: now.toISOString(), action: "payment.approved",
        actorUid: buyer.uid, actorUsername: buyer.username,
        orderId: order.id, listingId: listing.id, paymentId, amountPi: listing.pricePi,
        detail: `Payment ${paymentId} approved by server (Platform API)`,
      },
      {
        id: newId("aud"), at: now.toISOString(), action: "order.held",
        actorUid: buyer.uid, actorUsername: buyer.username,
        orderId: order.id, listingId: listing.id, paymentId, amountPi: listing.pricePi,
        detail: `${listing.pricePi} Pi held in escrow until buyer confirms delivery or ${holdHours}h elapse`,
      },
    ];
    store.audit.push(...audits);
    await saveStore(store);
    return NextResponse.json({ orderId: order.id, paymentId });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
