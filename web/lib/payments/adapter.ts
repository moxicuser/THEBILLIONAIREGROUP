/**
 * Payment provider adapter boundary.
 *
 * Only `manual` is active today. Manual payments are directed to MTN MoMo
 * number 0791126670 (dev/current), with bank options to be added later. Every
 * other method the business plans to offer is registered as disabled until
 * merchant accounts, server-only credentials and webhook verification are in place.
 *
 * Rules for future adapters:
 * - Secrets stay server-side (env vars), never in client components.
 * - Amounts are integer RWF; the server computes them from the DB catalogue.
 * - Webhook handlers must verify signatures and deduplicate by provider event id
 *   before changing order/payment state.
 */

export type PaymentProviderId =
  | "manual"
  | "mtn_momo"
  | "airtel_money"
  | "ekash"
  | "card"
  | "paypal"
  | "google_pay";

export type PaymentInitiation = {
  orderId: string;
  orderNumber: string;
  amountRwf: number;
  currency: "RWF";
  idempotencyKey: string;
  contactPhone?: string;
  contactEmail?: string;
};

export type PaymentInitiationResult = {
  status: "pending" | "requires_action" | "succeeded";
  providerReference?: string;
  instructions?: string;
  redirectUrl?: string;
  raw?: Record<string, unknown>;
};

export type PaymentWebhookResult = {
  handled: boolean;
  paymentStatus?: "pending" | "succeeded" | "failed" | "expired" | "refunded";
  orderStatus?: "pending_payment" | "paid" | "on_hold" | "cancelled";
  providerReference?: string;
  eventId?: string;
};

export interface PaymentProviderAdapter {
  id: PaymentProviderId;
  label: string;
  enabled: boolean;
  initiate(input: PaymentInitiation): Promise<PaymentInitiationResult>;
  handleWebhook(
    payload: unknown,
    headers: Headers,
  ): Promise<PaymentWebhookResult>;
}

export class PaymentProviderNotEnabledError extends Error {
  readonly provider: PaymentProviderId;

  constructor(provider: PaymentProviderId) {
    super(`Payment provider "${provider}" is not enabled yet.`);
    this.name = "PaymentProviderNotEnabledError";
    this.provider = provider;
  }
}

async function notEnabled(
  provider: PaymentProviderId,
): Promise<PaymentInitiationResult> {
  throw new PaymentProviderNotEnabledError(provider);
}

async function noWebhook(): Promise<PaymentWebhookResult> {
  return { handled: false };
}

function planned(
  id: Exclude<PaymentProviderId, "manual">,
  label: string,
): PaymentProviderAdapter {
  return {
    id,
    label,
    enabled: false,
    initiate: () => notEnabled(id),
    handleWebhook: noWebhook,
  };
}

const manual: PaymentProviderAdapter = {
  id: "manual",
  label: "MTN MoMo (manual confirmation)",
  enabled: true,
  async initiate() {
    return {
      status: "pending",
      instructions:
        "Pay the total by MTN MoMo to 0791 126 670 (MTN). Use your order number as the reference, then share your payment confirmation with us on WhatsApp. Our team will confirm receipt before fulfilment. Bank options will be added later.",
    };
  },
  async handleWebhook() {
    return { handled: false };
  },
};

export const PAYMENT_PROVIDERS: Record<PaymentProviderId, PaymentProviderAdapter> = {
  manual,
  mtn_momo: planned("mtn_momo", "MTN MoMo"),
  airtel_money: planned("airtel_money", "Airtel Money"),
  ekash: planned("ekash", "eKash"),
  card: planned("card", "Visa / Mastercard"),
  paypal: planned("paypal", "PayPal"),
  google_pay: planned("google_pay", "Google Pay"),
};

export function getPaymentProvider(
  id: string,
): PaymentProviderAdapter | null {
  if (Object.prototype.hasOwnProperty.call(PAYMENT_PROVIDERS, id)) {
    return PAYMENT_PROVIDERS[id as PaymentProviderId];
  }
  return null;
}

export function getEnabledPaymentProviders(): PaymentProviderAdapter[] {
  return Object.values(PAYMENT_PROVIDERS).filter((provider) => provider.enabled);
}
