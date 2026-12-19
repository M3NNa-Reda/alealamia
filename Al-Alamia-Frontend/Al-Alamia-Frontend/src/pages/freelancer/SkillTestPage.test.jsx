import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import SkillTestPage from "./SkillTestPage";
import { getSkillTest, submitSkillTest } from "../../services/freelancerProfileServices";
import { asRole, renderAt } from "../../test/renderWith";

vi.mock("../../services/freelancerProfileServices");
vi.mock("../../layouts/FreelancerLayout", () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock("react-toastify", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const questions = [
  { id: 1, text: "First question?", options: ["A1", "B1", "C1"] },
  { id: 2, text: "Second question?", options: ["A2", "B2"] },
];

const open = () =>
  renderAt(<SkillTestPage />, { path: "/freelancer/skill-test", route: "/freelancer/skill-test", auth: asRole("Freelancer") });

beforeEach(() => vi.resetAllMocks());

describe("SkillTestPage", () => {
  it("walks through the questions and submits the chosen answers", async () => {
    getSkillTest.mockResolvedValue({ questions, passMark: 60 });
    submitSkillTest.mockResolvedValue({ score: 100, correct: 2, total: 2, passed: true });
    open();

    expect(await screen.findByText("First question?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

    await userEvent.click(screen.getByLabelText("B1"));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByText("Second question?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Finish" })).toBeDisabled();

    await userEvent.click(screen.getByLabelText("A2"));
    await userEvent.click(screen.getByRole("button", { name: "Finish" }));

    expect(submitSkillTest).toHaveBeenCalledWith([1, 0]);
    expect(await screen.findByText("Well done")).toBeInTheDocument();
    expect(screen.getByText(/2 \/ 2 correct/)).toBeInTheDocument();
  });

  it("lets the freelancer go back and keeps the earlier answer", async () => {
    getSkillTest.mockResolvedValue({ questions, passMark: 60 });
    open();

    await userEvent.click(await screen.findByLabelText("C1"));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByLabelText("C1")).toBeChecked();
  });

  it("shows the retry time instead of the test while locked", async () => {
    getSkillTest.mockResolvedValue({
      questions,
      passMark: 60,
      lastScore: 40,
      nextAttemptAt: "2030-01-01T10:00:00Z",
    });
    open();

    expect(await screen.findByText(/Your last score: 40%/)).toBeInTheDocument();
    expect(screen.queryByText("First question?")).toBeNull();
  });

  it("says so when the test cannot be loaded", async () => {
    getSkillTest.mockRejectedValue({ response: { data: { detail: "Complete your profile first." } } });
    open();

    expect(await screen.findByRole("alert")).toHaveTextContent("Complete your profile first.");
  });

  it("stays on the question when submitting fails", async () => {
    getSkillTest.mockResolvedValue({ questions: [questions[0]], passMark: 60 });
    submitSkillTest.mockRejectedValue({ response: { data: { detail: "Try later" } } });
    open();

    await userEvent.click(await screen.findByLabelText("A1"));
    await userEvent.click(screen.getByRole("button", { name: "Finish" }));

    await waitFor(() => expect(submitSkillTest).toHaveBeenCalled());
    expect(screen.getByText("First question?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Finish" })).toBeEnabled();
  });
});
