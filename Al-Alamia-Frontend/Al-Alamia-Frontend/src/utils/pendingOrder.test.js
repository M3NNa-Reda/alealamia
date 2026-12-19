import { describe, expect, it } from "vitest";

import { clearOrder, orderPath, readOrder, rememberOrder } from "./pendingOrder";

describe("pendingOrder", () => {
  it("remembers and reads a valid solution", () => {
    rememberOrder("online-store", true);
    expect(readOrder()).toEqual({ slug: "online-store", customize: true });
  });

  it("ignores slugs that are not lower-case words with dashes", () => {
    for (const bad of ["", "Store", "a b", "../x", "x/y", "a".repeat(61) + "!", "--x"]) {
      rememberOrder(bad);
      expect(readOrder()).toBeNull();
    }
  });

  it("rejects tampered storage", () => {
    sessionStorage.setItem("pendingOrder", JSON.stringify({ slug: "<script>" }));
    expect(readOrder()).toBeNull();
    sessionStorage.setItem("pendingOrder", "not json");
    expect(readOrder()).toBeNull();
  });

  it("clears the order", () => {
    rememberOrder("cafe-menu");
    clearOrder();
    expect(readOrder()).toBeNull();
  });

  it("builds the create-project path", () => {
    expect(orderPath({ slug: "cafe-menu", customize: false })).toBe(
      "/client/projects/create?solution=cafe-menu"
    );
    expect(orderPath({ slug: "cafe-menu", customize: true })).toBe(
      "/client/projects/create?solution=cafe-menu&customize=1"
    );
  });
});
