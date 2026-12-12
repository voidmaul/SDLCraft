import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Paperclip,
  Send,
  X,
} from "lucide-react";

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

type ContactStatus = "idle" | "sending" | "success" | "error";
type ContactCategory = "feedback" | "bug";

const MAX_FILE_BYTES = 3 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error("Gagal membaca file."));
    reader.readAsDataURL(file);
  });
}

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<ContactCategory>("feedback");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<ContactStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<ContactStatus>(status);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  // Setelah pop-up ditutup, kembalikan ke formulir kosong agar pengguna bisa
  // mengirim masukan lagi tanpa terjebak di layar konfirmasi.
  useEffect(() => {
    if (open) return;
    setStatus("idle");
    setError(null);
    setFile(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const timer = setTimeout(() => nameInputRef.current?.focus(), 50);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && statusRef.current !== "sending") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    setError(null);
    if (selected && selected.size > MAX_FILE_BYTES) {
      setError("Ukuran file maksimal 3 MB.");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    setError(null);

    if (file && file.size > MAX_FILE_BYTES) {
      setStatus("error");
      setError("Ukuran file maksimal 3 MB.");
      return;
    }

    setStatus("sending");
    try {
      const attachment = file
        ? {
            name: file.name,
            type: file.type,
            contentBase64: await readFileAsBase64(file),
          }
        : undefined;

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, category, message, attachment }),
      });

      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "Pesan gagal dikirim.");
      }

      setStatus("success");
      setName("");
      setEmail("");
      setCategory("feedback");
      setMessage("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "Pesan gagal dikirim. Coba lagi.",
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-slate-900/60"
        onClick={() => status !== "sending" && onClose()}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-2xl border-2 border-slate-900 bg-white p-4 shadow-neo sm:max-w-lg sm:rounded-2xl sm:p-5"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p
              id="contact-modal-title"
              className="text-base font-black text-slate-900"
            >
              Kirim Masukan / Laporan Bug
            </p>
            <p className="mt-0.5 text-xs font-semibold text-slate-600">
              Pesan dan lampiran akan diteruskan langsung ke pengelola
              SDLCraft.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={status === "sending"}
            className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 bg-white text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            aria-label="Tutup formulir kontak"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {status === "success" ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border-2 border-emerald-900 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <p className="mb-1 flex items-center gap-2 font-black">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Pesan berhasil dikirim!
            </p>
            <p className="text-xs leading-relaxed">
              Terima kasih sudah membantu SDLCraft jadi lebih baik. Pesanmu
              sudah diteruskan.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 min-h-[44px] rounded-xl border-2 border-slate-900 bg-brand-yellow px-4 py-2 text-sm font-black text-brand-dark transition-all hover:shadow-neo-sm"
            >
              Tutup
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-700"
                >
                  Nama
                </label>
                <input
                  ref={nameInputRef}
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Nama kamu"
                  className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-500 focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-700"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={120}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-500 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-700">
                Jenis Pesan
              </span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Jenis pesan">
                {(
                  [
                    { value: "feedback", label: "Masukan" },
                    { value: "bug", label: "Temuan / Bug" },
                  ] as const
                ).map((option) => {
                  const selected = category === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setCategory(option.value)}
                      className={`min-h-[44px] rounded-lg border-2 px-3 py-2 text-xs font-bold transition-all ${
                        selected
                          ? "border-slate-900 bg-brand-yellow text-brand-dark shadow-neo-sm"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-900"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-700"
              >
                Pesan / Temuan
              </label>
              <textarea
                id="contact-message"
                required
                minLength={5}
                maxLength={5000}
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Ceritakan masukan, bug, atau temuanmu…"
                className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-500 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-file"
                className="mb-1 block text-xs font-black uppercase tracking-wider text-slate-700"
              >
                Lampiran (opsional)
              </label>
              <input
                ref={fileInputRef}
                id="contact-file"
                type="file"
                onChange={handleFileChange}
                className="block w-full cursor-pointer rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:border-slate-900"
              />
              <p className="mt-1 text-[11px] text-slate-600">
                Maksimal 3 MB. Screenshot, log, atau dokumen pendukung.
              </p>
              {file && (
                <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-xs">
                  <span className="flex min-w-0 items-center gap-1.5 font-bold text-slate-700">
                    <Paperclip className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
                    <span className="truncate">{file.name}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="text-slate-600">{formatFileSize(file.size)}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="font-black text-rose-700 hover:text-rose-900"
                      aria-label="Hapus lampiran"
                    >
                      Hapus
                    </button>
                  </span>
                </div>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border-2 border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={status === "sending"}
                className="min-h-[44px] rounded-xl border-2 border-slate-900 bg-white px-4 py-2 text-sm font-black text-slate-800 transition-all hover:shadow-neo-sm disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={status === "sending"}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-slate-900 bg-brand-yellow px-4 py-2 text-sm font-black text-brand-dark transition-all hover:shadow-neo-sm disabled:cursor-not-allowed disabled:opacity-70"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Mengirim…
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Kirim Pesan
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
