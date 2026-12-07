import { NextResponse } from "next/server";
import { loadStore, saveStore, newId } from "@/lib/store";
import { searchListings, validateListingDraft } from "@/lib/search";
import type { AuditEntry, Listing } from "@/lib/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const store = await loadStore();
  const results = searchListings(store.listings, {
    query: searchParams.get("query") ?? undefined,
    category: (searchParams.get("category") as never) ?? "all",
    minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
    maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
    minRating: searchParams.get("minRating") ? Number(searchParams.get("minRating")) : undefined,
    sort: (searchParams.get("sort") as never) ?? "popular",
  });
  return NextResponse.json({ listings: results });
}

export async function POST(req: Request) {
  const body = await req.json();
  const errors = validateListingDraft(body);
  if (errors.length > 0) return NextResponse.json({ errors }, { status: 400 });
  if (!body.sellerUid || !body.sellerUsername) {
    return NextResponse.json({ error: "Seller identity required (Pi Auth)" }, { status: 401 });
  }
  const now = new Date().toISOString();
  const listing: Listing = {
    id: newId("lst"),
    title: body.title.trim(),
    description: body.description.trim(),
    category: body.category,
    pricePi: Number(body.pricePi),
    sellerUsername: body.sellerUsername,
    sellerUid: body.sellerUid,
    deliverable: body.deliverable.trim(),
    tags: Array.isArray(body.tags)
      ? body.tags.map((t: string) => t.trim().toLowerCase()).filter(Boolean)
      : [],
    createdAt: now,
    updatedAt: now,
    sales: 0,
    ratingSum: 0,
    ratingCount: 0,
  };
  const store = await loadStore();
  store.listings.push(listing);
  const audit: AuditEntry = {
    id: newId("aud"),
    at: now,
    action: "listing.created",
    actorUid: listing.sellerUid,
    actorUsername: listing.sellerUsername,
    listingId: listing.id,
    amountPi: listing.pricePi,
    detail: `Created listing "${listing.title}" at ${listing.pricePi} Pi`,
  };
  store.audit.push(audit);
  await saveStore(store);
  return NextResponse.json({ listing }, { status: 201 });
}
