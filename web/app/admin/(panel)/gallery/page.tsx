import type { Metadata } from "next";
import Link from "next/link";
import { getAdminContext } from "@/lib/admin/auth";
import { mediaUrl } from "@/lib/admin/storage";
import {
  removeGalleryImage,
  toggleGalleryPublished,
  updateGalleryImage,
  uploadGalleryImage,
} from "./actions";

export const instant = false;

export const metadata: Metadata = { title: "Gallery" };

type GalleryRow = {
  id: string;
  path: string;
  alt: string;
  caption: string | null;
  category: string | null;
  sort_order: number;
  is_published: boolean;
};

export default async function AdminGalleryPage() {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const { data, count, error } = await ctx.supabase
    .from("gallery_images")
    .select("id, path, alt, caption, category, sort_order, is_published", { count: "exact" })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(200);

  const rows = (data ?? []) as GalleryRow[];

  return (
    <>
      <header className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Content</p>
          <h1>Gallery</h1>
        </div>
        <div className="admin-head-actions">
          <p className="admin-page-meta">
            {count ?? 0} {count === 1 ? "image" : "images"}
          </p>
          <Link className="admin-link" href="/gallery" target="_blank">
            View gallery ↗
          </Link>
        </div>
      </header>

      {error ? (
        <p className="admin-alert admin-alert--warn">
          Could not load gallery images. Check that the migrations have been applied.
        </p>
      ) : null}

      <section className="admin-panel" aria-labelledby="gallery-upload-heading">
        <div className="admin-panel-head">
          <div>
            <p className="admin-eyebrow">Add frame</p>
            <h2 id="gallery-upload-heading">Upload an image</h2>
          </div>
        </div>
        <form className="admin-form" action={uploadGalleryImage}>
          <div className="admin-form-grid">
            <div className="admin-field admin-field--span-2">
              <label htmlFor="g-file">Image file</label>
              <input
                id="g-file"
                name="file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                required
              />
            </div>
            <div className="admin-field">
              <label htmlFor="g-alt">Alt text (required)</label>
              <input
                id="g-alt"
                name="alt"
                type="text"
                required
                placeholder="Container terminal at port collection"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="g-caption">Caption</label>
              <input
                id="g-caption"
                name="caption"
                type="text"
                placeholder="Port collection — Kigali corridor"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="g-category">Division</label>
              <select id="g-category" name="category" defaultValue="Automotive">
                <option value="Automotive">Automotive</option>
                <option value="Logistics">Logistics</option>
              </select>
            </div>
          </div>
          <div className="admin-form-actions">
            <button className="admin-btn admin-btn--primary" type="submit">
              Upload & publish
            </button>
          </div>
          <p className="admin-form-note">
            JPG/PNG/WebP/AVIF, up to 10 MB. Stored in the <code>media</code> bucket.
            New frames appear first on the public gallery.
          </p>
        </form>
      </section>

      <section className="admin-panel admin-panel--flush" aria-labelledby="gallery-list-heading">
        <div className="admin-panel-head admin-panel-head--inset">
          <div>
            <p className="admin-eyebrow">Library</p>
            <h2 id="gallery-list-heading">All frames</h2>
          </div>
        </div>
        {rows.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Frame</th>
                  <th scope="col">Division</th>
                  <th scope="col">Order</th>
                  <th scope="col">State</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const src = mediaUrl(row.path);
                  return (
                    <tr key={row.id}>
                      <td>
                        <div className="admin-product-cell">
                          {src ? (
                            // eslint-disable-next-line @next/next/no-img-element -- admin thumb; path may be local or storage URL
                            <img
                              className="admin-product-thumb"
                              src={src}
                              alt={row.alt}
                              width={48}
                              height={48}
                            />
                          ) : (
                            <span className="admin-product-thumb admin-product-thumb--empty" aria-hidden="true" />
                          )}
                          <div>
                            <p className="admin-cell-strong">{row.caption || row.alt}</p>
                            <span className="admin-cell-sub admin-media-path">{row.path}</span>
                          </div>
                        </div>
                      </td>
                      <td className="admin-cell-muted">{row.category ?? "—"}</td>
                      <td className="admin-cell-muted">{row.sort_order}</td>
                      <td>
                        <span className={`admin-badge admin-badge--${row.is_published ? "info" : "neutral"}`}>
                          {row.is_published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <form action={toggleGalleryPublished}>
                            <input type="hidden" name="id" value={row.id} />
                            <input type="hidden" name="next" value={row.is_published ? "false" : "true"} />
                            <button className="admin-link admin-link--button" type="submit">
                              {row.is_published ? "Unpublish" : "Publish"}
                            </button>
                          </form>
                          <details className="admin-inline-edit">
                            <summary className="admin-link">Edit</summary>
                            <form className="admin-form admin-inline-form" action={updateGalleryImage}>
                              <input type="hidden" name="id" value={row.id} />
                              <div className="admin-field">
                                <label htmlFor={`alt-${row.id}`}>Alt text</label>
                                <input id={`alt-${row.id}`} name="alt" defaultValue={row.alt} required />
                              </div>
                              <div className="admin-field">
                                <label htmlFor={`cap-${row.id}`}>Caption</label>
                                <input id={`cap-${row.id}`} name="caption" defaultValue={row.caption ?? ""} />
                              </div>
                              <div className="admin-field">
                                <label htmlFor={`cat-${row.id}`}>Division</label>
                                <select id={`cat-${row.id}`} name="category" defaultValue={row.category ?? "Automotive"}>
                                  <option value="Automotive">Automotive</option>
                                  <option value="Logistics">Logistics</option>
                                </select>
                              </div>
                              <div className="admin-field">
                                <label htmlFor={`ord-${row.id}`}>Sort order</label>
                                <input id={`ord-${row.id}`} name="sort_order" type="number" defaultValue={row.sort_order} />
                              </div>
                              <button className="admin-btn admin-btn--ghost admin-btn--sm" type="submit">
                                Save frame
                              </button>
                            </form>
                          </details>
                          <form action={removeGalleryImage}>
                            <input type="hidden" name="id" value={row.id} />
                            <button className="admin-link admin-link--button admin-link--danger" type="submit">
                              Delete
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">
            <p className="admin-empty-title">No gallery images yet.</p>
            <p>Upload one above — the public gallery keeps showing demo frames until you publish your own.</p>
          </div>
        )}
      </section>
    </>
  );
}
