import { NextResponse } from "next/server";
import { loadStore, saveStore, newId } from "@/lib/store";
import { validateListingDraft } from "@/lib/search";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const store = await loadStore();
  const listing = store.listings.find((l) => l.id === id);
  if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  const reviews = store.reviews.filter((r) => r.listingId === id);
  return NextResponse.json({ listing, reviews });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = await req.json();
  const store = await loadStore();
  const listing = store.listings.find((l) => l.id === id);
  if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  if (body.sellerUid !== listing.sellerUid) {
    return NextResponse.json({ error: "Only the seller can edit this listing" }, { status: 403 });
  }
  const draft = { ...listing, ...body };
  const errors = validateListingDraft(draft);
  if (errors.length > 0) return NextResponse.json({ errors }, { status: 400 });
  Object.assign(listing, {
    title: draft.title.trim(),
    description: draft.description.trim(),
    category: draft.category,
    pricePi: Number(draft.pricePi),
    deliverable: draft.deliverable.trim(),
    tags: Array.isArray(draft.tags) ? draft.tags : listing.tags,
    updatedAt: new Date().toISOString(),
  });
  store.audit.push({
    id: newId("aud"),
    at: new Date().toISOString(),
    action: "listing.updated",
    actorUid: listing.sellerUid,
    actorUsername: listing.sellerUsername,
    listingId: listing.id,
    amountPi: listing.pricePi,
    detail: `Updated listing "${listing.title}"`,
  });
  await saveStore(store);
  return NextResponse.json({ listing });
}
