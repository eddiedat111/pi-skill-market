export const metadata = { title: "Terms of Use — Skill Market" };

export default function TermsPage() {
  return (
    <article className="prose">
      <h1>Terms of Use</h1>
      <p>
        <em>Last updated: 8 December 2026. Skill Market is a demo entry for the Pi Next
        Hackathon 2026.</em>
      </p>

      <h2>The service</h2>
      <p>
        Skill Market is a marketplace for digital skills and assets — templates, prompt packs,
        code snippets, design assets and checklists — inside the Pi ecosystem. Listings are
        created by users; Skill Market provides the marketplace, Pi payment flow, escrow record
        and review system.
      </p>

      <h2>Accounts and payments</h2>
      <ul>
        <li>Sign-in is by Pi Authentication only. You are responsible for your Pi account.</li>
        <li>All prices, payments and payouts are in Pi only. No fiat currency or other token is supported.</li>
        <li>Payments are authorised in your Pi wallet through the official Pi SDK and verified server-side through the Pi Platform API.</li>
      </ul>

      <h2>Escrow and delivery</h2>
      <p>
        When a buyer pays, the order is recorded as held in escrow. The buyer should confirm
        delivery after receiving the digital item; if the buyer does not confirm or dispute
        within 72 hours, the escrow may be released to the seller. Buyers and sellers should
        keep delivery evidence in case of a dispute.
      </p>

      <h2>Seller responsibilities</h2>
      <ul>
        <li>Only list digital items you have the right to sell.</li>
        <li>Describe listings accurately, including what the buyer receives and any limits.</li>
        <li>Do not list illegal, infringing, deceptive or harmful content.</li>
        <li>Deliver what was promised within the time stated in the listing.</li>
      </ul>

      <h2>Buyer responsibilities</h2>
      <ul>
        <li>Review the listing carefully before paying.</li>
        <li>Confirm delivery only after you have received and checked the item.</li>
        <li>Leave honest reviews based on your actual purchase.</li>
      </ul>

      <h2>Refunds and disputes</h2>
      <p>
        Because items are digital, refunds are not automatic after delivery is confirmed. If an
        item is not delivered or is materially different from its description, contact the
        developer through the Pi app listing page with the order details so the escrow record
        and audit log can be reviewed.
      </p>

      <h2>Prohibited use</h2>
      <p>
        Do not use Skill Market for fraud, spam, money laundering, sale of stolen credentials,
        or any activity that violates Pi Network rules or applicable law. Listings or accounts
        that break these terms may be removed.
      </p>

      <h2>Disclaimer</h2>
      <p>
        Skill Market is provided as-is for the Pi Next Hackathon 2026 and is not affiliated
        with Pi Network or SocialChain. To the extent permitted by law, the developer is not
        liable for losses arising from user listings, user conduct, Pi Network outages, or
        wallet mistakes made by users.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms can be sent via the Pi Developer Portal listing for this
        app.
      </p>
    </article>
  );
}
