/**
 * Mengamati kemunculan section yang dimuat lazy ke IntersectionObserver dan
 * langsung memutus MutationObserver begitu seluruh target section ditemukan.
 */
export function observeLazySections(
  sectionIds: readonly string[],
  intersectionObserver: IntersectionObserver,
  root: Node | null = document.querySelector("main") ?? document.body
): () => void {
  const observed = new Set<string>();
  let mutationObserver: MutationObserver | null = null;

  const checkSections = () => {
    for (const id of sectionIds) {
      if (observed.has(id)) continue;
      const el = document.getElementById(id);
      if (el) {
        intersectionObserver.observe(el);
        observed.add(id);
      }
    }

    if (observed.size === sectionIds.length && mutationObserver) {
      mutationObserver.disconnect();
      mutationObserver = null;
    }
  };

  checkSections();

  if (observed.size < sectionIds.length && root && typeof MutationObserver !== "undefined") {
    mutationObserver = new MutationObserver(checkSections);
    mutationObserver.observe(root, { childList: true, subtree: true });
  }

  return () => {
    mutationObserver?.disconnect();
    mutationObserver = null;
  };
}
