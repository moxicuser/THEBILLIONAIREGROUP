import { NextResponse } from "next/server";
import {
  getPaymentProvider,
  PaymentProviderNotEnabledError,
} from "@/lib/payments/adapter";

/**
 * Future provider webhook entrypoint. Verification, event deduplication and
 * order/payment state transitions belong in the enabled provider's adapter.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider: id } = await params;
  const provider = getPaymentProvider(id);
  if (!provider) {
    return NextResponse.json({ error: "Unknown provider" }, { status: 404 });
  }
  if (!provider.enabled) {
    return NextResponse.json(
      { error: "Provider not enabled" },
      { status: 501 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    const result = await provider.handleWebhook(payload, request.headers);
    return NextResponse.json({ received: result.handled });
  } catch (error) {
    if (error instanceof PaymentProviderNotEnabledError) {
      return NextResponse.json({ error: "Provider not enabled" }, { status: 501 });
    }
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
