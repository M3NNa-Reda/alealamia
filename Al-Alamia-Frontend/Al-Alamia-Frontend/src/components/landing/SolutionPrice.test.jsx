import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import SolutionPrice from "./SolutionPrice";

describe("SolutionPrice", () => {
  it("renders nothing for a solution with no prices", () => {
    const { container } = render(<SolutionPrice solution={{ price: 0, customizationPrice: null, monthlyFee: 0 }} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the price, the extra for changes, the total and the monthly fee", () => {
    render(<SolutionPrice solution={{ price: 5000, customizationPrice: 2000, monthlyFee: 300 }} />);

    expect(screen.getByText("5,000 EGP")).toBeInTheDocument();
    expect(screen.getByText("+ 2,000 EGP")).toBeInTheDocument();
    expect(screen.getByText("7,000 EGP")).toBeInTheDocument();
    expect(screen.getByText("300 EGP / month")).toBeInTheDocument();
    expect(screen.getByText("Hosting and domain")).toBeInTheDocument();
  });

  it("omits the monthly block when there is no fee", () => {
    render(<SolutionPrice solution={{ price: 1000, customizationPrice: null, monthlyFee: 0 }} />);
    expect(screen.queryByText(/Monthly maintenance/)).toBeNull();
    expect(screen.queryByText("With changes")).toBeNull();
  });
});
