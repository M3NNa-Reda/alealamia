import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Package } from "lucide-react";

import Modal from "../../../components/admin/Modal";
import {
  apiMessage,
  cardClass,
  ghostBtn,
  inputClass,
  labelClass,
  primaryBtn,
} from "../../../components/admin/formStyles";
import { SOLUTION_CATEGORIES } from "../../../data/solutionCategories";
import { getAdminServices } from "../../../services/adminServices";
import {
  createSolution,
  getAdminSolutions,
  updateSolution,
} from "../../../services/solutionServices";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const lines = (text) => text.split("\n").map((x) => x.trim()).filter(Boolean);

function SolutionForm({ solution, services, onClose, onDone }) {
  const s = solution;
  const [f, setF] = useState({
    slug: s?.slug ?? "",
    name: s?.name ?? "",
    tagline: s?.tagline ?? "",
    description: s?.description ?? "",
    features: (s?.features ?? []).join("\n"),
    nameAr: s?.nameAr ?? "",
    taglineAr: s?.taglineAr ?? "",
    descriptionAr: s?.descriptionAr ?? "",
    featuresAr: (s?.featuresAr ?? []).join("\n"),
    demoUrl: s?.demoUrl ?? "",
    price: String(s?.price ?? 0),
    customizationPrice: s?.customizationPrice == null ? "" : String(s.customizationPrice),
    monthlyFee: String(s?.monthlyFee ?? 0),
    category: s?.category ?? "other",
    serviceId: s?.serviceId ? String(s.serviceId) : "",
    sortOrder: String(s?.sortOrder ?? 0),
    isActive: s?.isActive ?? true,
  });
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });
  const slugOk = SLUG.test(f.slug.trim());
  const demoOk = !f.demoUrl.trim() || /^https:\/\//i.test(f.demoUrl.trim());
  const valid = slugOk && demoOk && f.name.trim() && f.tagline.trim() && f.description.trim();

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      slug: f.slug.trim(),
      name: f.name.trim(),
      tagline: f.tagline.trim(),
      description: f.description.trim(),
      features: lines(f.features),
      nameAr: f.nameAr.trim(),
      taglineAr: f.taglineAr.trim(),
      descriptionAr: f.descriptionAr.trim(),
      featuresAr: lines(f.featuresAr),
      demoUrl: f.demoUrl.trim() || null,
      price: Number(f.price) || 0,
      customizationPrice: f.customizationPrice === "" ? null : Number(f.customizationPrice),
      monthlyFee: Number(f.monthlyFee) || 0,
      category: f.category,
      serviceId: f.serviceId ? Number(f.serviceId) : null,
      sortOrder: Number(f.sortOrder) || 0,
      isActive: f.isActive,
    };

    try {
      setBusy(true);
      if (s) await updateSolution(s.id, body);
      else await createSolution(body);
      toast.success("Saved.");
      onDone();
    } catch (error) {
      toast.error(apiMessage(error, "Could not save the solution."));
    } finally {
      setBusy(false);
    }
  };

  const field = (id, label, control, hint) => (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      {control}
      {hint && <p className="mt-1 text-xs text-[#B7B8B8]">{hint}</p>}
    </div>
  );

  return (
    <Modal title={s ? "Edit solution" : "New solution"} onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        {field("so-name", "Name", <input id="so-name" required maxLength={150} value={f.name} onChange={set("name")} className={inputClass} />)}
        {field(
          "so-slug",
          "Address key",
          <input id="so-slug" required maxLength={60} value={f.slug} onChange={set("slug")} aria-invalid={f.slug !== "" && !slugOk} className={inputClass} />,
          "Lower-case letters, digits and dashes. It becomes /solutions/<key>."
        )}
        {field("so-tag", "One-line pitch", <input id="so-tag" required maxLength={250} value={f.tagline} onChange={set("tagline")} className={inputClass} />)}
        {field("so-desc", "Description", <textarea id="so-desc" required rows={5} maxLength={4000} value={f.description} onChange={set("description")} className={inputClass} />)}
        {field("so-feat", "Features", <textarea id="so-feat" rows={4} value={f.features} onChange={set("features")} className={inputClass} />, "One per line, up to 20.")}

        <details className="rounded-lg border border-[#4A4D50] p-4">
          <summary className="cursor-pointer text-sm text-[#B7B8B8]">Arabic version (optional)</summary>
          <div className="mt-4 space-y-4">
            {field("so-name-ar", "Name", <input id="so-name-ar" dir="rtl" maxLength={150} value={f.nameAr} onChange={set("nameAr")} className={inputClass} />)}
            {field("so-tag-ar", "One-line pitch", <input id="so-tag-ar" dir="rtl" maxLength={250} value={f.taglineAr} onChange={set("taglineAr")} className={inputClass} />)}
            {field("so-desc-ar", "Description", <textarea id="so-desc-ar" dir="rtl" rows={4} maxLength={4000} value={f.descriptionAr} onChange={set("descriptionAr")} className={inputClass} />)}
            {field("so-feat-ar", "Features", <textarea id="so-feat-ar" dir="rtl" rows={3} value={f.featuresAr} onChange={set("featuresAr")} className={inputClass} />, "One per line, same order as the English ones.")}
          </div>
        </details>

        {field(
          "so-svc",
          "Service a client orders",
          <select id="so-svc" value={f.serviceId} onChange={set("serviceId")} className={inputClass}>
            <option value="">None</option>
            {services.filter((x) => x.isActive).map((x) => (
              <option key={x.id} value={x.id}>{x.name}</option>
            ))}
          </select>,
          "Requesting the solution creates a project for this service."
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {field("so-price", "Price as it is (EGP)", <input id="so-price" type="number" min={0} step="0.01" value={f.price} onChange={set("price")} className={inputClass} />)}
          {field("so-cprice", "Extra for changes (EGP)", <input id="so-cprice" type="number" min={0} step="0.01" value={f.customizationPrice} onChange={set("customizationPrice")} className={inputClass} />, "Leave empty to agree it in a meeting.")}
          {field("so-monthly", "Monthly maintenance (EGP)", <input id="so-monthly" type="number" min={0} step="0.01" value={f.monthlyFee} onChange={set("monthlyFee")} className={inputClass} />, "0 means none.")}
          {field(
            "so-cat",
            "Catalogue group",
            <select id="so-cat" value={f.category} onChange={set("category")} className={inputClass}>
              {SOLUTION_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.title}</option>
              ))}
            </select>
          )}
        </div>

        {field("so-demo", "External demo link (optional, https only)", <input id="so-demo" type="url" maxLength={500} value={f.demoUrl} onChange={set("demoUrl")} aria-invalid={!demoOk} className={inputClass} />)}
        {field("so-ord", "Display order", <input id="so-ord" type="number" min={0} max={10000} value={f.sortOrder} onChange={set("sortOrder")} className={inputClass} />)}

        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} className="accent-[#D95B53]" />
          Visible to visitors
        </label>

        <button type="submit" disabled={busy || !valid} className={primaryBtn}>
          {busy ? "Saving..." : "Save"}
        </button>
      </form>
    </Modal>
  );
}

