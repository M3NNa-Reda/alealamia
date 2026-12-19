import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { ClipboardCheck } from "lucide-react";

import FreelancerLayout from "../../layouts/FreelancerLayout";
import { getSkillTest, submitSkillTest } from "../../services/freelancerProfileServices";

const card = "max-w-2xl rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-6";

function Meter({ value }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[#303234]" aria-hidden="true">
      <span className="block h-full bg-[#D95B53] transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}

function Runner({ test }) {
  const [answers, setAnswers] = useState(() => test.questions.map(() => -1));
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const total = test.questions.length;

  if (result) {
    return (
      <div className={`${card} space-y-4`} role="status">
        <h2 className="text-xl font-semibold">{result.passed ? "Well done" : "Not quite yet"}</h2>
        <p>
          <strong>{result.score}%</strong> · {result.correct} / {result.total} correct
        </p>
        <Meter value={result.score} />
        <p className="text-sm text-[#B7B8B8]">
          {result.passed
            ? "Your result is saved and the team will see it when they review your profile."
            : "You can try again after 24 hours. Your portfolio also counts, so keep adding your best work."}
        </p>
        <Link
          to="/freelancer/portfolio"
          className="inline-flex rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Next: add your portfolio
        </Link>
      </div>
    );
  }

  if (test.nextAttemptAt) {
    return (
      <div className={`${card} space-y-3`}>
        <h2 className="text-lg font-semibold">Your last score: {test.lastScore}%</h2>
        <p className="text-sm text-[#B7B8B8]">
          You can try again on {new Date(test.nextAttemptAt).toLocaleString()}.
        </p>
        <Link
          to="/freelancer/portfolio"
          className="inline-flex rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Add your portfolio
        </Link>
      </div>
    );
  }

  const question = test.questions[step];
  const last = step === total - 1;
  const ready = answers.every((a) => a >= 0);

  const finish = async () => {
    try {
      setBusy(true);
      setResult(await submitSkillTest(answers));
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.title ||
          error.response?.data?.message ||
          "Could not submit the test. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`${card} space-y-5`}>
      {test.lastScore != null && (
        <p className="rounded-lg bg-[#303234] px-4 py-3 text-sm">
          Your last score: {test.lastScore}%. Pass mark: {test.passMark}%.
        </p>
      )}

      <p className="text-sm text-[#B7B8B8]">
        Question {step + 1} / {total}
      </p>
      <Meter value={((step + 1) / total) * 100} />

      <fieldset className="space-y-3">
        <legend className="mb-3 break-words text-lg font-semibold">{question.text}</legend>
        {question.options.map((option, i) => {
          const on = answers[step] === i;
          return (
            <label
              key={i}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition ${
                on ? "border-[#D95B53] bg-[#D95B53]/10" : "border-[#4A4D50] hover:bg-[#414447]"
              }`}
            >
              <input
                type="radio"
                name={`q${question.id}`}
                checked={on}
                onChange={() => setAnswers(answers.map((v, k) => (k === step ? i : v)))}
                className="mt-0.5 accent-[#D95B53]"
              />
              <span className="break-words">{option}</span>
            </label>
          );
        })}
      </fieldset>

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
          className="rounded-lg border border-[#4A4D50] px-5 py-3 text-sm transition hover:bg-[#414447] disabled:opacity-40"
        >
          Back
        </button>

        {last ? (
          <button
            type="button"
            disabled={!ready || busy}
            onClick={finish}
            className="rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Submitting..." : "Finish"}
          </button>
        ) : (
          <button
            type="button"
            disabled={answers[step] < 0}
            onClick={() => setStep(step + 1)}
            className="rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}

function SkillTestPage() {
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      setTest(await getSkillTest());
    } catch (e) {
      setError(
        e.response?.data?.detail ||
          e.response?.data?.title ||
          "We could not load the skills check. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <FreelancerLayout>
      <div className="space-y-6">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[#D95B53]">
            <ClipboardCheck size={17} />
            <span>Freelancer Workspace</span>
          </div>
          <h1 className="text-2xl font-bold sm:text-3xl">Basic skills check</h1>
          <p className="mt-2 text-sm text-[#B7B8B8]">
            Ten short questions. It takes about five minutes and helps us approve you faster.
          </p>
        </div>

        {loading ? (
          <p className="text-[#B7B8B8]">Loading...</p>
        ) : error ? (
          <div className={card}>
            <p role="alert" className="text-red-400">{error}</p>
          </div>
        ) : (
          <Runner test={test} />
        )}
      </div>
    </FreelancerLayout>
  );
}

export default SkillTestPage;
