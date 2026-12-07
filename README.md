# Pi Skill Market — Pi Next Hackathon 2026

A marketplace for digital skills & assets where **every purchase is paid only in Pi**.
Sellers list templates, prompt packs, code snippets, design assets and checklists;
buyers sign in with **Pi Auth only** and pay with **Pi.createPayment** (U2A flow).
Payments sit in **escrow** until the buyer confirms delivery — or auto-release after 72h.

> **Status:** hackathon demo build (7 Dec 2026). Submission deadline: **6 Jan 2027, 14:59 ICT**.
> **Demo data:** the 8 seed listings are samples with realistic Pi prices, not real products.

## Rules this app follows (Pi Mainnet Listing Requirements)

| Rule | How it is enforced |
|---|---|
| Pi Auth only | Login is `Pi.authenticate` only. No email / Google / Apple login anywhere. |
| Pi payments only | All purchases via `Pi.createPayment` + backend approve/complete through the Pi Platform API (`api.minepi.com`). No fiat, no other token. |
| Single app, no external redirect | One Next.js app; purchases, delivery and reviews all happen in-app. |
| Official SDK only | Script tag `https://sdk.minepi.com/pi-sdk.js`, `Pi.init({ version: "2.0" })`. No npm package, no community wrapper. |
| Minimal data | Only Pi username/uid, listings, orders, reviews. No email/phone. See `PRIVACY.md`. |

## Architecture

```
skill-market/
  app/
    page.tsx                 Marketplace: search / filter / sort
    listing/[id]/page.tsx    Listing detail + Buy with Pi + reviews
    sell/page.tsx            Seller dashboard: create/edit listings, Pi revenue
    library/page.tsx         Buyer library: orders, confirm delivery, reviews, audit log
    privacy/page.tsx         Privacy policy (also PRIVACY.md)
    api/
      listings/              GET (search) / POST (create), GET+PATCH by id
      auth/verify/           Verify Pi access token server-side (GET /v2/me)
      payments/approve/      Phase 2: Platform API approve + create escrow order
      payments/complete/     Phase 3: Platform API complete + bump sales
      orders/                List orders (buyer/seller)
      orders/[id]/confirm/   Buyer confirms delivery -> escrow release
      escrow/sweep/          Auto-release expired escrow (also runs on store load)
      reviews/               Post-purchase rating/review
      audit/                 Transaction audit log
  lib/
    pi.ts                    Client Pi SDK wrapper (auth + createPayment)
    platform.ts              Server Platform API client (PI_API_KEY, server-only)
    store.ts                 JSON-file demo store (data/store.json, gitignored)
    seed.ts                  8 demo listings
    escrow.ts                Escrow logic (deadline, release, sweep, revenue)
    search.ts                Search / filter / sort + listing validation
    payments.ts              Pi U2A payment state machine
  tests/                     vitest: escrow, search/filter, payment flow
```

### Payment flow (Pi U2A, 3 phases)

1. **Frontend** — `Pi.createPayment({ amount, memo, metadata }, callbacks)` in the Pi Browser wallet.
2. **Backend approve** — `POST /api/payments/approve` verifies the buyer token (`/v2/me`),
   calls `POST /v2/payments/:id/approve` on the Platform API, creates the order with
   status `held` (escrow) and writes audit entries.
3. **Backend complete** — `POST /api/payments/complete` calls `POST /v2/payments/:id/complete`,
   marks the order `paymentState: completed` and increments listing sales.
4. **Escrow release** — buyer clicks *Confirm delivery* (`/api/orders/:id/confirm`) or the
   72h deadline passes and the sweep auto-releases the Pi to the seller.

## Run locally

```bash
cp .env.example .env   # PI_API_KEY empty = dev mode (simulated Platform API)
npm install
npm run dev            # http://localhost:3000
npm test               # vitest
npm run build
```

### Dev mode (running outside Pi Browser)

When `window.Pi` is not present (normal browser), the app offers a clearly-labelled
**DEV MODE** mock login (`dev-pioneer-XXX`) and simulates the approve/complete calls
server-side. This is **dev-only**: in production `PI_DEV_MODE=false` and a real
`PI_API_KEY` must be set. The real flow is testable only inside **Pi Browser**
(sandbox: `Pi.init({ version: "2.0", sandbox: true })`, app registered in the
Developer Portal with a Development URL, Pi Testnet network).

### Test in Pi Browser (sandbox)

1. Giang creates a Pi account in Pi Browser (phone) and registers the app in the
   Developer Portal (`develop.pinet.com` in Pi Browser) → Server API Key.
2. Set `PI_API_KEY=<key>` and `PI_DEV_MODE=false` in `.env`, `NEXT_PUBLIC_PI_SANDBOX=true`.
3. Set the Development URL in the Portal to the deployed app URL (or tunnel for local).
4. Open the app in Pi Browser at `sandbox.minepi.com` flow, sign in with Pi, buy a
   listing — the wallet shows the sandbox payment, the server approves/completes it,
   escrow holds it, and confirming delivery releases it.

## Environment

| Variable | Purpose |
|---|---|
| `PI_API_KEY` | Pi Server API Key — **server-side only, never committed**. Empty = dev mode. |
| `PI_DEV_MODE` | `true` = mock login + simulated Platform API (dev only). `false` in production. |
| `NEXT_PUBLIC_PI_SANDBOX` | `true` = `Pi.init({ sandbox: true })` for sandbox testing. |
| `ESCROW_HOLD_HOURS` | Escrow hold window (default 72). |

## Tests

```bash
npm test
```

- `tests/escrow.test.ts` — deadline, expiry, release rules, sweep, seller revenue/held, ratings.
- `tests/search.test.ts` — multi-word search, category/price/rating filters, sorting, draft validation.
- `tests/payments.test.ts` — U2A state machine (created → approved → completed, cancel rules), memo, Pi amount rules.

## Submission checklist (what is still needed — Giang)

- [ ] Pi account + Pi Browser on Giang's phone
- [ ] Register in Developer Web Console (Hackathon tab) + app in Developer Portal → `PI_API_KEY`
- [ ] Pi KYC (developer) before Mainnet Listing
- [ ] Deploy the app (public URL for Development URL / PiNet) + test real sandbox purchase
- [ ] Demo video ≤ 3 min on YouTube (see `DEMO.md`)
- [ ] English name/description, logo per Pi trademark guidelines (URL must NOT start with "pi"), preview images
- [ ] PiNet integration (public part viewable in a normal browser)
- [ ] Submit via Developer Web Console before **6 Jan 2027, 14:59 ICT**

## License

MIT — see `LICENSE`.
