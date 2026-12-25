export function formatRwfAdmin(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return `RWF ${Math.round(value).toLocaleString("en-US")}`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatShortDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pending payment",
  paid: "Paid",
  processing: "Processing",
  ready: "Ready",
  fulfilled: "Fulfilled",
  on_hold: "On hold",
  cancelled: "Cancelled",
  refunded: "Refunded",
  partially_refunded: "Partially refunded",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  initiated: "Initiated",
  pending: "Pending",
  requires_action: "Action needed",
  succeeded: "Succeeded",
  failed: "Failed",
  expired: "Expired",
  refunded: "Refunded",
  partially_refunded: "Partially refunded",
  disputed: "Disputed",
};

const INQUIRY_STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  closed: "Closed",
};

const TRANSPORT_STATUS_LABELS: Record<string, string> = {
  new: "New",
  reviewing: "Reviewing",
  quoted: "Quoted",
  scheduled: "Scheduled",
  in_transit: "In transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function orderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[status] ?? status;
}

export function paymentStatusLabel(status: string): string {
  return PAYMENT_STATUS_LABELS[status] ?? status;
}

export function inquiryStatusLabel(status: string): string {
  return INQUIRY_STATUS_LABELS[status] ?? status;
}

export function transportStatusLabel(status: string): string {
  return TRANSPORT_STATUS_LABELS[status] ?? status;
}

export const ORDER_STATUS_OPTIONS = [
  "pending_payment",
  "paid",
  "processing",
  "ready",
  "fulfilled",
  "on_hold",
  "cancelled",
  "refunded",
  "partially_refunded",
] as const;

export const INQUIRY_STATUS_OPTIONS = ["new", "contacted", "quoted", "closed"] as const;

export const TRANSPORT_STATUS_OPTIONS = [
  "new",
  "reviewing",
  "quoted",
  "scheduled",
  "in_transit",
  "delivered",
  "cancelled",
] as const;

export function transportStatusTone(status: string): string {
  if (status === "cancelled") return "danger";
  if (status === "delivered") return "success";
  if (status === "new") return "warn";
  return "info";
}

/** Kenya/Rwanda-friendly WhatsApp number from a local or international phone. */
export function whatsappNumber(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0") && digits.length === 10) return `250${digits.slice(1)}`;
  return digits;
}

export function orderStatusTone(status: string): string {
  if (status === "cancelled" || status === "refunded") return "danger";
  if (status === "fulfilled") return "success";
  if (status === "processing" || status === "ready" || status === "paid") return "info";
  return "warn";
}
