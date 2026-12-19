import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Solutions from "./Solutions";
import { getSolutions } from "../services/solutionServices";
import { renderAt } from "../test/renderWith";

vi.mock("../services/solutionServices");

const make = (n) =>
  Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    slug: `s-${i + 1}`,
    name: `Solution ${i + 1}`,
    tagline: "t",
    category: "store",
    price: 0,
    monthlyFee: 0,
  }));

beforeEach(() => vi.resetAllMocks());

describe("Home solutions section", () => {
  it("shows at most six solutions and a link to all of them", async () => {
    getSolutions.mockResolvedValue(make(9));
    renderAt(<Solutions />);

    expect(await screen.findByText("Solution 1")).toBeInTheDocument();
    expect(screen.getByText("Solution 6")).toBeInTheDocument();
    expect(screen.queryByText("Solution 7")).toBeNull();
    expect(screen.getByRole("link", { name: /view all solutions/i })).toHaveAttribute("href", "/solutions");
  });

  it("renders nothing when there are no solutions", async () => {
    getSolutions.mockResolvedValue([]);
    const { container } = renderAt(<Solutions />);
    await Promise.resolve();
    expect(container.querySelector("section")).toBeNull();
  });

  it("stays hidden when the API fails", async () => {
    getSolutions.mockRejectedValue(new Error("down"));
    const { container } = renderAt(<Solutions />);
    await Promise.resolve();
    expect(container.querySelector("section")).toBeNull();
  });
});