function AdminSolutionsPage() {
  const [list, setList] = useState(null);
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");
  const [edit, setEdit] = useState(null); // solution | "new" | null

  const load = useCallback(async () => {
    try {
      setError("");
      setList(await getAdminSolutions());
    } catch (e) {
      setError(apiMessage(e, "Could not load the solutions."));
      setList([]);
    }
  }, []);

  useEffect(() => {
    load();
    getAdminServices()
      .then((data) => setServices(Array.isArray(data) ? data : []))
      .catch(() => setServices([]));
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm text-[#D95B53]">
            <Package size={16} /> Admin Management
          </p>
          <h1 className="text-3xl font-bold">Solutions</h1>
          <p className="mt-2 text-sm text-[#B7B8B8]">
            What visitors see on the Solutions page. Each one links to the service a client orders.
          </p>
        </div>
        <button type="button" className={primaryBtn} onClick={() => setEdit("new")}>
          New solution
        </button>
      </div>

      {error && <p role="alert" className="text-red-400">{error}</p>}

      {list === null ? (
        <p className="text-[#B7B8B8]">Loading solutions...</p>
      ) : list.length === 0 ? (
        <div className={cardClass}>
          <p className="text-[#B7B8B8]">No solutions yet. Create the first one.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((s) => (
            <div key={s.id} className={`${cardClass} space-y-3`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="break-words text-lg font-semibold">{s.name}</h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    s.isActive ? "bg-green-500/15 text-green-400" : "bg-gray-500/15 text-gray-400"
                  }`}
                >
                  {s.isActive ? "Visible" : "Hidden"}
                </span>
              </div>
              <p className="break-all text-xs text-[#B7B8B8]">/solutions/{s.slug}</p>
              <p className="break-words text-sm text-[#B7B8B8]">{s.tagline}</p>
              <button type="button" className={ghostBtn} onClick={() => setEdit(s)}>
                Edit
              </button>
            </div>
          ))}
        </div>
      )}

      {edit && (
        <SolutionForm
          solution={edit === "new" ? null : edit}
          services={services}
          onClose={() => setEdit(null)}
          onDone={() => {
            setEdit(null);
            load();
          }}
        />
      )}
    </div>
  );
}

export default AdminSolutionsPage;
