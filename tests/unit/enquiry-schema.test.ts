import { describe, expect, it } from "vitest";
import { enquirySchema, fieldErrors } from "@/features/enquiries/schema";

const valid = {
  name: "Asha",
  phone: "+91 98765 43210",
  email: "",
  productSlug: "photo-magazine",
  quantity: "2",
  occasion: "Birthday",
  requiredDate: "2026-12-20",
  message: "A magazine for my sister",
  consent: true,
  idempotencyKey: "3b241101-e2bb-4255-8caf-4136c566a962",
  website: "",
};

describe("enquirySchema", () => {
  it("accepts a complete enquiry and normalises empty strings", () => {
    const r = enquirySchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.quantity).toBe(2);
      expect(r.data.email).toBeUndefined();
    }
  });

  it("accepts a general enquiry without a product", () => {
    const r = enquirySchema.safeParse({ ...valid, productSlug: "", quantity: "", occasion: "", requiredDate: "" });
    expect(r.success).toBe(true);
  });

  it("requires at least one contact method", () => {
    const r = enquirySchema.safeParse({ ...valid, phone: "", email: "" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).phone).toMatch(/phone number or an email/);
  });

  it("requires consent", () => {
    expect(enquirySchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });

  it("rejects unknown products, bad quantities, bad dates and bad phones", () => {
    expect(enquirySchema.safeParse({ ...valid, productSlug: "hamper" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, quantity: "0" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, quantity: "1.5" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, requiredDate: "2026-02-30" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, phone: "12ab" }).success).toBe(false);
  });

  it("rejects a filled honeypot", () => {
    expect(enquirySchema.safeParse({ ...valid, website: "spam.example" }).success).toBe(false);
  });

  it("bounds message length", () => {
    expect(enquirySchema.safeParse({ ...valid, message: "x".repeat(4001) }).success).toBe(false);
  });
});
