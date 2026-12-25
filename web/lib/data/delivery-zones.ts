"use cache";

import { createPublicClient } from "@/lib/supabase/public";

export type DeliveryZone = {
  id: string;
  name: string;
  district: string | null;
  feeRwf: number;
  etaText: string | null;
};

const DEMO_ZONES: DeliveryZone[] = [
  {
    id: "kigali",
    name: "Kigali delivery",
    district: "Gasabo / Kicukiro / Nyarugenge",
    feeRwf: 5000,
    etaText: "Same or next working day",
  },
  {
    id: "upcountry",
    name: "Upcountry delivery",
    district: null,
    feeRwf: 15000,
    etaText: "2–3 working days",
  },
];

type ZoneRow = {
  id: string;
  name: string;
  district: string | null;
  fee_rwf: number;
  eta_text: string | null;
  is_active: boolean;
  sort_order: number;
};

export async function getDeliveryZones(): Promise<DeliveryZone[]> {
  const supabase = createPublicClient();
  if (!supabase) return DEMO_ZONES;

  const { data, error } = await supabase
    .from("delivery_zones")
    .select("id, name, district, fee_rwf, eta_text, is_active, sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) return DEMO_ZONES;

  return (data as ZoneRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    district: row.district,
    feeRwf: row.fee_rwf,
    etaText: row.eta_text,
  }));
}
