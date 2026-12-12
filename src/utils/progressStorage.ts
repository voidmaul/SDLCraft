/**
 * Helper penyimpanan lokal yang aman (progressive enhancement).
 *
 * - Mengamungkan akses `localStorage` dalam try/catch sehingga aplikasi
 *   tidak crash di private mode, saat kuota penuh, atau di lingkungan
 *   tanpa `localStorage` (mis. SSR / node uji Vitest).
 * - Saat `localStorage` tidak tersedia, fallback ke memori dalam paket
 *   sehingga state tetap berfungsi selama tab terbuka.
 * - Digunakan oleh `OnboardingModal` (REQ-UX-01) dan fitur-fitur yang
 *   memerlukan persistensi `localStorage` tanpa menimbulkan error.
 */
export interface SafeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  isAvailable(): boolean;
}

class LocalStorageFallback implements SafeStorage {
  private memory = new Map<string, string>();
  private readonly available: boolean;

  constructor() {
    let available = false;
    try {
      const probe = "__sdlc_storage_probe__";
      localStorage.setItem(probe, probe);
      localStorage.removeItem(probe);
      available = true;
    } catch {
      available = false;
    }
    this.available = available;
  }

  getItem(key: string): string | null {
    if (!this.available) return this.memory.get(key) ?? null;
    try {
      return localStorage.getItem(key);
    } catch {
      return this.memory.get(key) ?? null;
    }
  }

  setItem(key: string, value: string): void {
    if (this.available) {
      try {
        localStorage.setItem(key, value);
        return;
      } catch {
        // Kehabisan kuota / penyimpanan diblokir: fallback ke memori.
      }
    }
    this.memory.set(key, value);
  }

  removeItem(key: string): void {
    if (this.available) {
      try {
        localStorage.removeItem(key);
        return;
      } catch {
        // Abaikan error penyimpanan.
      }
    }
    this.memory.delete(key);
  }

  isAvailable(): boolean {
    return this.available;
  }
}

export const storage: SafeStorage = new LocalStorageFallback();

export function getItem(key: string): string | null {
  return storage.getItem(key);
}

export function setItem(key: string, value: string): void {
  storage.setItem(key, value);
}

export function removeItem(key: string): void {
  storage.removeItem(key);
}

export function isStorageAvailable(): boolean {
  return storage.isAvailable();
}
