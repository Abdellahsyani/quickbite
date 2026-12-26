import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, FileText, Image, MapPin, Upload, X } from "lucide-react";
import api, { menuImageURL } from "../api";

const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const maxFileSize = 10 * 1024 * 1024;
const cardClass = "min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-6";
const inputClass = "mt-2 w-full rounded-lg border border-line-strong bg-cream px-3 py-2.5 font-normal text-ink";

function MediaEditor({ field, title, uploadLabel, replaceLabel, savedPath, selection, onChange }) {
  const [error, setError] = useState("");
  const isMenu = field === "sampleMenu";
  const acceptedTypes = isMenu ? [...imageTypes, "application/pdf"] : imageTypes;
  const savedUrl = savedPath ? menuImageURL(savedPath) : null;
  const pendingUrl = selection?.url;
  const previewUrl = pendingUrl ?? savedUrl;
  const isPdf = selection ? selection.file.type === "application/pdf" : savedPath?.endsWith(".pdf");
  const Icon = isMenu ? FileText : Image;

  useEffect(() => {
    if (pendingUrl) return () => URL.revokeObjectURL(pendingUrl);
  }, [pendingUrl]);

  function selectFile(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (!acceptedTypes.includes(file.type)) {
      setError(isMenu ? "Choose a JPEG, PNG, WebP, GIF, or PDF." : "Choose a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    if (!file.size || file.size > maxFileSize) {
      setError(!file.size ? "Choose a file that isn’t empty." : "Choose a file that is 10 MB or smaller.");
      return;
    }
    setError("");
    onChange({ file, url: URL.createObjectURL(file) });
  }

  return (
    <section className={cardClass} aria-labelledby={`${field}-heading`}>
      <h2 id={`${field}-heading`} className="font-heading mb-4 flex items-center gap-2 text-lg font-bold">
        <Icon size={20} className="text-burgundy" aria-hidden="true" /> {title}
      </h2>
      <div className="relative grid aspect-(--qb-cover-ratio) w-full place-items-center overflow-hidden rounded-xl border border-line bg-tint">
        {previewUrl && !isPdf && (
          <img
            src={previewUrl}
            alt={isMenu ? "Sample menu preview" : "Restaurant cover preview"}
            className={`absolute inset-0 size-full ${isMenu ? "object-contain" : "object-cover"}`}
          />
        )}
        {(!previewUrl || isPdf) && (
          <div className="grid justify-items-center gap-2 px-4 text-center text-muted">
            <Icon size={28} className="text-burgundy" aria-hidden="true" />
            <p className="text-sm font-semibold">{isPdf ? "PDF sample menu" : `No ${title.toLowerCase()} uploaded`}</p>
            {isPdf && (
              <a className="font-semibold text-burgundy underline underline-offset-4" href={previewUrl} target="_blank" rel="noreferrer">
                Open menu <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <input
          id={field}
          name={field}
          type="file"
          accept={acceptedTypes.join(",")}
          className="peer sr-only"
          aria-describedby={error ? `${field}-formats ${field}-error` : `${field}-formats`}
          aria-invalid={error ? true : undefined}
          onChange={selectFile}
        />
        <label htmlFor={field} className="qb-button qb-outline text-burgundy hover:bg-soft peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-burgundy peer-disabled:cursor-not-allowed peer-disabled:opacity-65">
          <Upload size={16} aria-hidden="true" /> {savedPath || selection ? replaceLabel : uploadLabel}
        </label>
        {selection && (
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-burgundy hover:bg-soft"
            onClick={() => {
              setError("");
              onChange(null);
            }}
          >
            <X size={16} aria-hidden="true" /> Discard selection
            <span className="sr-only"> for {title.toLowerCase()}</span>
          </button>
        )}
      </div>
      <p id={`${field}-formats`} className="mt-2 text-sm text-muted">
        JPEG, PNG, WebP, GIF{isMenu ? ", or PDF" : ""}. Up to 10 MB.
      </p>
      {error && <p id={`${field}-error`} role="alert" className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
      {selection && <p className="mt-2 text-sm text-burgundy">Pending: {selection.file.name}</p>}
      {savedUrl && (selection || (isMenu && !isPdf)) && (
        <a
          href={savedUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-burgundy underline underline-offset-4"
        >
          {selection && !isMenu && <img src={savedUrl} alt="" className="h-8 w-14 rounded object-cover" />}
          {isMenu ? (selection ? "Open saved menu" : "Open menu") : "Open saved cover"}
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
    </section>
  );
}

export default function RestaurantProfileForm() {
  const [profile, setProfile] = useState(null);
  const [location, setLocation] = useState({ address: "", city: "" });
  const [cover, setCover] = useState(null);
  const [menu, setMenu] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    api.get("/restaurants/profile", { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setProfile(data);
        setLocation({ address: data.address ?? "", city: data.city ?? "" });
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError("Couldn’t load your restaurant profile. Refresh to try again.");
      });
    return () => controller.abort();
  }, []);

  const addressChanged = location.address.trim() !== (profile?.address ?? "");
  const cityChanged = location.city.trim() !== (profile?.city ?? "");
  const hasChanges = addressChanged || cityChanged || cover || menu;

  async function save(event) {
    event.preventDefault();
    if (saving || !hasChanges) return;

    const data = new FormData();
    if (addressChanged) data.set("address", location.address.trim());
    if (cityChanged) data.set("city", location.city.trim());
    if (cover) data.set("coverImage", cover.file);
    if (menu) data.set("sampleMenu", menu.file);

    setSaving(true);
    setFeedback(null);
    try {
      const { data: updated } = await api.patch("/restaurants/profile", data);
      setProfile(updated);
      setLocation({ address: updated.address ?? "", city: updated.city ?? "" });
      setCover(null);
      setMenu(null);
      setFeedback({ message: "Restaurant profile saved." });
    } catch (error) {
      setFeedback({
        error: true,
        message: error.response?.data?.message || "Couldn’t save your restaurant profile. Your changes are still here. Try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  function updateLocation(event) {
    const { name, value } = event.target;
    setLocation((current) => ({ ...current, [name]: value }));
    setFeedback(null);
  }

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5 sm:mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">Restaurant profile</h1>
          {profile && <p className="mt-1 text-lg text-muted">{profile.name}</p>}
        </div>
        {profile?.id && (
          <Link to={`/restaurants/${profile.id}`} className="qb-button qb-outline text-burgundy hover:bg-surface">
            View public profile <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        )}
      </header>
      {loadError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{loadError}</p>}
      {!profile && !loadError && <p role="status" className="text-muted">Loading restaurant profile…</p>}
      {profile && (
        <form onSubmit={save}>
          <fieldset disabled={saving} className="grid min-w-0 gap-4 sm:gap-5">
            <section className={cardClass} aria-labelledby="profile-location">
              <h2 id="profile-location" className="font-heading mb-4 flex items-center gap-2 text-lg font-bold">
                <MapPin size={20} className="text-burgundy" aria-hidden="true" /> Location
              </h2>
              <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
                <label className="min-w-0 text-sm font-semibold">
                  Full street address
                  <input name="address" autoComplete="street-address" maxLength={250} value={location.address} onChange={updateLocation} className={inputClass} />
                </label>
                <label className="min-w-0 text-sm font-semibold">
                  City
                  <input name="city" autoComplete="address-level2" maxLength={100} value={location.city} onChange={updateLocation} className={inputClass} />
                </label>
              </div>
            </section>
            <div className="grid gap-4 md:grid-cols-2 sm:gap-5">
              <MediaEditor
                field="coverImage"
                title="Cover photo"
                uploadLabel="Upload cover photo"
                replaceLabel="Replace photo"
                savedPath={profile.coverImageUrl}
                selection={cover}
                onChange={(file) => { setCover(file); setFeedback(null); }}
              />
              <MediaEditor
                field="sampleMenu"
                title="Sample menu"
                uploadLabel="Upload sample menu"
                replaceLabel="Replace menu"
                savedPath={profile.sampleMenuUrl}
                selection={menu}
                onChange={(file) => { setMenu(file); setFeedback(null); }}
              />
            </div>
          </fieldset>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <button type="submit" disabled={saving || !hasChanges} className="qb-button qb-primary">
              {saving ? "Saving…" : "Save changes"}
            </button>
            {feedback && (
              <p role={feedback.error ? "alert" : "status"} className={`flex items-center gap-2 text-sm font-semibold ${feedback.error ? "text-red-700" : "text-emerald-800"}`}>
                {!feedback.error && <CheckCircle2 size={18} aria-hidden="true" />}
                {feedback.message}
              </p>
            )}
            <span className="sr-only" role="status">{saving ? "Saving restaurant profile…" : ""}</span>
          </div>
        </form>
      )}
    </>
  );
}
