export function FrontDesk({ onOpenSlips }: { onOpenSlips: () => void }) {
  return (
    <article className="evidence" aria-labelledby="front-desk-title">
      <p className="imprint">Front desk · Visitor register</p>
      <h2 id="front-desk-title" tabIndex={-1}>
        Certificate of arrival
      </h2>
      <p>For outstanding achievement in finding a desk.</p>
      <p className="ledger-entry">The clerk has signed for exactly zero poster bundles today.</p>
      <button type="button" className="text-action" onClick={onOpenSlips}>
        Open the routing slips
      </button>
    </article>
  );
}
