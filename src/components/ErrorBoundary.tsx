import React, { Component, type ReactNode } from "react";
import { AlertTriangle, RotateCcw, Trash2 } from "lucide-react";
import { clearSdlcStorage } from "../utils/progressStorage";

interface Props {
  children: ReactNode;
  /** Nama section untuk pesan error yang spesifik (mis. "Roadmap", "Model Comparison", "Quiz"). */
  sectionName?: string;
  /** Callback saat tombol "Reset Cache Lokal" diklik. Jika disediakan, tombol akan ditampilkan. */
  onResetStorage?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(
      `ErrorBoundary caught an unexpected error in section "${this.props.sectionName ?? "unknown"}":`,
      error,
      errorInfo,
    );
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetStorage = () => {
    clearSdlcStorage();
    this.props.onResetStorage?.();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const sectionLabel = this.props.sectionName
        ? ` "${this.props.sectionName}"`
        : "";
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-8 shadow-neo text-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-100 border-2 border-rose-900 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-rose-600" />
            </div>
            <h2 className="text-xl font-black text-slate-900 mb-2">
              Terjadi Kesalahan pada{sectionLabel}
            </h2>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Maaf, section{sectionLabel} mengalami kendala teknis saat
              dimuat. Coba muat ulang bagian ini atau reset cache lokal jika
              masalah berulang.
            </p>
            {this.state.error && (
              <div className="bg-slate-100 rounded-xl p-3 border border-slate-200 mb-6 text-left overflow-x-auto font-mono text-xs text-rose-700">
                {this.state.error.message}
              </div>
            )}
            <button
              onClick={this.handleReload}
              className="flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-brand-yellow text-brand-dark font-black text-sm rounded-xl border-2 border-brand-dark shadow-neo hover:shadow-neo-sm transition-all mb-3"
            >
              <RotateCcw className="w-4 h-4" />
              Coba Muat Ulang Bagian Ini
            </button>
            {this.props.onResetStorage && (
              <button
                onClick={this.handleResetStorage}
                className="flex items-center justify-center gap-2 w-full px-6 py-3 bg-white text-slate-700 font-bold text-sm rounded-xl border-2 border-slate-300 shadow-neo-sm hover:bg-slate-50 transition-all"
              >
                <Trash2 className="w-4 h-4" />
                Reset Cache Lokal
              </button>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
