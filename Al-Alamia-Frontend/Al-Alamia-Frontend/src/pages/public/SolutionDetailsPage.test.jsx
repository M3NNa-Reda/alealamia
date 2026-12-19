import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import SolutionDetailsPage from "./SolutionDetailsPage";
import { getSolutionBySlug } from "../../services/solutionServices";
import { readOrder } from "../../utils/pendingOrder";
import { asRole, guest, renderAt } from "../../test/renderWith";

vi.mock("../../services/solutionServices");
vi.mock("../../components/landing/Navbar", () => ({ default: () => <nav /> }));
vi.mock("../../components/landing/Footer", () => ({ default: () => <footer /> }));

const solution = {
  id: 1,
  slug: "online-store",
  name: "Online Store",
  tagline: "Sell online",
  description: "A full shop.",
  features: ["Cart", "Payments"],
  category: "store",
  price: 5000,
  customizationPrice: 2000,
  monthlyFee: 300,
  demoUrl: "https://demo.example.com",
};

const open = (auth = guest) =>
  renderAt(<SolutionDetailsPage />, { path: "/solutions/online-store", route: "/solutions/:slug", auth });

beforeEach(() => vi.resetAllMocks());

describe("SolutionDetailsPage", () => {
  it("shows the solution, its features and price", async () => {
    getSolutionBySlug.mockResolvedValue(solution);
    open();

    expect(await screen.findByRole("heading", { name: "Online Store" })).toBeInTheDocument();
    expect(screen.getByText("Cart")).toBeInTheDocument();
    expect(screen.getByText("5,000 EGP")).toBeInTheDocument();
    expect(getSolutionBySlug).toHaveBeenCalledWith("online-store");
  });

  it("keeps a visitor's choice and sends them to register as a client", async () => {
    getSolutionBySlug.mockResolvedValue(solution);
    open();

    await userEvent.click(await screen.findByRole("button", { name: /order it as it is/i }));

    expect(readOrder()).toEqual({ slug: "online-store", customize: false });
    expect(await screen.findByTestId("where")).toHaveTextContent("/register?role=Client");
  });

  it("remembers that the visitor wants changes", async () => {
    getSolutionBySlug.mockResolvedValue(solution);
    open();

    await userEvent.click(await screen.findByRole("button", { name: /want changes/i }));

    expect(readOrder()).toEqual({ slug: "online-store", customize: true });
  });

  it("sends a signed-in client straight to the order form", async () => {
    getSolutionBySlug.mockResolvedValue(solution);
    open(asRole("Client"));

    await userEvent.click(await screen.findByRole("button", { name: /order it as it is/i }));

    expect(await screen.findByTestId("where")).toHaveTextContent(
      "/client/projects/create?solution=online-store"
    );
    expect(readOrder()).toBeNull();
  });

  it("does not offer ordering to freelancers or admins", async () => {
    getSolutionBySlug.mockResolvedValue(solution);
    open(asRole("Freelancer"));

    await screen.findByRole("heading", { name: "Online Store" });
    expect(screen.queryByRole("button", { name: /order it as it is/i })).toBeNull();
  });

  it("shows only https demo links", async () => {
    getSolutionBySlug.mockResolvedValue({ ...solution, demoUrl: "javascript:alert(1)" });
    open();

    await screen.findByRole("heading", { name: "Online Store" });
    expect(screen.queryByText(/live demo/i)).toBeNull();
  });

  it("shows not found for an unknown slug", async () => {
    getSolutionBySlug.mockRejectedValue({ response: { status: 404 } });
    open();

    expect(await screen.findByText("Solution not found")).toBeInTheDocument();
  });

  it("shows an error for other failures", async () => {
    getSolutionBySlug.mockRejectedValue({ response: { status: 500 } });
    open();

    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
  });
});
