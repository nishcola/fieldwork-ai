const selector = [
  '[data-reveal]', '.mission-stage', '.mission-lesson>header', '.mission-lesson>section',
  '.lesson-example', '.world-directory', '.world-directory-grid>section', '.camp-header',
  '.camp-scene', '.camp-panel', '.camp-directory', '.resource-section', '.student-tool-card',
  '.notebook-module', '.reference-section', '.trial-rounds', '.glossary>div'
].join(',');

let observer: IntersectionObserver | undefined;
let additions: MutationObserver | undefined;
const preference = matchMedia('(prefers-reduced-motion: reduce)');

export function setupMotion() {
  observer?.disconnect();
  additions?.disconnect();
  const main = document.querySelector('main');
  if (!main) return;
  if (preference.matches || !('IntersectionObserver' in window)) {
    main.querySelectorAll('.reveal-pending').forEach(element => element.classList.add('is-visible'));
    return;
  }

  const prepared = new WeakSet<Element>();
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer?.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -5% 0px', threshold: 0.05 });

  function prepare(element: Element) {
    if (prepared.has(element) || !element.getClientRects().length) return;
    prepared.add(element);
    // Keep the initial viewport visible. Below-fold content fades in as it arrives.
    if (element.getBoundingClientRect().top < innerHeight * 0.94) return;
    element.classList.add('reveal-pending');
    observer?.observe(element);
  }
  function scan(root: Element) {
    if (root.matches(selector)) prepare(root);
    root.querySelectorAll(selector).forEach(prepare);
  }
  scan(main);
  additions = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) if (node instanceof Element) scan(node);
    }
  });
  additions.observe(main, { childList: true, subtree: true });
}

preference.addEventListener('change', setupMotion);
