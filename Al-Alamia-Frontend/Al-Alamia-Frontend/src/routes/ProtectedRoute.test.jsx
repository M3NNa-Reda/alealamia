import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import ProtectedRoute from "./ProtectedRoute";
import { asRole, guest, renderAt } from "../test/renderWith";

const page = (roles) => (
  <ProtectedRoute allowedRoles={roles}>
    <div>secret page</div>
  </ProtectedRoute>
);

describe("ProtectedRoute", () => {
  it("sends visitors to /login", () => {
    renderAt(page(["Admin"]), { path: "/admin", route: "/admin", auth: guest });
    expect(screen.getByTestId("where")).toHaveTextContent("/login");
  });

  it("sends the wrong role to the home page", () => {
    renderAt(page(["Admin"]), { path: "/admin", route: "/admin", auth: asRole("Client") });
    expect(screen.getByTestId("where")).toHaveTextContent("/");
    expect(screen.queryByText("secret page")).toBeNull();
  });

  it("lets the right role in", () => {
    renderAt(page(["Admin"]), { path: "/admin", route: "/admin", auth: asRole("Admin") });
    expect(screen.getByText("secret page")).toBeInTheDocument();
  });
});
