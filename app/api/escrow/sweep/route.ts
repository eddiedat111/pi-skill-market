import { NextResponse } from "next/server";
import { loadStore, saveStore, newId } from "@/lib/store";
import { sweepExpiredEscrow } from "@/lib/escrow";

/** Manually trigger the escrow sweep (also runs automatically on store load). */
export async function POST() {
  const store = await loadStore();
  const before = store.orders.filter((o) => o.status === "held").length;
  const swept = sweepExpiredEscrow(store.orders, new Date());
  const released = swept.filter((o, i) => o.status === "released" && store.orders[i].status === "held");
  store.orders = swept;
  const now = new Date().toISOString();
  for (const o of released) {
    store.audit.push({
      id: newId("aud"), at: now, action: "order.released",
      actorUid: "system", actorUsername: "escrow-sweep",
      orderId: o.id, listingId: o.listingId, paymentId: o.paymentId, amountPi: o.amountPi,
      detail: `Escrow deadline passed; ${o.amountPi} Pi auto-released to ${o.sellerUsername}`,
    });
  }
  await saveStore(store);
  return NextResponse.json({ heldBefore: before, released: released.length });
}
