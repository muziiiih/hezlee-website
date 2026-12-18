const faqs = [
  [
    "How can I place an order?",
    "Add products to your cart, complete the checkout details and send the prepared order message through WhatsApp.",
  ],
  [
    "Are prices shown online?",
    "Yes. Every product displays its current price in INR, and the HEZLEE administrator can update prices or stock anytime.",
  ],
  [
    "Can I choose a product size?",
    "Yes. Select an available size on the product page before adding the item to your cart.",
  ],
  [
    "Is my WhatsApp order automatically confirmed?",
    "No. The order is recorded for tracking, and dispatch is confirmed once HEZLEE replies on WhatsApp.",
  ],
  [
    "How do I view my order details and tracking ID?",
    "Open the Order Details page from the navigation menu and enter your order reference (e.g. HZ12345678).",
  ],
];

export default function FAQ() {
  return (
    <main className="page wrap">
      <div className="page-heading">
        <span className="eyebrow">HELP CENTRE</span>
        <h1>Frequently asked questions</h1>
      </div>
      <div className="faq-list">
        {faqs.map(([q, a]) => (
          <article key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
