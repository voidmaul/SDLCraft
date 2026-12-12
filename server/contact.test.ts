import { describe, it, expect, vi } from "vitest";
import {
  buildContactEmail,
  escapeHtml,
  sendContactEmail,
  validateContactPayload,
} from "./contact";

const validPayload = {
  name: "Budi Santoso",
  email: "budi@example.com",
  category: "feedback",
  message: "Materi fase testing sangat membantu.",
};

describe("validateContactPayload", () => {
  it("menerima payload valid tanpa lampiran", () => {
    const result = validateContactPayload(validPayload);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.name).toBe("Budi Santoso");
      expect(result.data.category).toBe("feedback");
      expect(result.data.attachment).toBeUndefined();
    }
  });

  it("menerima lampiran base64 dalam batas ukuran", () => {
    const result = validateContactPayload({
      ...validPayload,
      category: "bug",
      attachment: {
        name: "screenshot.png",
        type: "image/png",
        contentBase64: "aGVsbG8=",
      },
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.category).toBe("bug");
      expect(result.data.attachment?.name).toBe("screenshot.png");
    }
  });

  it("menolak nama, email, dan pesan yang tidak valid", () => {
    expect(validateContactPayload({ ...validPayload, name: "A" }).ok).toBe(false);
    expect(validateContactPayload({ ...validPayload, email: "bukan-email" }).ok).toBe(
      false,
    );
    expect(validateContactPayload({ ...validPayload, message: "hi" }).ok).toBe(false);
    expect(validateContactPayload(null).ok).toBe(false);
  });

  it("menolak lampiran yang melebihi 3 MB", () => {
    const oversized = "A".repeat(5 * 1024 * 1024);
    const result = validateContactPayload({
      ...validPayload,
      attachment: {
        name: "besar.pdf",
        type: "application/pdf",
        contentBase64: oversized,
      },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("3 MB");
  });
});

describe("buildContactEmail", () => {
  it("meng-escape isi pesan agar aman dari HTML injection", () => {
    const { subject, html } = buildContactEmail({
      name: "<script>alert(1)</script>",
      email: "x@example.com",
      category: "bug",
      message: "Temuan <b>penting</b> & mendesak",
    });
    expect(subject).toContain("Laporan Bug");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&amp;");
  });

  it("escapeHtml menangani semua karakter khusus", () => {
    expect(escapeHtml(`<>&"'`)).toBe("&lt;&gt;&amp;&quot;&#39;");
  });
});

describe("sendContactEmail", () => {
  it("mengirim request ke Resend dengan header dan lampiran yang benar", async () => {
    const fetchImpl = vi.fn(
      async (
        _url: string,
        _init?: {
          method?: string;
          headers?: Record<string, string>;
          body?: string;
        },
      ) => {
        void _url;
        void _init;
        return {
          ok: true,
          status: 200,
          text: async () => "",
        };
      },
    );

    const result = await sendContactEmail(
      {
        name: "Siti",
        email: "siti@example.com",
        category: "bug",
        message: "Tombol tidak berfungsi.",
        attachment: {
          name: "log.txt",
          type: "text/plain",
          contentBase64: "aGVsbG8=",
        },
      },
      { apiKey: "re_test", fetchImpl },
    );

    expect(result.ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init?.headers?.Authorization).toBe("Bearer re_test");
    const body = JSON.parse(init?.body ?? "{}");
    expect(body.to).toEqual(["m.irfanmaulana99177@gmail.com"]);
    expect(body.reply_to).toBe("siti@example.com");
    expect(body.attachments[0].filename).toBe("log.txt");
  });

  it("gagal dengan aman tanpa API key", async () => {
    const result = await sendContactEmail(
      { ...validPayload, category: "feedback" },
      { apiKey: "" },
    );
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it("mengembalikan error saat Resend menolak atau jaringan gagal", async () => {
    const rejected = await sendContactEmail(
      { ...validPayload, category: "feedback" },
      {
        apiKey: "re_test",
        fetchImpl: async () => ({ ok: false, status: 422, text: async () => "" }),
      },
    );
    expect(rejected.ok).toBe(false);

    const failed = await sendContactEmail(
      { ...validPayload, category: "feedback" },
      {
        apiKey: "re_test",
        fetchImpl: async () => {
          throw new Error("network");
        },
      },
    );
    expect(failed.ok).toBe(false);
  });
});
