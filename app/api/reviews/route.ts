import { NextResponse } from "next/server";
import { loadStore, saveStore, newId } from "@/lib/store";
import { applyRating } from "@/lib/escrow";

export async function POST(req: Request) {
  const { listingId, orderId, reviewerUid, reviewerUsername, rating, comment } = await req.json();
  if (!listingId || !orderId || !reviewerUid || !rating) {
    return NextResponse.json({ error: "listingId, orderId, reviewerUid and rating are required" }, { status: 400 });
  }
  const store = await loadStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order || order.listingId !== listingId) {
    return NextResponse.json({ error: "Order not found for this listing" }, { status: 404 });
  }
  if (order.buyerUid !== reviewerUid) {
    return NextResponse.json({ error: "Only the buyer can review this purchase" }, { status: 403 });
  }
  if (order.status !== "released") {
    return NextResponse.json({ error: "You can review after the order is released" }, { status: 400 });
  }
  if (store.reviews.some((r) => r.orderId === orderId)) {
    return NextResponse.json({ error: "This order was already reviewed" }, { status: 400 });
  }
  const listing = store.listings.find((l) => l.id === listingId);
  if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  try {
    Object.assign(listing, applyRating(listing, Number(rating)));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
  const now = new Date().toISOString();
  const review = {
    id: newId("rev"), listingId, orderId, reviewerUid, reviewerUsername,
    rating: Number(rating), comment: String(comment ?? "").slice(0, 500), createdAt: now,
  };
  store.reviews.push(review);
  store.audit.push({
    id: newId("aud"), at: now, action: "review.created",
    actorUid: reviewerUid, actorUsername: reviewerUsername,
    orderId, listingId, detail: `Rated "${listing.title}" ${rating}/5`,
  });
  await saveStore(store);
  return NextResponse.json({ review }, { status: 201 });
}
