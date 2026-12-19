import { describe, expect, it } from "vitest";

import { CONTACT, waLink } from "./contact";

describe("contact config", () => {
  it("builds a wa.me link from the Egyptian mobile number", () => {
    expect(waLink()).toBe(`https://wa.me/20${CONTACT.whatsapp.slice(1)}`);
  });

  it("encodes the prefilled message", () => {
    expect(waLink("Hello & welcome")).toContain("?text=Hello%20%26%20welcome");
  });

  it("has a plausible e-mail address", () => {
    expect(CONTACT.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  });
});
