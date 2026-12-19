import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Layers } from "lucide-react";

import Modal from "../../../components/admin/Modal";
import {
  apiMessage,
  cardClass,
  ghostBtn,
  inputClass,
  labelClass,
  primaryBtn,
} from "../../../components/admin/formStyles";
import {
  attachSkillToTrack,
  createSkill,
  createTrack,
  detachSkillFromTrack,
  getSkillsAdmin,
  getSkillsOfTrackAdmin,
  getTracksAdmin,
  setSkillActive,
  setTrackActive,
  updateSkill,
  updateTrack,
} from "../../../services/catalogAdminServices";

const Pill = ({ active }) => (
  <span
    className={`rounded-full px-3 py-1 text-xs font-semibold ${
      active ? "bg-green-500/15 text-green-400" : "bg-gray-500/15 text-gray-400"
    }`}
  >
    {active ? "Active" : "Hidden"}
  </span>
);

function NameForm({ kind, item, onClose, onDone }) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const body = { name: name.trim(), description: description.trim() || null };
    const create = kind === "track" ? createTrack : createSkill;
    const update = kind === "track" ? updateTrack : updateSkill;

    try {
      setBusy(true);
      if (item) await update(item.id, body);
      else await create(body);
      toast.success("Saved.");
      onDone();
    } catch (error) {
      toast.error(apiMessage(error, "Could not save."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`${item ? "Edit" : "New"} ${kind}`} onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <div>
          <label htmlFor="tn" className={labelClass}>Name</label>
          <input id="tn" required maxLength={200} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="td" className={labelClass}>Description (optional)</label>
          <textarea id="td" maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
        </div>
        <button type="submit" disabled={busy || !name.trim()} className={primaryBtn}>
          {busy ? "Saving..." : "Save"}
        </button>
      </form>
    </Modal>
  );
}

