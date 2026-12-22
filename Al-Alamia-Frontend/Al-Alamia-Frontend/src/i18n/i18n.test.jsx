import { describe, expect, it, beforeEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { lookupArabic, fill } from "./translate.js";
import { LangProvider, LangSwitch, localized, tr, useLang } from "./index.jsx";

describe("lookupArabic", () => {
  it("translates a known string and keeps surrounding whitespace", () => {
    expect(lookupArabic("Sign in")).toBe("تسجيل الدخول");
    expect(lookupArabic("  Sign in ")).toBe("  تسجيل الدخول ");
  });

  it("matches ignoring case and repeated spaces", () => {
    expect(lookupArabic("sign   IN")).toBe("تسجيل الدخول");
  });

  it("returns null for text with no translation", () => {
    expect(lookupArabic("zzz not a real label")).toBeNull();
    expect(lookupArabic("")).toBeNull();
    expect(lookupArabic(undefined)).toBeNull();
  });

  it("handles numbered patterns", () => {
    expect(lookupArabic("Page 2 of 5")).toBe("صفحة 2 من 5");
    expect(lookupArabic("Task #12")).toBe("المهمة #12");
  });
});

describe("fill", () => {
  it("replaces {name} values", () => {
    expect(fill("Hello {name}", { name: "Sara" })).toBe("Hello Sara");
  });
});

function Probe() {
  const { lang } = useLang();
  return (
    <div>
      <p>Sign in</p>
      <input placeholder="Sign in" aria-label="Sign in" />
      <span data-no-translate>Sign in</span>
      <output>{lang}</output>
      <LangSwitch />
    </div>
  );
}

describe("LangProvider", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
  });

  it("starts in English, switches to Arabic RTL and back", async () => {
    render(<LangProvider><Probe /></LangProvider>);
    expect(screen.getByText("Sign in", { selector: "p" })).toBeTruthy();
    expect(document.documentElement.dir).toBe("ltr");

    await act(async () => { screen.getByRole("button", { name: /العربية/ }).click(); });
    expect(document.documentElement.lang).toBe("ar");
    expect(document.documentElement.dir).toBe("rtl");
    expect(screen.getAllByText("تسجيل الدخول").length).toBeGreaterThan(0);
    expect(screen.getByPlaceholderText("تسجيل الدخول")).toBeTruthy();
    expect(screen.getByText("Sign in", { selector: "span" })).toBeTruthy(); // opted out
    expect(localStorage.getItem("alalamia.lang")).toBe("ar");

    await act(async () => { screen.getByRole("button", { name: /English/ }).click(); });
    expect(document.documentElement.dir).toBe("ltr");
    expect(screen.getByText("Sign in", { selector: "p" })).toBeTruthy();
    expect(screen.getByPlaceholderText("Sign in")).toBeTruthy();
  });

  it("tr() and localized() follow the current language", async () => {
    render(<LangProvider><Probe /></LangProvider>);
    expect(tr("Sign in")).toBe("Sign in");
    expect(localized({ name: "Shop", nameAr: "متجر" }, "name")).toBe("Shop");
    await act(async () => { screen.getByRole("button", { name: /العربية/ }).click(); });
    expect(tr("Sign in")).toBe("تسجيل الدخول");
    expect(localized({ name: "Shop", nameAr: "متجر" }, "name")).toBe("متجر");
    expect(localized({ name: "Shop" }, "name")).toBe("Shop");
  });
});
