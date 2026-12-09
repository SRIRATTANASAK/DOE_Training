/**
 * Slide reader for lessons: shows one section at a time (like a course screen)
 * instead of one long scrolling page.
 *
 * The DOM is never restructured. Existing blocks are grouped into slides and the
 * inactive groups get the `hidden` attribute, so interactive islands keep their
 * React roots, printing still works, and the page degrades to the long readable
 * document when JavaScript is off.
 */

type Group = {
  elements: HTMLElement[];
  title: string;
};

const MODE_KEY = 'doe-deck-mode';
const POS_KEY = (lesson: string) => `doe-deck:${lesson}`;

function textOf(el: Element | null): string {
  return (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** Group the lesson blocks into slides: intro, one slide per H2, closing parts. */
function buildGroups(deck: HTMLElement): Group[] {
  const groups: Group[] = [];

  const article = deck.querySelector<HTMLElement>('article.prose-doe');
  const articleBlocks = article
    ? (Array.from(article.children) as HTMLElement[]).filter(
        (el) => !['SCRIPT', 'STYLE', 'TEMPLATE', 'LINK'].includes(el.tagName),
      )
    : [];

  // Groups defined by the page template (title block, summary, quiz …).
  const direct = Array.from(deck.children).filter(
    (el) => !article?.contains(el) && !el.hasAttribute('data-deck-ignore'),
  ) as HTMLElement[];

  // Intro: everything before the article.
  const intro = direct.filter((el) => !article || el.compareDocumentPosition(article) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (intro.length > 0) {
    groups.push({ elements: intro, title: 'เริ่มบทเรียน' });
  }

  // Body: split the article at each H2, keeping islands where they appear.
  let current: HTMLElement[] = [];
  let currentTitle = '';
  for (const block of articleBlocks) {
    if (block.tagName === 'ASTRO-ISLAND') {
      // an interactive simulator gets its own screen so it can be used full width
      if (current.length > 0) groups.push({ elements: current, title: currentTitle });
      const heading = block.querySelector('h2, h3, h4');
      const label = (textOf(heading) || textOf(block).slice(0, 40)).trim();
      groups.push({ elements: [block], title: label || 'ตัวจำลอง' });
      current = [];
      currentTitle = '';
      continue;
    }
    if (block.tagName === 'H2') {
      if (current.length > 0) groups.push({ elements: current, title: currentTitle });
      current = [block];
      currentTitle = textOf(block);
    } else {
      current.push(block);
    }
  }
  if (current.length > 0) groups.push({ elements: current, title: currentTitle });

  // Closing: summary, quiz, done button and anything after the article.
  const closing = direct.filter((el) => article && el.compareDocumentPosition(article) & Node.DOCUMENT_POSITION_PRECEDING);
  const summary: HTMLElement[] = [];
  const quiz: HTMLElement[] = [];
  for (const el of closing) {
    if (el.matches('section[aria-labelledby="quiz"]')) quiz.push(el);
    else if (quiz.length > 0) quiz.push(el); // the done button follows the quiz
    else summary.push(el);
  }
  if (summary.length > 0) groups.push({ elements: summary, title: 'สรุปหนึ่งหน้า' });
  if (quiz.length > 0) groups.push({ elements: quiz, title: 'เช็กความเข้าใจ' });

  return groups.filter((g) => g.elements.length > 0);
}

function makeBar(total: number) {
  const bar = document.createElement('div');
  bar.id = 'deck-bar';
  bar.className = 'deck-bar no-print';
  bar.innerHTML = `
    <div class="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
      <p data-deck-long-hint class="hidden min-w-0 flex-1 text-xs text-slate-600">
        โหมดอ่านต่อเนื่อง — กดปุ่มขวาเพื่อกลับไปอ่านทีละหน้า
      </p>
      <div class="min-w-0 flex-1" data-deck-progress-wrap>
        <div class="flex items-center justify-between text-xs text-slate-600">
          <span data-deck-title class="truncate font-medium text-slate-700"></span>
          <span data-deck-count class="ml-3 shrink-0 tabular-nums"></span>
        </div>
        <div class="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label="ความคืบหน้าของบท" aria-valuemin="0" aria-valuemax="100">
          <div data-deck-progress class="h-full rounded-full bg-sky-600 transition-[width] duration-300" style="width:0%"></div>
        </div>
      </div>
      <button type="button" data-deck-prev class="deck-btn" aria-label="หน้าก่อนหน้า">←</button>
      <button type="button" data-deck-next class="deck-btn deck-btn-primary" aria-label="หน้าถัดไป">→</button>
      <button type="button" data-deck-mode class="deck-btn deck-btn-ghost" aria-label="สลับเป็นอ่านแบบเลื่อนยาว" title="อ่านแบบเลื่อนยาว">แบบยาว</button>
    </div>
    <p class="sr-only" aria-live="polite" data-deck-live></p>
  `;
  void total;
  return bar;
}

declare global {
  interface Window {
    __doeDeckInit?: boolean;
  }
}

export function initDeck() {
  if (window.__doeDeckInit) return; // the bundle can run twice (inline + module)
  const deck = document.querySelector<HTMLElement>('[data-deck]');
  if (!deck) return;
  window.__doeDeckInit = true;
  document.querySelectorAll('#deck-bar').forEach((el) => el.remove());

  const lessonId = deck.dataset.deck ?? '';
  const groups = buildGroups(deck);
  if (groups.length < 2) return; // too short to bother: keep the long page

  const lessonNav = document.querySelector<HTMLElement>('nav[aria-label="บทถัดไป"]');
  const bar = makeBar(groups.length);
  document.body.appendChild(bar);

  const titleEl = bar.querySelector<HTMLElement>('[data-deck-title]')!;
  const countEl = bar.querySelector<HTMLElement>('[data-deck-count]')!;
  const progressEl = bar.querySelector<HTMLElement>('[data-deck-progress]')!;
  const liveEl = bar.querySelector<HTMLElement>('[data-deck-live]')!;
  const progressWrap = bar.querySelector<HTMLElement>('[role="progressbar"]')!;
  const prevBtn = bar.querySelector<HTMLButtonElement>('[data-deck-prev]')!;
  const nextBtn = bar.querySelector<HTMLButtonElement>('[data-deck-next]')!;
  const modeBtn = bar.querySelector<HTMLButtonElement>('[data-deck-mode]')!;

  let index = 0;
  let slideMode = true;

  const stored = Number(localStorage.getItem(POS_KEY(lessonId)) ?? '');
  if (Number.isFinite(stored) && stored >= 1 && stored <= groups.length) index = stored - 1;
  const hash = Number(location.hash.replace('#s', ''));
  if (Number.isFinite(hash) && hash >= 1 && hash <= groups.length) index = hash - 1;

  function paint() {
    deck!.classList.toggle('deck-on', slideMode);
    groups.forEach((group, i) => {
      const active = !slideMode || i === index;
      for (const el of group.elements) {
        if (active) {
          el.hidden = false;
          el.removeAttribute('aria-hidden');
          if (slideMode) el.setAttribute('data-deck-reveal', '');
          else el.removeAttribute('data-deck-reveal');
        } else {
          el.hidden = true;
          el.setAttribute('aria-hidden', 'true');
          el.removeAttribute('data-deck-reveal');
        }
      }
    });

    const shown = index + 1;
    countEl.textContent = `หน้า ${shown}/${groups.length}`;
    titleEl.textContent = groups[index]?.title ?? '';
    const pct = Math.round((shown / groups.length) * 100);
    progressEl.style.width = `${pct}%`;
    progressWrap.setAttribute('aria-valuenow', String(pct));
    liveEl.textContent = `หน้า ${shown} จาก ${groups.length}: ${groups[index]?.title ?? ''}`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === groups.length - 1;
    bar.classList.toggle('deck-bar-done', index === groups.length - 1);
    // the lesson-to-lesson links would compete with the slide next button
    if (lessonNav) lessonNav.hidden = slideMode && index !== groups.length - 1;
    // keep the sticky bar from covering the last block of the page
    document.body.style.paddingBottom = slideMode ? `${bar.getBoundingClientRect().height + 8}px` : '';
  }

  function go(next: number, options: { scroll?: boolean } = {}) {
    const clamped = Math.max(0, Math.min(groups.length - 1, next));
    if (clamped === index) return;
    index = clamped;
    localStorage.setItem(POS_KEY(lessonId), String(index + 1));
    history.replaceState(null, '', `#s${index + 1}`);
    paint();
    if (options.scroll !== false) {
      const top = deck!.getBoundingClientRect().top + window.scrollY - 16;
      window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }

  function setMode(long: boolean) {
    slideMode = !long;
    localStorage.setItem(MODE_KEY, slideMode ? 'slide' : 'long');
    modeBtn.textContent = slideMode ? 'อ่านแบบยาว' : 'อ่านทีละหน้า';
    modeBtn.setAttribute('aria-label', slideMode ? 'สลับเป็นอ่านแบบเลื่อนยาว' : 'สลับกลับเป็นอ่านทีละหน้า');
    bar.classList.toggle('deck-bar-long', !slideMode);
    bar.hidden = false; // the toggle must stay reachable in both modes
    paint();
  }

  prevBtn.addEventListener('click', () => go(index - 1));
  nextBtn.addEventListener('click', () => go(index + 1));
  modeBtn.addEventListener('click', () => setMode(slideMode));

  document.addEventListener('keydown', (event) => {
    if (!slideMode || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      go(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      go(groups.length - 1);
    }
  });

  const savedMode = localStorage.getItem(MODE_KEY);
  setMode(savedMode === 'long');
  paint();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDeck, { once: true });
} else {
  initDeck();
}
