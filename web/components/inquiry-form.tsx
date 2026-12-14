"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { site } from "@/lib/site";
import { whatsappHref } from "@/lib/whatsapp";

type Props = {
  product: string;
};

export function InquiryForm({ product }: Props) {
  const [href, setHref] = useState<string | null>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const vehicle = String(data.get("vehicle") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const lines = [
      `New part inquiry — ${site.name}`,
      `Product: ${product}`,
      `Name: ${name}`,
      `Phone: ${phone}`,
    ];
    if (vehicle) lines.push(`Vehicle: ${vehicle}`);
    if (message) lines.push(`Message: ${message}`);

    setHref(whatsappHref(lines));
    form.reset();
    requestAnimationFrame(() => {
      statusRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  return (
    <form className="form mt-4" onSubmit={handleSubmit}>
      <div className="form-row form-row--2">
        <div className="field">
          <label htmlFor="inq-name">Your name</label>
          <input
            id="inq-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Full name"
          />
        </div>
        <div className="field">
          <label htmlFor="inq-phone">Phone / WhatsApp</label>
          <input
            id="inq-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            placeholder="+250 7__ ___ ___"
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="inq-vehicle">Vehicle (optional)</label>
        <input
          id="inq-vehicle"
          name="vehicle"
          type="text"
          placeholder="Make, model, year"
        />
      </div>
      <div className="field">
        <label htmlFor="inq-message">Message</label>
        <textarea
          id="inq-message"
          name="message"
          rows={3}
          placeholder="Anything we should know about fitment or timing?"
        />
      </div>
      <div>
        <button className="btn btn--accent" type="submit">
          Send inquiry <span className="arw" aria-hidden="true">→</span>
        </button>
      </div>
      <p
        ref={statusRef}
        className={`form-status${href ? " is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        {href ? (
          <>
            <strong>Your message is ready.</strong> We have prepared it in WhatsApp —
            send it there and we will reply from the shop.{" "}
            <a
              className="link"
              style={{ marginTop: ".7rem" }}
              href={href}
              target="_blank"
              rel="noopener"
            >
              Send on WhatsApp <span className="arw" aria-hidden="true">→</span>
            </a>
          </>
        ) : null}
      </p>
    </form>
  );
}