function TrackSkills({ track, allSkills, onClose, onChanged }) {
  const [inTrack, setInTrack] = useState(null);
  const [pick, setPick] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setInTrack(await getSkillsOfTrackAdmin(track.id));
    } catch (e) {
      toast.error(apiMessage(e, "Could not load the skills of this track."));
      setInTrack([]);
    }
  }, [track.id]);

  useEffect(() => {
    load();
  }, [load]);

  const attached = new Set((inTrack ?? []).map((s) => s.id));
  const available = allSkills.filter((s) => !attached.has(s.id));

  const run = async (action, okMessage) => {
    try {
      setBusy(true);
      await action();
      toast.success(okMessage);
      await load();
      onChanged();
    } catch (e) {
      toast.error(apiMessage(e, "That did not work."));
    } finally {
      setBusy(false);
    }
  };

  const createAndAttach = (e) => {
    e.preventDefault();
    const skillName = name.trim();
    run(async () => {
      await createSkill({ name: skillName, description: null });
      const all = await getSkillsAdmin();
      const made = all
        .filter((s) => s.name.toLowerCase() === skillName.toLowerCase())
        .sort((a, b) => b.id - a.id)[0];
      if (made) await attachSkillToTrack(track.id, made.id);
      setName("");
    }, "Skill created and added.");
  };

  return (
    <Modal title={`Skills in “${track.name}”`} onClose={onClose}>
      <div className="space-y-5">
        {inTrack === null ? (
          <p className="text-[#B7B8B8]">Loading...</p>
        ) : inTrack.length === 0 ? (
          <p className="text-[#B7B8B8]">No skills in this track yet.</p>
        ) : (
          <ul className="space-y-2">
            {inTrack.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 rounded-lg bg-[#303336] px-4 py-3 text-sm">
                <span className="break-words">{s.name}</span>
                <button
                  type="button"
                  className={ghostBtn}
                  disabled={busy}
                  onClick={() => run(() => detachSkillFromTrack(track.id, s.id), "Skill removed from track.")}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        {available.length > 0 && (
          <div className="flex gap-3">
            <select aria-label="Existing skill" value={pick} onChange={(e) => setPick(e.target.value)} className={inputClass}>
              <option value="">Add an existing skill</option>
              {available.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <button
              type="button"
              className={ghostBtn}
              disabled={!pick || busy}
              onClick={() => run(async () => { await attachSkillToTrack(track.id, Number(pick)); setPick(""); }, "Skill added to track.")}
            >
              Add
            </button>
          </div>
        )}

        <form className="flex gap-3" onSubmit={createAndAttach}>
          <input
            aria-label="New skill name"
            placeholder="Or create a new skill"
            maxLength={200}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
          <button type="submit" disabled={!name.trim() || busy} className={primaryBtn}>
            Create
          </button>
        </form>
      </div>
    </Modal>
  );
}

function AdminTracksPage() {
  const [tracks, setTracks] = useState(null);
  const [skills, setSkills] = useState(null);
  const [error, setError] = useState("");
  const [trackEdit, setTrackEdit] = useState(null); // track | "new" | null
  const [skillEdit, setSkillEdit] = useState(null);
  const [manage, setManage] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadTracks = useCallback(async () => {
    try {
      setError("");
      setTracks(await getTracksAdmin());
    } catch (e) {
      setError(apiMessage(e, "Could not load the tracks."));
      setTracks([]);
    }
  }, []);

  const loadSkills = useCallback(async () => {
    try {
      setSkills(await getSkillsAdmin());
    } catch (e) {
      setError(apiMessage(e, "Could not load the skills."));
      setSkills([]);
    }
  }, []);

  useEffect(() => {
    loadTracks();
    loadSkills();
  }, [loadTracks, loadSkills]);

  const toggle = async (setter, item, label, reload) => {
    try {
      setBusy(true);
      await setter(item.id, !item.isActive);
      toast.success(item.isActive ? `${label} hidden.` : `${label} visible.`);
      reload();
    } catch (e) {
      toast.error(apiMessage(e, "Could not change the status."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm text-[#D95B53]">
            <Layers size={16} /> Admin Management
          </p>
          <h1 className="text-3xl font-bold">Tracks and skills</h1>
          <p className="mt-2 text-sm text-[#B7B8B8]">
            Freelancers pick a track and skills; tasks are offered to matching freelancers.
          </p>
        </div>
        <button type="button" className={primaryBtn} onClick={() => setTrackEdit("new")}>
          New track
        </button>
      </div>

      {error && <p role="alert" className="text-red-400">{error}</p>}

      {tracks === null ? (
        <p className="text-[#B7B8B8]">Loading tracks...</p>
      ) : tracks.length === 0 ? (
        <div className={cardClass}>
          <h2 className="font-semibold">No tracks yet</h2>
          <p className="mt-2 text-sm text-[#B7B8B8]">
            Create your first track (for example “Content &amp; Design”), then add skills to it.
            Freelancers cannot finish their profile until a track exists.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tracks.map((t) => (
            <div key={t.id} className={`${cardClass} space-y-3`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="break-words text-lg font-semibold">{t.name}</h3>
                <Pill active={t.isActive} />
              </div>
              <p className="break-words text-sm text-[#B7B8B8]">{t.description || "No description."}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={primaryBtn.replace("px-5 py-3", "px-4 py-2")} onClick={() => setManage(t)}>
                  Skills
                </button>
                <button type="button" className={ghostBtn} onClick={() => setTrackEdit(t)}>Edit</button>
                <button type="button" className={ghostBtn} disabled={busy} onClick={() => toggle(setTrackActive, t, "Track", loadTracks)}>
                  {t.isActive ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Skills library</h2>
          <p className="text-sm text-[#B7B8B8]">All skills, including ones not yet in a track.</p>
        </div>
        <button type="button" className={ghostBtn} onClick={() => setSkillEdit("new")}>New skill</button>
      </div>

      {skills === null ? (
        <p className="text-[#B7B8B8]">Loading skills...</p>
      ) : skills.length === 0 ? (
        <p className="text-[#B7B8B8]">No skills yet.</p>
      ) : (
        <ul className={`${cardClass} space-y-3`}>
          {skills.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3">
              <span className="break-words text-sm">
                <strong>{s.name}</strong>
                {s.description && <span className="text-[#B7B8B8]"> — {s.description}</span>}
              </span>
              <span className="flex items-center gap-2">
                <Pill active={s.isActive} />
                <button type="button" className={ghostBtn} onClick={() => setSkillEdit(s)}>Edit</button>
                <button type="button" className={ghostBtn} disabled={busy} onClick={() => toggle(setSkillActive, s, "Skill", loadSkills)}>
                  {s.isActive ? "Hide" : "Show"}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {trackEdit && (
        <NameForm
          kind="track"
          item={trackEdit === "new" ? null : trackEdit}
          onClose={() => setTrackEdit(null)}
          onDone={() => {
            setTrackEdit(null);
            loadTracks();
          }}
        />
      )}
      {skillEdit && (
        <NameForm
          kind="skill"
          item={skillEdit === "new" ? null : skillEdit}
          onClose={() => setSkillEdit(null)}
          onDone={() => {
            setSkillEdit(null);
            loadSkills();
          }}
        />
      )}
      {manage && (
        <TrackSkills track={manage} allSkills={skills ?? []} onClose={() => setManage(null)} onChanged={loadSkills} />
      )}
    </div>
  );
}

export default AdminTracksPage;
