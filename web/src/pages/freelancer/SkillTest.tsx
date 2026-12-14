import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import type { SkillTest as Test, SkillTestResult } from "../../api/types";
import { Async, ErrorBox, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate } from "../../ui/format";
import { tr } from "../../i18n";

export default function SkillTest() {
  const t = useAsync(() => api.get<Test>("/api/FreelancerProfile/skill-test"));
  return (
    <>
      <PageHead title={tr("Basic skills check")} sub={tr("Ten short questions. It takes about five minutes and helps us approve you faster.")} />
      <Async state={t}>{(test) => <Runner test={test} onFinished={t.reload} />}</Async>
    </>
  );
}

function Runner({ test, onFinished }: { test: Test; onFinished: () => void }) {
  const [answers, setAnswers] = useState<number[]>(() => test.questions.map(() => -1));
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<SkillTestResult | null>(null);
  const a = useAction();
  const total = test.questions.length;
  const locked = test.nextAttemptAt != null;

  if (result) return (
    <div className="card stack" style={{ maxWidth: 640 }} role="status">
      <h2 style={{ margin: 0 }}>{result.passed ? tr("Well done") : tr("Not quite yet")}</h2>
      <p className="lead" style={{ margin: 0 }}><strong>{result.score}%</strong> · {result.correct} / {result.total} {tr("correct")}</p>
      <div className="meter" aria-hidden="true"><span style={{ width: `${result.score}%` }} /></div>
      <p className="muted">{result.passed ? tr("Your result is saved and the team will see it when they review your profile.") : tr("You can try again after 24 hours. Your portfolio also counts, so keep adding your best work.")}</p>
      <Link className="btn gold" to="/app/freelancer/portfolio" style={{ justifySelf: "start" }}>{tr("Next: add your portfolio")}</Link>
    </div>
  );

  if (locked) return (
    <div className="card stack" style={{ maxWidth: 640 }}>
      <h3 style={{ margin: 0 }}>{tr("Your last score")}: {test.lastScore}%</h3>
      <p className="muted">{tr("You can try again on")} {fmtDate(test.nextAttemptAt!)}.</p>
      <Link className="btn gold" to="/app/freelancer/portfolio" style={{ justifySelf: "start" }}>{tr("Add your portfolio")}</Link>
    </div>
  );

  const q = test.questions[step];
  const last = step === total - 1;
  const ready = answers.every((x) => x >= 0);
  return (
    <div className="card stack" style={{ maxWidth: 640 }}>
      {test.lastScore != null && <div className="alert info">{tr("Your last score")}: {test.lastScore}%. {tr("Pass mark")}: {test.passMark}%.</div>}
      <div className="row between"><span className="muted small">{tr("Question")} {step + 1} / {total}</span></div>
      <div className="meter" aria-hidden="true"><span style={{ width: `${((step + 1) / total) * 100}%` }} /></div>
      <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="break" style={{ fontWeight: 650, fontSize: "1.1rem", marginBottom: ".75rem", color: "var(--navy)" }}>{tr(q.text)}</legend>
        {q.options.map((o, i) => (
          <label key={i} className={`choice${answers[step] === i ? " on" : ""}`}>
            <input type="radio" name={`q${q.id}`} checked={answers[step] === i} onChange={() => setAnswers(answers.map((v, k) => (k === step ? i : v)))} />
            <span className="break">{tr(o)}</span>
          </label>))}
      </fieldset>
      <ErrorBox error={a.error} />
      <div className="row between">
        <button type="button" className="btn ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>{tr("Back")}</button>
        {last
          ? <button type="button" className="btn gold" disabled={!ready || a.busy} onClick={() => a.run(async () => { setResult(await api.post<SkillTestResult>("/api/FreelancerProfile/skill-test", { answers })); onFinished(); })}>{tr("Finish")}</button>
          : <button type="button" className="btn gold" disabled={answers[step] < 0} onClick={() => setStep(step + 1)}>{tr("Next")}</button>}
      </div>
    </div>
  );
}
