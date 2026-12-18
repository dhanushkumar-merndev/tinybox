import { describe, expect, it } from "vitest";
import { whatsappHref } from "@/lib/whatsapp";

const decode = (href: string) => decodeURIComponent(new URL(href).searchParams.get("text") ?? "");

describe("whatsappHref", () => {
  it("targets the confirmed business number", () => {
    expect(whatsappHref()).toMatch(/^https:\/\/wa\.me\/917353779197\?text=/);
  });

  it("includes product context", () => {
    const text = decode(whatsappHref({ productName: "Photo magazine", quantity: 3, occasion: "Birthday", neededBy: "2026-12-24" }));
    expect(text).toContain("Photo magazine");
    expect(text).toContain("Quantity: 3");
    expect(text).toContain("Occasion: Birthday");
    expect(text).toContain("24 December 2026");
  });

  it("drops invalid quantity and malformed dates", () => {
    const text = decode(whatsappHref({ productName: "Postcards", quantity: -2, neededBy: "24/12/2026" }));
    expect(text).not.toContain("Quantity");
    expect(text).not.toContain("Needed by");
  });

  it("encodes special characters safely", () => {
    const href = whatsappHref({ productName: "A & B #1?" });
    expect(href.split("?text=")[1]).not.toMatch(/[ #&?]/);
    expect(decode(href)).toContain("A & B #1?");
  });

  it("omits the product URL while no public domain is configured", () => {
    expect(decode(whatsappHref({ productName: "Polaroids", productPath: "/shop/polaroids" }))).not.toContain("/shop/");
  });
});

describe("public links in WhatsApp", () => {
  it("excludes development URLs and includes the production origin", async () => {
    const { vi } = await import("vitest");
    try {
      for (const [value, expected] of [
        ["http://localhost:3000", false], ["https://127.0.0.1", false], ["malformed", false], ["https://studio.example", true],
      ] as const) {
        vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
        vi.resetModules();
        const { whatsappHref: link } = await import("@/lib/whatsapp");
        expect(decode(link({productPath: "/shop/postcards"})).includes("/shop/postcards")).toBe(expected);
      }
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
