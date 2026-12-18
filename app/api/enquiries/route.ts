import { NextResponse, type NextRequest } from "next/server";
import { recordEnquiry } from "@/features/enquiries/intake";
import { enquirySchema, fieldErrors } from "@/features/enquiries/schema";

const MAX_BODY_BYTES = 16_000;

type ErrorCode = "validation" | "rate_limited" | "forbidden" | "unavailable" | "unexpected";
const fail = (error: ErrorCode, status: number, fields?: Record<string, string>) =>
  NextResponse.json({ error, ...(fields ? { fields } : {}) }, { status, headers: { "Cache-Control": "no-store" } });

/**
 * Public enquiry intake (AGENTS.md §5). Same-origin only, bounded body,
 * shared schema validation, idempotent persistence before success.
 * TODO(before launch): distributed rate limiting — provider not yet chosen.
 */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.nextUrl.host) return fail("forbidden", 403);

  if (!request.headers.get("content-type")?.includes("application/json")) return fail("validation", 415);
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return fail("validation", 413);

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return fail("validation", 413);
    body = JSON.parse(text);
  } catch {
    return fail("validation", 400);
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) return fail("validation", 422, fieldErrors(parsed.error));

  const result = await recordEnquiry(parsed.data, { source: "website" });
  if (!result.ok) return fail(result.error, result.error === "unavailable" ? 503 : 500);

  return NextResponse.json(
    { reference: result.reference },
    { status: result.duplicate ? 200 : 201, headers: { "Cache-Control": "no-store" } },
  );
}
