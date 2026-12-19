import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import SolutionsPage from "./SolutionsPage";
import { getSolutions } from "../../services/solutionServices";
import { renderAt } from "../../test/renderWith";

vi.mock("../../services/solutionServices");
vi.mock("../../components/landing/Navbar", () => ({ default: () => <nav /> }));
vi.mock("../../components/landing/Footer", () => ({ default: () => <footer /> }));

const items = [
  { id: 1, slug: "online-store", name: "Online Store", tagline: "Sell online", category: "store", price: 5000, monthlyFee: 0 },
  { id: 2, slug: "cafe-menu", name: "Cafe Menu", tagline: "Digital menu", category: "restaurant", price: 0, monthlyFee: 0 },
  { id: 3, slug: "pharmacy-shop", name: "Pharmacy Shop", tagline: "Sell medicine", category: "store", price: 6000, monthlyFee: 250 },
];

const open = () => renderAt(<SolutionsPage />, { path: "/solutions", route: "/solutions" });

beforeEach(() => vi.resetAllMocks());

describe("SolutionsPage", () => {
  it("lists every active solution", async () => {
    getSolutions.mockResolvedValue(items);
    open();

    expect(await screen.findByText("Online Store")).toBeInTheDocument();
    expect(screen.getByText("Cafe Menu")).toBeInTheDocument();
    expect(screen.getByText("Pharmacy Shop")).toBeInTheDocument();
  });

  it("filters by category and toggles the filter off", async () => {
    getSolutions.mockResolvedValue(items);
    open();
    await screen.findByText("Online Store");

    await userEvent.click(screen.getByRole("button", { name: /Restaurants and caf/ }));
    expect(screen.queryByText("Online Store")).toBeNull();
    expect(screen.getByText("Cafe Menu")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Restaurants and caf/ }));
    expect(screen.getByText("Online Store")).toBeInTheDocument();
  });

  it("shows an empty state", async () => {
    getSolutions.mockResolvedValue([]);
    open();
    expect(await screen.findByText("Nothing here yet")).toBeInTheDocument();
  });

  it("shows an error when the catalogue cannot be loaded", async () => {
    getSolutions.mockRejectedValue(new Error("down"));
    open();
    expect(await screen.findByRole("alert")).toHaveTextContent(/could not load/i);
  });
});
