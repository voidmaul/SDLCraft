import { useCallback, useRef, useState } from "react";
import { m } from "framer-motion";
import {
  Download,
  Mail,
  Copy,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  downloadProgressJson,
  createProgressMailto,
  createProgressSummaryText,
  importProgressData,
  isStorageAvailable,
} from "../utils/progressStorage";

interface ProgressManagerModalProps {
  open: boolean;
  onClose: () => void;
  /** Dipanggil setelah impor berhasil agar UI memuat ulang data tanpa refresh. */
  onImported?: () => void;
}

export default function ProgressManagerModal({
  open,
  onClose,
  onImported,
}: ProgressManagerModalProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importJson, setImportJson] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<boolean | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied">("idle");

  const doImport = useCallback(
    (text: string) => {
      setImportError(null);
      setImportSuccess(null);
      try {
        importProgressData(text);
        setImportSuccess(true);
        setImportJson("");
        // Segarkan state aplikasi; beberapa bagian tetap butuh refresh halaman.
        onImported?.();
      } catch (error) {
        setImportError(
          error instanceof Error ? error.message : "Gagal mengimpor progres.",
        );
        setImportSuccess(false);
      }
    },
    [onImported],
  );

  const handleDownload = useCallback(() => {
    downloadProgressJson();
  }, []);

  const handleCopySummary = useCallback(() => {
    const summary = createProgressSummaryText();
    navigator.clipboard
      .writeText(summary)
      .then(() => {
        setCopyStatus("copied");
        setTimeout(() => setCopyStatus("idle"), 2000);
      })
      .catch(() => {
        // Clipboard tidak tersedia; abaikan.
      });
  }, []);

  const handleImportFile = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        // Hanya isi kolom; impor dijalankan saat user klik tombol "Impor".
        setImportJson(text);
        setImportError(null);
        setImportSuccess(null);
      };
      reader.readAsText(file);
    },
    [],
  );

  const handleImportPaste = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      setImportJson(event.target.value);
      setImportError(null);
      setImportSuccess(null);
    },
    [],
  );

  const handleConfirmImport = useCallback(() => {
    if (!importJson.trim()) {
      setImportError("Pilih file atau tempel JSON progres terlebih dahulu.");
      setImportSuccess(null);
      return;
    }
    doImport(importJson);
  }, [importJson, doImport]);

  const handleCancelImport = useCallback(() => {
    setImportJson("");
    setImportError(null);
    setImportSuccess(null);
    if (textareaRef.current) textareaRef.current.value = "";
    // Kosongkan juga input file agar nama file yang dipilih hilang.
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  if (!open) return null;

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/85 backdrop-blur-sm p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-manager-title"
    >
      <m.div
        initial={{ scale: 0.92, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 8 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md rounded-3xl border-2 border-slate-900 bg-white shadow-neo overflow-hidden flex flex-col max-h-[90vh] flex-col"
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50">
          <h3 id="progress-manager-title" className="text-sm font-black text-slate-900 leading-tight">
            Kelola Progres Belajar
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kelola Progres"
            className="w-8 h-8 rounded-xl bg-white border-2 border-slate-200 hover:border-slate-900 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors flex-shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-6 overflow-y-auto">
          {!isStorageAvailable() && (
            <div
              className="rounded-xl border-2 border-amber-900 bg-amber-50 p-4 mb-6"
              role="alert"
            >
              <AlertCircle className="w-5 h-5 text-amber-600 mr-2" aria-hidden="true" />
              <span className="text-sm text-amber-800 font-medium">
                Penyimpanan browser tidak tersedia (private mode / kuota penuh).
                Progres sesi ini hanya bertahan hingga tab ditutup. Gunakan
                Export Progress untuk menyimpan kemajuanmu.
              </span>
            </div>
          )}

          <div className="space-y-5">
            {/* Export section */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <Download className="w-3.5 h-3.5 text-brand-dark" aria-hidden="true" />
                Ekspor Progres
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Unduh seluruh progres belajar (fase dipahami, skor terbaik,
                draft latihan) sebagai file `.json`.
              </p>
              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl border-2 border-brand-dark bg-brand-dark text-brand-yellow font-black text-sm shadow-neo hover:shadow-neo-yellow transition-all min-h-[44px]"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Unduh File .json
              </button>
            </div>

            {/* Email section */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-brand-dark" aria-hidden="true" />
                Kirim Ringkasan ke Email
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Salin ringkasan progres sebagai teks yang siap ditempel ke
                email, atau buka aplikasi email langsung dengan ringkasan yang
                sudah terisi.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="flex items-center justify-center gap-2 flex-1 px-4 py-3 rounded-xl border-2 border-slate-900 bg-white text-slate-700 font-black text-sm hover:bg-slate-50 transition-all min-h-[44px]"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  {copyStatus === "copied" ? "Disalin!" : "Salin Ringkasan"}
                </button>
                <a
                  href={createProgressMailto()}
                  className="flex items-center justify-center gap-2 flex-1 px-4 py-3 rounded-xl border-2 border-slate-900 bg-brand-yellow text-brand-dark font-black text-sm hover:shadow-neo-sm transition-all min-h-[44px]"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  Buka Email
                </a>
              </div>
            </div>

            {/* Import section */}
            <div className="space-y-3 border-t-2 border-slate-200 pt-5">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <Upload className="w-3.5 h-3.5 text-brand-dark" aria-hidden="true" />
                Impor Progres
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Unggah file `.json` atau tempel string JSON untuk memulihkan
                progres belajar. Data yang tidak valid akan ditolak.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-brand-yellow file:text-brand-dark hover:file:bg-brand-yellow/90"
              />
              <textarea
                ref={textareaRef}
                placeholder="Tempel string JSON progres di sini..."
                rows={4}
                value={importJson}
                onChange={handleImportPaste}
                className="w-full rounded-xl border-2 border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-600 focus:border-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors"
              />
              {/* Konfirmasi impor: tidak ada impor otomatis */}
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  className="flex items-center justify-center gap-2 flex-1 px-4 py-3 rounded-xl border-2 border-brand-dark bg-brand-dark text-brand-yellow font-black text-sm shadow-neo hover:shadow-neo-yellow transition-all min-h-[44px]"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  Impor
                </button>
                <button
                  type="button"
                  onClick={handleCancelImport}
                  className="flex items-center justify-center gap-2 flex-1 px-4 py-3 rounded-xl border-2 border-slate-900 bg-white text-slate-700 font-black text-sm hover:bg-slate-50 transition-all min-h-[44px]"
                >
                  Batal
                </button>
              </div>
              {importError && (
                <div className="rounded-xl border-2 border-rose-900 bg-rose-50 p-3">
                  <AlertCircle className="w-4 h-4 text-rose-600 mr-2" aria-hidden="true" />
                  <span className="text-xs text-rose-700 font-medium">
                    {importError}
                  </span>
                </div>
              )}
              {importSuccess && (
                <div className="rounded-xl border-2 border-emerald-900 bg-emerald-50 p-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mr-2" aria-hidden="true" />
                  <span className="text-xs text-emerald-700 font-medium">
                    Progres berhasil diimpor. Silakan muat ulang (refresh) halaman
                    agar tampilan diperbarui.
                  </span>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-2 flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg border-2 border-emerald-900 bg-white text-emerald-800 font-black text-xs hover:bg-emerald-100 transition-all min-h-[44px]"
                  >
                    Muat Ulang Halaman
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl border-2 border-slate-900 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all min-h-[44px]"
          >
            Tutup
          </button>
        </div>
      </m.div>
    </m.div>
  );
}
