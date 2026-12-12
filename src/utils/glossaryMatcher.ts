/**
 * Utilitas aman untuk mendeteksi istilah glosarium di dalam teks bebas
 * (REQ-GLS-01). Tidak pernah menghasilkan HTML mentah; komponen pemanggil
 * merender potongan teks sebagai node React sehingga bebas dari XSS.
 */
import { glossaryByPhase, type GlossaryEntry } from "../data/glossary";

export type GlossaryTextSegment =
  | { type: "text"; value: string }
  | {
      type: "term";
      /** Teks asli persis seperti yang muncul di dalam sumber. */
      value: string;
      /** Istilah kanonik sesuai glosarium. */
      term: string;
      definition: string;
    };

/** Karakter yang dianggap bagian dari sebuah kata (alfanumerik). */
const WORD_CHARACTER = /[A-Za-z0-9]/;

function normalizeTerm(term: string): string {
  return term.trim().toLowerCase();
}

/**
 * Gabungkan seluruh glosarium dari semua fase menjadi satu daftar unik.
 * Istilah dideduplikasi tanpa membedakan huruf besar/kecil; definisi pertama
 * yang ditemukan dipertahankan agar hasil deterministik.
 */
export function getAllGlossaryEntries(): GlossaryEntry[] {
  const seen = new Set<string>();
  const entries: GlossaryEntry[] = [];

  for (const phaseEntries of Object.values(glossaryByPhase)) {
    for (const entry of phaseEntries) {
      const term = entry.term.trim();
      if (!term) continue;
      const key = normalizeTerm(term);
      if (seen.has(key)) continue;
      seen.add(key);
      entries.push({ term, definition: entry.definition });
    }
  }

  return entries;
}

/**
 * Siapkan daftar istilah untuk pencocokan: deduplikasi dan urutkan dari
 * istilah terpanjang agar "DFD Level 1" tidak kalah oleh "DFD Level 0"
 * maupun istilah lain yang menjadi substring-nya.
 */
export function prepareGlossaryEntries(
  entries: GlossaryEntry[],
): GlossaryEntry[] {
  const seen = new Set<string>();
  const unique: GlossaryEntry[] = [];

  for (const entry of entries) {
    const term = entry.term.trim();
    if (!term) continue;
    const key = normalizeTerm(term);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({ term, definition: entry.definition });
  }

  return unique.sort((a, b) => b.term.length - a.term.length);
}

function isWordCharacter(char: string | undefined): boolean {
  return typeof char === "string" && WORD_CHARACTER.test(char);
}

/**
 * Pecah teks menjadi potongan teks biasa dan potongan istilah glosarium.
 *
 * Aturan:
 * - Pencocokan case-insensitive namun teks asli dipertahankan.
 * - Hanya cocok pada batas kata alfanumerik, sehingga "Index" tidak memotong
 *   kata "indexing" dan "ROI" tidak memotong "ROIs".
 * - Istilah terpanjang diprioritaskan jika beberapa istilah cocok di posisi
 *   yang sama.
 * - Tidak ada HTML yang dihasilkan; teks sumber dikembalikan apa adanya.
 */
export function splitTextByGlossary(
  text: string,
  entries: GlossaryEntry[],
): GlossaryTextSegment[] {
  if (!text) return [];

  const prepared = prepareGlossaryEntries(entries);
  if (prepared.length === 0) {
    return [{ type: "text", value: text }];
  }

  const segments: GlossaryTextSegment[] = [];
  let buffer = "";
  let index = 0;

  while (index < text.length) {
    // Jika posisi ini berada di tengah sebuah kata, tidak mungkin menjadi awal
    // istilah yang valid (semua istilah diawali karakter alfanumerik).
    const previousIsWord = index > 0 && isWordCharacter(text[index - 1]);
    let matched: GlossaryEntry | null = null;

    if (!previousIsWord) {
      for (const entry of prepared) {
        const end = index + entry.term.length;
        if (end > text.length) continue;
        if (text.slice(index, end).toLowerCase() !== entry.term.toLowerCase()) {
          continue;
        }
        // Akhir istilah tidak boleh menempel pada huruf/angka lain.
        if (isWordCharacter(text[end])) continue;
        matched = entry;
        break;
      }
    }

    if (matched) {
      if (buffer) {
        segments.push({ type: "text", value: buffer });
        buffer = "";
      }
      segments.push({
        type: "term",
        value: text.slice(index, index + matched.term.length),
        term: matched.term,
        definition: matched.definition,
      });
      index += matched.term.length;
      continue;
    }

    buffer += text[index];
    index += 1;
  }

  if (buffer) segments.push({ type: "text", value: buffer });
  return segments;
}

/** Apakah teks mengandung setidaknya satu istilah glosarium? */
export function containsGlossaryTerm(
  text: string,
  entries: GlossaryEntry[],
): boolean {
  return splitTextByGlossary(text, entries).some(
    (segment) => segment.type === "term",
  );
}
