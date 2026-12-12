/**
 * Logika pengiriman email kontak SDLCraft melalui Resend.
 *
 * File ini hanya dijalankan di server (Vercel Function / middleware dev Vite).
 * API key TIDAK boleh pernah diimpor oleh kode klien.
 */

export const CONTACT_RECIPIENT = "m.irfanmaulana99177@gmail.com";
export const DEFAULT_CONTACT_FROM = "SDLCraft <onboarding@resend.dev>";
export const MAX_FILE_BYTES = 3 * 1024 * 1024;
export const MAX_MESSAGE_LENGTH = 5000;

export type ContactCategory = "feedback" | "bug";

export interface ContactAttachment {
  name: string;
  type: string;
  /** Isi file dalam base64 (tanpa prefix data URL). */
  contentBase64: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  category: ContactCategory;
  message: string;
  attachment?: ContactAttachment;
}

export type ValidationResult =
  | { ok: true; data: ContactPayload }
  | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function estimateBase64Bytes(base64: string): number {
  const clean = base64.replace(/\s/g, "");
  if (!clean) return 0;
  const padding = clean.endsWith("==") ? 2 : clean.endsWith("=") ? 1 : 0;
  return Math.floor((clean.length * 3) / 4) - padding;
}

export function validateContactPayload(input: unknown): ValidationResult {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "Data formulir tidak valid." };
  }

  const raw = input as Record<string, unknown>;

  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: "Nama harus terdiri dari 2-80 karakter." };
  }

  const email = typeof raw.email === "string" ? raw.email.trim() : "";
  if (email.length === 0 || email.length > 120 || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Alamat email tidak valid." };
  }

  const category: ContactCategory =
    raw.category === "bug" ? "bug" : "feedback";

  const message = typeof raw.message === "string" ? raw.message.trim() : "";
  if (message.length < 5 || message.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Pesan harus terdiri dari 5-${MAX_MESSAGE_LENGTH} karakter.`,
    };
  }

  let attachment: ContactAttachment | undefined;
  if (raw.attachment !== undefined && raw.attachment !== null) {
    if (typeof raw.attachment !== "object" || Array.isArray(raw.attachment)) {
      return { ok: false, error: "Format lampiran tidak valid." };
    }
    const file = raw.attachment as Record<string, unknown>;
    const fileName = typeof file.name === "string" ? file.name.trim() : "";
    const fileType = typeof file.type === "string" ? file.type : "";
    const contentBase64 =
      typeof file.contentBase64 === "string" ? file.contentBase64 : "";

    if (!fileName || fileName.length > 200 || !contentBase64) {
      return { ok: false, error: "Lampiran file tidak lengkap." };
    }
    if (estimateBase64Bytes(contentBase64) > MAX_FILE_BYTES) {
      return {
        ok: false,
        error: "Ukuran file maksimal 3 MB.",
      };
    }
    attachment = {
      name: fileName,
      type: fileType.slice(0, 120),
      contentBase64,
    };
  }

  return {
    ok: true,
    data: { name, email, category, message, attachment },
  };
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const map: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[char] ?? char;
  });
}

export function buildContactEmail(payload: ContactPayload): {
  subject: string;
  html: string;
} {
  const categoryLabel =
    payload.category === "bug" ? "Laporan Bug / Temuan" : "Masukan";
  const subject = `[SDLCraft] ${categoryLabel} dari ${payload.name}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
      <h2 style="margin: 0 0 16px;">Pesan baru dari SDLCraft</h2>
      <p><strong>Kategori:</strong> ${escapeHtml(categoryLabel)}</p>
      <p><strong>Nama:</strong> ${escapeHtml(payload.name)}</p>
      <p><strong>Email pengirim:</strong> ${escapeHtml(payload.email)}</p>
      <p><strong>Pesan:</strong></p>
      <blockquote style="margin: 0; padding: 12px 16px; border-left: 4px solid #FFC908; background: #f8fafc; white-space: pre-wrap;">${escapeHtml(
        payload.message,
      )}</blockquote>
      ${
        payload.attachment
          ? `<p style="margin-top: 16px;"><strong>Lampiran:</strong> ${escapeHtml(
              payload.attachment.name,
            )}</p>`
          : ""
      }
    </div>
  `;
  return { subject, html };
}

type FetchLike = (
  input: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
  },
) => Promise<{
  ok: boolean;
  status: number;
  text: () => Promise<string>;
}>;

export interface SendContactOptions {
  apiKey: string;
  from?: string;
  to?: string;
  fetchImpl?: FetchLike;
}

export interface SendContactResult {
  ok: boolean;
  error?: string;
}

/** Kirim payload kontak yang sudah tervalidasi ke Resend. */
export async function sendContactEmail(
  payload: ContactPayload,
  options: SendContactOptions,
): Promise<SendContactResult> {
  if (!options.apiKey) {
    return {
      ok: false,
      error: "Layanan email belum dikonfigurasi. Hubungi pengelola situs.",
    };
  }

  const fetchImpl =
    options.fetchImpl ??
    ((globalThis as unknown as { fetch?: FetchLike }).fetch as FetchLike);

  if (!fetchImpl) {
    return { ok: false, error: "Layanan email tidak tersedia di server ini." };
  }

  const { subject, html } = buildContactEmail(payload);
  const body: Record<string, unknown> = {
    from: options.from || DEFAULT_CONTACT_FROM,
    to: [options.to || CONTACT_RECIPIENT],
    reply_to: payload.email,
    subject,
    html,
  };

  if (payload.attachment) {
    body.attachments = [
      {
        filename: payload.attachment.name,
        content: payload.attachment.contentBase64,
        content_type: payload.attachment.type || "application/octet-stream",
      },
    ];
  }

  try {
    const response = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${options.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return {
        ok: false,
        error: "Gagal mengirim pesan. Silakan coba lagi nanti.",
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Tidak dapat menghubungi layanan email. Periksa koneksi Anda.",
    };
  }
}
