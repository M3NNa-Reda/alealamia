import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "react-toastify";

import ForgotPasswordPage from "./ForgotPasswordPage";
import ResetPasswordPage from "./ResetPasswordPage";
import { forgotPassword, resetPassword } from "../../services/authServices";
import { renderAt } from "../../test/renderWith";

vi.mock("../../services/authServices");
vi.mock("react-toastify", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

beforeEach(() => vi.resetAllMocks());

describe("ForgotPasswordPage", () => {
  const open = () => renderAt(<ForgotPasswordPage />, { path: "/forgot-password", route: "/forgot-password" });

  it("rejects an invalid e-mail without calling the API", async () => {
    open();
    await userEvent.type(screen.getByLabelText("Email Address"), "not-an-email");
    await userEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    // The browser's own e-mail validation stops the submit before our code runs.
    expect(forgotPassword).not.toHaveBeenCalled();
  });

  it("sends the e-mail and shows a neutral confirmation", async () => {
    forgotPassword.mockResolvedValue({ succeeded: true });
    open();

    await userEvent.type(screen.getByLabelText("Email Address"), " user@example.com ");
    await userEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(forgotPassword).toHaveBeenCalledWith("user@example.com");
    expect(await screen.findByText(/If an account exists/)).toBeInTheDocument();
  });
});

describe("ResetPasswordPage", () => {
  const open = (query = "?email=a%40b.com&token=tok") =>
    renderAt(<ResetPasswordPage />, { path: `/reset-password${query}`, route: "/reset-password" });

  it("asks for a new link when the URL is incomplete", () => {
    open("");
    expect(screen.getByText(/incomplete/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Request a new link" })).toHaveAttribute("href", "/forgot-password");
  });

  it.each([
    ["short", "Ab1"],
    ["no uppercase", "abcdefg1"],
    ["no lowercase", "ABCDEFG1"],
    ["no digit", "Abcdefgh"],
  ])("rejects a password with %s", async (_label, password) => {
    open();
    await userEvent.type(screen.getByLabelText("New password"), password);
    await userEvent.type(screen.getByLabelText("Confirm password"), password);
    await userEvent.click(screen.getByRole("button", { name: "Update password" }));

    expect(resetPassword).not.toHaveBeenCalled();
  });

  it("rejects mismatching passwords", async () => {
    open();
    await userEvent.type(screen.getByLabelText("New password"), "Abcdefg1");
    await userEvent.type(screen.getByLabelText("Confirm password"), "Abcdefg2");
    await userEvent.click(screen.getByRole("button", { name: "Update password" }));

    expect(resetPassword).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith("Passwords do not match.");
  });

  it("sends e-mail, token and new password, then goes to sign in", async () => {
    resetPassword.mockResolvedValue({ succeeded: true });
    open();

    await userEvent.type(screen.getByLabelText("New password"), "Abcdefg1");
    await userEvent.type(screen.getByLabelText("Confirm password"), "Abcdefg1");
    await userEvent.click(screen.getByRole("button", { name: "Update password" }));

    await waitFor(() =>
      expect(resetPassword).toHaveBeenCalledWith({ email: "a@b.com", token: "tok", newPassword: "Abcdefg1" })
    );
    expect(await screen.findByTestId("where")).toHaveTextContent("/login");
  });

  it("shows the server message for an expired link", async () => {
    resetPassword.mockRejectedValue({ response: { data: { errors: ["Invalid token"] } } });
    open();

    await userEvent.type(screen.getByLabelText("New password"), "Abcdefg1");
    await userEvent.type(screen.getByLabelText("Confirm password"), "Abcdefg1");
    await userEvent.click(screen.getByRole("button", { name: "Update password" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Invalid token"));
  });
});
