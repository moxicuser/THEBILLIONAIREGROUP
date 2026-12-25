import type { Metadata } from "next";
import Link from "next/link";
import { getAdminContext } from "@/lib/admin/auth";
import { formatRwfAdmin } from "@/lib/admin/format";
import { site } from "@/lib/site";
import {
  deleteDeliveryZone,
  saveBusinessSettings,
  saveDeliveryZone,
} from "./actions";

export const instant = false;

export const metadata: Metadata = { title: "Settings" };

type ZoneRow = {
  id: string;
  name: string;
  district: string | null;
  fee_rwf: number;
  eta_text: string | null;
  is_active: boolean;
  sort_order: number;
};

type BusinessSettings = {
  phone?: string;
  phoneDisplay?: string;
  whatsapp?: string;
  email?: string;
  location?: string;
  hours?: string;
  note?: string;
};

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const sp = await searchParams;
  const editId = sp.edit && /^[0-9a-f-]{36}$/i.test(sp.edit) ? sp.edit : "";

  const [{ data: zoneData }, { data: settingsData }] = await Promise.all([
    ctx.supabase
      .from("delivery_zones")
      .select("id, name, district, fee_rwf, eta_text, is_active, sort_order")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true })
      .returns<ZoneRow[]>(),
    ctx.supabase
      .from("settings")
      .select("value")
      .eq("key", "public_business")
      .maybeSingle<{ value: BusinessSettings }>(),
  ]);

  const zones = zoneData ?? [];
  const editing = zones.find((z) => z.id === editId) ?? null;
  const business = settingsData?.value ?? {};

  return (
    <>
      <header className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Configure</p>
          <h1>Settings</h1>
        </div>
        <p className="admin-page-meta">Checkout delivery zones & business contact</p>
      </header>

      <section className="admin-panel" aria-labelledby="zone-form-heading">
        <div className="admin-panel-head">
          <div>
            <p className="admin-eyebrow">Checkout</p>
            <h2 id="zone-form-heading">{editing ? `Edit zone: ${editing.name}` : "Add delivery zone"}</h2>
          </div>
          {editing ? <Link className="admin-link" href="/admin/settings">Cancel edit</Link> : null}
        </div>

        <form className="admin-form" action={saveDeliveryZone}>
          {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="z-name">Zone name</label>
              <input id="z-name" name="name" type="text" required defaultValue={editing?.name ?? ""} placeholder="Kigali delivery" />
            </div>
            <div className="admin-field">
              <label htmlFor="z-district">District / coverage</label>
              <input id="z-district" name="district" type="text" defaultValue={editing?.district ?? ""} placeholder="Gasabo / Kicukiro / Nyarugenge" />
            </div>
            <div className="admin-field">
              <label htmlFor="z-fee">Delivery fee (RWF)</label>
              <input id="z-fee" name="fee_rwf" type="text" inputMode="numeric" required defaultValue={editing?.fee_rwf ?? ""} placeholder="5000" />
            </div>
            <div className="admin-field">
              <label htmlFor="z-eta">ETA</label>
              <input id="z-eta" name="eta_text" type="text" defaultValue={editing?.eta_text ?? ""} placeholder="Same or next working day" />
            </div>
            <div className="admin-field">
              <label htmlFor="z-sort">Sort order</label>
              <input id="z-sort" name="sort_order" type="number" defaultValue={editing?.sort_order ?? 0} />
            </div>
            <div className="admin-field">
              <label className="admin-check" htmlFor="z-active">
                <input id="z-active" type="checkbox" name="is_active" defaultChecked={editing ? editing.is_active : true} />
                <span>Active in checkout</span>
              </label>
            </div>
          </div>
          <div className="admin-form-actions">
            <button className="admin-btn admin-btn--primary" type="submit">
              {editing ? "Save zone" : "Add zone"}
            </button>
          </div>
          <p className="admin-form-note">
            Checkout totals are computed from these fees on the server. Inactive zones are hidden.
          </p>
        </form>
      </section>

      <section className="admin-panel admin-panel--flush" aria-labelledby="zone-list-heading">
        <div className="admin-panel-head admin-panel-head--inset">
          <div>
            <p className="admin-eyebrow">Zones</p>
            <h2 id="zone-list-heading">Delivery zones</h2>
          </div>
        </div>
        {zones.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Zone</th>
                  <th scope="col">Fee</th>
                  <th scope="col">ETA</th>
                  <th scope="col">State</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((zone) => (
                  <tr key={zone.id}>
                    <td>
                      <p className="admin-cell-strong">{zone.name}</p>
                      <span className="admin-cell-sub">{zone.district ?? "—"}</span>
                    </td>
                    <td className="admin-cell-right admin-cell-strong">{formatRwfAdmin(zone.fee_rwf)}</td>
                    <td className="admin-cell-muted">{zone.eta_text ?? "—"}</td>
                    <td>
                      <span className={`admin-badge admin-badge--${zone.is_active ? "info" : "neutral"}`}>
                        {zone.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <Link className="admin-link" href={`/admin/settings?edit=${zone.id}`}>Edit</Link>
                        <form action={deleteDeliveryZone}>
                          <input type="hidden" name="id" value={zone.id} />
                          <button className="admin-link admin-link--button admin-link--danger" type="submit">
                            Delete
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">
            <p className="admin-empty-title">No zones saved yet.</p>
            <p>Add one above; checkout uses the demo zones until your own are active.</p>
          </div>
        )}
      </section>

      <section className="admin-panel" aria-labelledby="business-heading">
        <div className="admin-panel-head">
          <div>
            <p className="admin-eyebrow">Business details</p>
            <h2 id="business-heading">Contact & hours</h2>
          </div>
        </div>
        <form className="admin-form" action={saveBusinessSettings}>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="b-phone">Phone (digits)</label>
              <input id="b-phone" name="phone" type="text" required defaultValue={business.phone ?? site.phone} />
            </div>
            <div className="admin-field">
              <label htmlFor="b-phone-display">Phone display</label>
              <input id="b-phone-display" name="phoneDisplay" type="text" defaultValue={business.phoneDisplay ?? site.phoneDisplay} />
            </div>
            <div className="admin-field">
              <label htmlFor="b-whatsapp">WhatsApp number</label>
              <input id="b-whatsapp" name="whatsapp" type="text" defaultValue={business.whatsapp ?? site.whatsapp} />
            </div>
            <div className="admin-field">
              <label htmlFor="b-email">Email</label>
              <input id="b-email" name="email" type="email" required defaultValue={business.email ?? site.email} />
            </div>
            <div className="admin-field">
              <label htmlFor="b-location">Location</label>
              <input id="b-location" name="location" type="text" defaultValue={business.location ?? site.location} />
            </div>
            <div className="admin-field">
              <label htmlFor="b-hours">Opening hours</label>
              <input id="b-hours" name="hours" type="text" defaultValue={business.hours ?? "Mon–Sat 08:00–18:00"} />
            </div>
            <div className="admin-field admin-field--span-2">
              <label htmlFor="b-note">Public note</label>
              <input id="b-note" name="note" type="text" defaultValue={business.note ?? ""} placeholder="Optional note shown with contact details" />
            </div>
          </div>
          <div className="admin-form-actions">
            <button className="admin-btn admin-btn--primary" type="submit">Save business details</button>
          </div>
          <p className="admin-form-note">
            Stored as the public <code>public_business</code> setting. Storefront contact display
            can read this once a live database is connected.
          </p>
        </form>
      </section>
    </>
  );
}
