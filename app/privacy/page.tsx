export const metadata = { title: "Privacy Policy — Skill Market" };

export default function PrivacyPage() {
  return (
    <article className="prose">
      <h1>Privacy Policy</h1>
      <p>
        <em>Last updated: 7 December 2026. Skill Market is a demo entry for the Pi Next Hackathon
        2026.</em>
      </p>

      <h2>What we collect</h2>
      <p>
        Skill Market collects only what is needed for the marketplace to work, and nothing else:
      </p>
      <ul>
        <li>
          <strong>Pi account identity</strong> — your Pi username and user ID, provided by Pi
          Authentication (Pi SDK). We do not ask for, store, or request your email address or
          phone number.
        </li>
        <li>
          <strong>Listings you create</strong> — title, description, category, price in Pi,
          deliverable description and tags.
        </li>
        <li>
          <strong>Orders and payments</strong> — listing, amount in Pi, Pi payment identifier,
          escrow status and timestamps, so buyers and sellers can track a purchase.
        </li>
        <li>
          <strong>Reviews</strong> — rating and comment you choose to leave after a purchase.
        </li>
      </ul>

      <h2>What we do NOT collect</h2>
      <p>
        No email addresses, no phone numbers, no wallet private keys, no location data, no
        advertising identifiers, and no data from other apps or websites. There is no
        third-party analytics or advertising tracker in this app.
      </p>

      <h2>Payments</h2>
      <p>
        All payments are made in Pi through the official Pi SDK (Pi.createPayment) and verified
        on the server through the Pi Platform API. Your Pi wallet credentials never pass through
        this app; the payment is authorised in the Pi wallet itself. The server API key used to
        approve and complete payments is kept server-side only.
      </p>

      <h2>Data retention &amp; deletion</h2>
      <p>
        Listings, orders and reviews are kept while the marketplace operates so past purchases
        remain verifiable. You can ask for your listings and account data to be removed by
        contacting the developer through the Pi app listing page; removal is processed within
        30 days.
      </p>

      <h2>Contact</h2>
      <p>
        Skill Market is an independent hackathon project and is not affiliated with Pi Network
        or SocialChain. Questions about this policy can be sent via the Pi Developer Portal
        listing for this app.
      </p>
    </article>
  );
}
