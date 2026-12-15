import { Link } from "react-router-dom";
import { api } from "../../api/client";
import type { Meeting, PendingFreelancer, Project, Submission, Ticket } from "../../api/types";
import { Async, PageHead, Stat, useAsync } from "../../ui/Components";
import { ICal, IChat, IFolder, IShield, IUsers } from "../../ui/Icons";
import { tr } from "../../i18n";

export default function Overview() {
  const s = useAsync(async () => {
    const [pr, fr, sub, me, ti] = await Promise.all([
      api.get<Project[]>("/api/admin/projects", { status: 0 }).catch(() => []),
      api.get<PendingFreelancer[]>("/api/admin/freelancers/pending").catch(() => []),
      api.get<Submission[]>("/api/admin/submissions").catch(() => []),
      api.get<Meeting[]>("/api/admin/meetings", { status: 0 }).catch(() => []),
      api.get<Ticket[]>("/api/admin/support/tickets", { status: 0 }).catch(() => []),
    ]);
    return { pending: { projects: pr, freelancers: fr, submissions: sub.filter((x) => x.status === 0) }, projects: pr.length, freelancers: fr.length, reviews: sub.filter((x) => x.status === 0).length, meetings: me.length, tickets: ti.length };
  });
  return (
    <>
      <PageHead title={tr("Overview")} sub={tr("What needs your attention right now.")} />
      <Async state={s}>{(x) => (
        <div className="stack lg"><div className="grid kpis">
          <Link to="/app/admin/projects" className={`stat-link${x.projects > 0 ? " hot" : ""}`}><Stat label={tr("Projects awaiting review")} value={x.projects} icon={<IFolder />} /></Link>
          <Link to="/app/admin/freelancers" className={`stat-link${x.freelancers > 0 ? " hot" : ""}`}><Stat label={tr("Freelancers to approve")} value={x.freelancers} icon={<IUsers />} /></Link>
          <Link to="/app/admin/submissions" className={`stat-link${x.reviews > 0 ? " hot" : ""}`}><Stat label={tr("Deliveries to review")} value={x.reviews} icon={<IShield />} /></Link>
          <Link to="/app/admin/meetings" className={`stat-link${x.meetings > 0 ? " hot" : ""}`}><Stat label={tr("Meeting requests")} value={x.meetings} icon={<ICal />} /></Link>
          <Link to="/app/support" className={`stat-link${x.tickets > 0 ? " hot" : ""}`}><Stat label={tr("Open support tickets")} value={x.tickets} icon={<IChat />} /></Link>
        </div>
        <div className="grid two">
          <div className="card stack"><h3>{tr("Next up")}</h3>
            {x.pending.projects.length + x.pending.freelancers.length + x.pending.submissions.length === 0 ? <p className="muted">{tr("Nothing is waiting for you. Good work.")}</p> : <ul className="todo">
              {x.pending.projects.slice(0, 4).map((p) => <li key={`p${p.id}`}><span className="badge">{tr("Project")}</span><Link className="break" to="/app/admin/projects">{p.title}</Link></li>)}
              {x.pending.freelancers.slice(0, 4).map((f) => <li key={`f${f.id}`}><span className="badge">{tr("Freelancer")}</span><Link className="break" to="/app/admin/freelancers">{f.fullName} · {f.title}</Link></li>)}
              {x.pending.submissions.slice(0, 4).map((u) => <li key={`s${u.id}`}><span className="badge">{tr("Delivery")}</span><Link to="/app/admin/submissions">{tr("Task")} #{u.taskId}</Link></li>)}
            </ul>}
          </div>
          <div className="card stack"><h3>{tr("Quick actions")}</h3>
            <div className="row"><Link className="btn gold" to="/app/admin/tasks">{tr("New task")}</Link><Link className="btn ghost" to="/app/admin/solutions">{tr("Solutions")}</Link><Link className="btn ghost" to="/app/admin/users">{tr("Users")}</Link></div>
          </div>
        </div></div>)}</Async>
    </>
  );
}
