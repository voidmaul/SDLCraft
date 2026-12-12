/* eslint-env node */
import {
  sendContactEmail,
  validateContactPayload,
} from "../server/contact";

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * Vercel Function (Web API) untuk formulir kontak.
 * API key Resend dibaca dari environment variable server-side.
 */
export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Format permintaan tidak valid." }, 400);
  }

  const validation = validateContactPayload(body);
  if (!validation.ok) {
    return json({ ok: false, error: validation.error }, 400);
  }

  const result = await sendContactEmail(validation.data, {
    apiKey: process.env.RESEND_API_KEY ?? "",
    from: process.env.RESEND_FROM_EMAIL,
    to: process.env.CONTACT_TO_EMAIL,
  });

  return json(result, result.ok ? 200 : 502);
}
