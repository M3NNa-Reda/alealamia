import { screen, waitFor } from "@testing-library/react";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import AdminTaskManagePanel from "./AdminTaskManagePanel";
import {
  cancelAdminTask,
  getAdminTaskStatusHistory,
  updateAdminTask,
} from "../../services/adminTaskServices";

vi.mock("../../services/adminTaskServices");
vi.mock("react-toastify", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const task = {
  id: 7,
  title: "Logo",
  description: "Design a logo",
  rewardAmount: 500,
  publishedDeadline: "2030-05-01T10:00:00Z",
  status: 1,
};

beforeEach(() => vi.resetAllMocks());

describe("AdminTaskManagePanel", () => {
  it("saves edited details and tells the page to reload", async () => {
    updateAdminTask.mockResolvedValue({});
    const onChanged = vi.fn();
    render(<AdminTaskManagePanel task={task} onChanged={onChanged} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit details" }));
    const title = screen.getByLabelText("Title");
    await userEvent.clear(title);
    await userEvent.type(title, "New logo");
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(updateAdminTask).toHaveBeenCalled());
    const [id, body] = updateAdminTask.mock.calls[0];
    expect(id).toBe(7);
    expect(body).toMatchObject({ title: "New logo", description: "Design a logo", rewardAmount: 500 });
    expect(body.publishedDeadline).toMatch(/^\d{4}-\d\d-\d\dT/);
    expect(onChanged).toHaveBeenCalled();
  });

  it("does not send an invalid reward", async () => {
    render(<AdminTaskManagePanel task={task} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit details" }));
    const reward = screen.getByLabelText("Reward (EGP)");
    await userEvent.clear(reward);
    await userEvent.type(reward, "0");
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(updateAdminTask).not.toHaveBeenCalled();
  });

  it("asks for confirmation before cancelling, then sends the reason", async () => {
    cancelAdminTask.mockResolvedValue({});
    render(<AdminTaskManagePanel task={task} onChanged={() => {}} />);

    await userEvent.click(screen.getByRole("button", { name: "Cancel task" }));
    expect(cancelAdminTask).not.toHaveBeenCalled();

    await userEvent.type(screen.getByPlaceholderText("Reason (optional)"), "Client left");
    await userEvent.click(screen.getByRole("button", { name: "Confirm cancel" }));

    await waitFor(() => expect(cancelAdminTask).toHaveBeenCalledWith(7, "Client left"));
  });

  it("blocks editing and cancelling a closed task, and cancelling a submitted one", () => {
    const { rerender } = render(<AdminTaskManagePanel task={{ ...task, status: 5 }} />);
    expect(screen.getByRole("button", { name: "Edit details" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel task" })).toBeDisabled();

    rerender(<AdminTaskManagePanel task={{ ...task, status: 3 }} />);
    expect(screen.getByRole("button", { name: "Cancel task" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Edit details" })).toBeEnabled();
  });

  it("shows the status history", async () => {
    getAdminTaskStatusHistory.mockResolvedValue([
      { id: 1, oldStatus: null, newStatus: 0, changedAt: "2030-01-01T10:00:00Z", notes: "created" },
      { id: 2, oldStatus: 0, newStatus: 1, changedAt: "2030-01-02T10:00:00Z", notes: null },
    ]);
    render(<AdminTaskManagePanel task={task} />);

    await userEvent.click(screen.getByRole("button", { name: "Status history" }));

    expect(await screen.findByText("Created → Draft")).toBeInTheDocument();
    expect(screen.getByText("Draft → Published")).toBeInTheDocument();
  });
});
