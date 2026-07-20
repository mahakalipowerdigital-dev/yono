"use client";

import { useState } from "react";

export default function FAQSection({
  faq,
  gameTitle,
}: {
  faq: { question: string; answer: string }[];
  gameTitle: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!faq || faq.length === 0) return null;

  // JSON-LD FAQ Schema for rich snippets
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <section className="mt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ fontFamily: "var(--font-heading)" }}>
        ❓ Frequently Asked Questions
      </h2>

      <div className="space-y-2">
        {faq.map((item, index) => (
          <div key={index} className="border border-border rounded-lg overflow-hidden">
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full flex items-center justify-between p-4 text-left font-medium hover:bg-muted/50 transition-colors"
              id={`faq-${index}`}
            >
              <span className="text-sm">{item.question}</span>
              <span className={`text-muted-foreground transition-transform duration-200 ${openIndex === index ? "rotate-180" : ""}`}>
                ▾
              </span>
            </button>
            {openIndex === index && (
              <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">
                {item.answer}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
