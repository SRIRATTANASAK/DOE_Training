/**
 * Slide reader with a lesson player, in the layout of the SPC course:
 * transport controls (play, -10s/+10s, restart), narration time bar, volume
 * with mute, auto-advance, playback speed, closed captions, and the slide
 * counter. The speech itself is not recorded yet, so playback uses a virtual
 * clock with an estimated duration per slide; once mp3 files exist the same
 * clock drives them (see `attachAudio`).
 */

type Group = {
  elements: HTMLElement[];
  title: string;
  caption: string;
};

const MODE_KEY = 'doe-deck-mode';
const POS_KEY = (lesson: string) => `doe-deck:${lesson}`;
const PLAYER_KEY = 'doe-deck-player';

/** Narration pace used to estimate a slide duration until real audio exists. */
const CHARS_PER_SECOND = 12;
const MIN_SLIDE_SECONDS = 6;
const MAX_SLIDE_SECONDS = 150;

function textOf(el: Element | null): string {
  return (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function buildGroups(deck: HTMLElement): Group[] {
  const groups: Group[] = [];
  const article = deck.querySelector<HTMLElement>('article.prose-doe');
  const articleBlocks = article
    ? (Array.from(article.children) as HTMLElement[]).filter(
        (el) => !['SCRIPT', 'STYLE', 'TEMPLATE', 'LINK'].includes(el.tagName),
      )
    : [];
  const direct = Array.from(deck.children).filter((el) => !article?.contains(el)) as HTMLElement[];

  const push = (elements: HTMLElement[], title: string) => {
    if (elements.length === 0) return;
    groups.push({ elements, title, caption: trimCaption(elements.map((el) => textOf(el)).join(' ')) });
  };

  const intro = direct.filter((el) => !article || el.compareDocumentPosition(article) & Node.DOCUMENT_POSITION_FOLLOWING);
  push(intro, 'เริ่มบทเรียน');

  let current: HTMLElement[] = [];
  let currentTitle = '';
  for (const block of articleBlocks) {
    if (block.tagName === 'ASTRO-ISLAND') {
      push(current, currentTitle);
      const heading = block.querySelector('h2, h3, h4');
      groups.push({
        elements: [block],
        title: (textOf(heading) || textOf(block).slice(0, 40) || 'ตัวจำลอง').trim(),
        caption: trimCaption(textOf(block)),
      });
      current = [];
      currentTitle = '';
      continue;
    }
    if (block.tagName === 'H2') {
      push(current, currentTitle);
      current = [block];
      currentTitle = textOf(block);
    } else {
      current.push(block);
    }
  }
  push(current, currentTitle);

  const closing = direct.filter((el) => article && el.compareDocumentPosition(article) & Node.DOCUMENT_POSITION_PRECEDING);
  const summary: HTMLElement[] = [];
  const quiz: HTMLElement[] = [];
  for (const el of closing) {
    if (el.matches('section[aria-labelledby="quiz"]')) quiz.push(el);
    else if (quiz.length > 0) quiz.push(el);
    else summary.push(el);
  }
  push(summary, 'สรุปหนึ่งหน้า');
  push(quiz, 'เช็กความเข้าใจ');

  return groups;
}

/** One readable caption: the first sentences of the slide, capped for two lines. */
function trimCaption(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 200) return clean;
  const window = clean.slice(0, 200);
  const cut = Math.max(window.lastIndexOf('. '), window.lastIndexOf('? '), window.lastIndexOf('! '), window.lastIndexOf(' — '));
  return cut > 80 ? window.slice(0, cut + 1) : `${window.trimEnd()}…`;
}

function secondsFor(group: Group): number {
  const raw = group.caption.length / CHARS_PER_SECOND;
  return Math.max(MIN_SLIDE_SECONDS, Math.min(MAX_SLIDE_SECONDS, Math.round(raw)));
}

function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

declare global {
  interface Window {
    __doeDeckInit?: boolean;
  }
}

export function initDeck() {
  if (window.__doeDeckInit) return;
  const deck = document.querySelector<HTMLElement>('[data-deck]');
  if (!deck) return;
  window.__doeDeckInit = true;
  document.querySelectorAll('#lesson-player').forEach((el) => el.remove());

  const lessonId = deck.dataset.deck ?? '';
  const groups = buildGroups(deck);
  if (groups.length < 2) return;

  const lessonNav = document.querySelector<HTMLElement>('nav[aria-label="บทถัดไป"]');

  /* ------------------------------------------------------------ player UI */
  const player = document.createElement('section');
  player.id = 'lesson-player';
  player.className = 'lesson-player no-print';
  player.setAttribute('aria-label', 'เครื่องเล่นบทเรียน');
  player.innerHTML = `
    <div class="lp-top">
      <div class="lp-inner">
        <button type="button" data-lp-play class="lp-play" aria-label="เล่นเสียงบรรยาย">
          <span data-lp-icon>▶</span><span data-lp-dur class="lp-dur">(0:06)</span>
        </button>
        <span class="lp-chip" data-lp-chip>กำลังอ่าน (หน้า 1/1)</span>
        <button type="button" data-lp-prev class="lp-icon lp-nav" aria-label="หน้าก่อนหน้า">‹</button>
        <button type="button" data-lp-next class="lp-icon lp-nav" aria-label="หน้าถัดไป">›</button>
        <span class="lp-chip lp-chip-muted" data-lp-nosound>ยังไม่มีไฟล์เสียง — ตัวอย่างการเล่น</span>
        <div class="lp-spacer"></div>
        <button type="button" data-lp-mode class="lp-toggle lp-toggle-quiet">อ่านแบบยาว</button>
        <button type="button" data-lp-more class="lp-toggle lp-more" aria-expanded="false" aria-label="ตัวเลือกเพิ่มเติม">⋯</button>
      </div>
    </div>
    <div class="lp-seek-row">
      <div class="lp-inner">
        <input type="range" data-lp-range class="lp-range" min="0" max="1000" value="0" aria-label="ตำแหน่งการบรรยาย" />
        <span class="lp-time" data-lp-time>0:00 / 0:06</span>
        <div class="lp-extras" data-lp-extras>
          <button type="button" data-lp-back class="lp-icon" aria-label="ถอยหลัง 10 วินาที">-10s</button>
          <button type="button" data-lp-fwd class="lp-icon" aria-label="ไปข้างหน้า 10 วินาที">+10s</button>
          <button type="button" data-lp-restart class="lp-toggle lp-toggle-quiet">เริ่มใหม่</button>
          <div class="lp-vol" role="group" aria-label="ระดับเสียง">
            <button type="button" data-lp-mute class="lp-icon" aria-label="ปิดเสียง">🔊</button>
            <input type="range" data-lp-vol min="0" max="100" step="5" value="80" aria-label="ระดับเสียง" />
            <span class="lp-volnum" data-lp-volnum>80%</span>
          </div>
          <button type="button" data-lp-auto class="lp-toggle" aria-pressed="true">Auto On</button>
          <button type="button" data-lp-speed class="lp-toggle" aria-label="ความเร็วการเล่น">1x</button>
          <button type="button" data-lp-cc class="lp-toggle" aria-pressed="true">CC On</button>
        </div>
      </div>
    </div>
    <div class="lp-cc" data-lp-ccbox>
      <div class="lp-inner">
        <span class="lp-cc-tag">CC</span>
        <p class="lp-cc-text" data-lp-cctext aria-live="polite"></p>
      </div>
    </div>
  `.trim();
  document.body.appendChild(player);

  const $ = <T extends HTMLElement>(sel: string) => player.querySelector<T>(sel)!;
  const icon = $<HTMLElement>('[data-lp-icon]');
  const durEl = $<HTMLElement>('[data-lp-dur]');
  const chip = $<HTMLElement>('[data-lp-chip]');
  const noSound = $<HTMLElement>('[data-lp-nosound]');
  const muteBtn = $<HTMLButtonElement>('[data-lp-mute]');
  const volRange = $<HTMLInputElement>('[data-lp-vol]');
  const volNum = $<HTMLElement>('[data-lp-volnum]');
  const autoBtn = $<HTMLButtonElement>('[data-lp-auto]');
  const speedBtn = $<HTMLButtonElement>('[data-lp-speed]');
  const ccBtn = $<HTMLButtonElement>('[data-lp-cc]');
  const modeBtn = $<HTMLButtonElement>('[data-lp-mode]');
  const backBtn = $<HTMLButtonElement>('[data-lp-back]');
  const fwdBtn = $<HTMLButtonElement>('[data-lp-fwd]');
  const range = $<HTMLInputElement>('[data-lp-range]');
  const timeEl = $<HTMLElement>('[data-lp-time]');
  const restartBtn = $<HTMLButtonElement>('[data-lp-restart]');
  const moreBtn = $<HTMLButtonElement>('[data-lp-more]');
  const prevBtn = $<HTMLButtonElement>('[data-lp-prev]');
  const nextBtn = $<HTMLButtonElement>('[data-lp-next]');
  const extras = $<HTMLElement>('[data-lp-extras]');
  const ccBox = $<HTMLElement>('[data-lp-ccbox]');
  const ccText = $<HTMLElement>('[data-lp-cctext]');

  const playButton = player.querySelector<HTMLButtonElement>('[data-lp-play]')!;

  /* -------------------------------------------------------------- state */
  const saved = JSON.parse(localStorage.getItem(PLAYER_KEY) ?? '{}') as {
    volume?: number;
    muted?: boolean;
    auto?: boolean;
    speed?: number;
    cc?: boolean;
    mode?: 'slide' | 'long';
  };

  let slideMode = saved.mode !== 'long';
  let volume = typeof saved.volume === 'number' ? saved.volume : 80;
  let muted = saved.muted === true;
  let auto = saved.auto !== false;
  let speed = typeof saved.speed === 'number' ? saved.speed : 1;
  let cc = saved.cc !== false;
  let playing = false;
  let elapsed = 0;

  const stored = Number(localStorage.getItem(POS_KEY(lessonId)) ?? '');
  let index = Number.isFinite(stored) && stored >= 1 && stored <= groups.length ? stored - 1 : 0;
  const hash = Number(location.hash.replace('#s', ''));
  if (Number.isFinite(hash) && hash >= 1 && hash <= groups.length) index = hash - 1;

  const duration = () => secondsFor(groups[index]!);

  function persist() {
    localStorage.setItem(
      PLAYER_KEY,
      JSON.stringify({ volume, muted, auto, speed, cc, mode: slideMode ? 'slide' : 'long' }),
    );
  }

  /* ------------------------------------------------------------- render */
  function paintControls() {
    icon.textContent = playing ? '❚❚' : '▶';
    playButton.setAttribute('aria-label', playing ? 'หยุดเสียงบรรยาย' : 'เล่นเสียงบรรยาย');
    const total = duration();
    durEl.textContent = `(${clock(total)})`;
    range.value = String(Math.round((elapsed / total) * 1000));
    timeEl.textContent = `${clock(elapsed)} / ${clock(total)}`;
    chip.textContent = `กำลังอ่าน (หน้า ${index + 1}/${groups.length})`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === groups.length - 1;
    nextBtn.title = groups[index + 1]?.title ?? '';
    prevBtn.title = groups[index - 1]?.title ?? '';
    volNum.textContent = `${muted ? 0 : volume}%`;
    muteBtn.textContent = muted || volume === 0 ? '🔇' : '🔊';
    volRange.value = String(muted ? 0 : volume);
    autoBtn.textContent = auto ? 'Auto On' : 'Auto Off';
    autoBtn.setAttribute('aria-pressed', String(auto));
    speedBtn.textContent = `${speed}x`;
    ccBtn.textContent = cc ? 'CC On' : 'CC Off';
    ccBtn.setAttribute('aria-pressed', String(cc));
    ccBox.hidden = !cc;
    ccText.textContent = groups[index]?.caption ?? '';
  }

  function paintSlides() {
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
    if (lessonNav) lessonNav.hidden = slideMode && index !== groups.length - 1;
    player.classList.toggle('lp-long', !slideMode);
    player.classList.toggle('lp-complete', index === groups.length - 1);
    modeBtn.textContent = slideMode ? 'อ่านแบบยาว' : 'อ่านทีละหน้า';
  }

  function paint() {
    paintSlides();
    paintControls();
    // the bar re-wraps between mobile and desktop, so reserve space after it settles
    document.body.style.paddingBottom = `${player.getBoundingClientRect().height + 8}px`;
  }

  /* ----------------------------------------------------------- playback */
  let raf = 0;
  let last = 0;

  function tick(now: number) {
    if (!playing) return;
    const dt = last ? (now - last) / 1000 : 0;
    last = now;
    elapsed = Math.min(duration(), elapsed + dt * speed);
    paintControls();
    if (elapsed >= duration()) {
      if (auto && index < groups.length - 1) {
        go(index + 1, { scroll: true, keepPlaying: true });
      } else {
        stop();
        return;
      }
    }
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (playing) return;
    if (elapsed >= duration()) elapsed = 0;
    playing = true;
    last = 0;
    paintControls();
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    playing = false;
    cancelAnimationFrame(raf);
    paintControls();
  }

  function togglePlay() {
    playing ? stop() : start();
  }

  function go(next: number, options: { scroll?: boolean; keepPlaying?: boolean } = {}) {
    const clamped = Math.max(0, Math.min(groups.length - 1, next));
    if (clamped === index) return;
    index = clamped;
    elapsed = 0;
    localStorage.setItem(POS_KEY(lessonId), String(index + 1));
    history.replaceState(null, '', `#s${index + 1}`);
    paint();
    if (options.scroll !== false) {
      const top = deck!.getBoundingClientRect().top + window.scrollY - 16;
      window.scrollTo({
        top,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    }
    if (!options.keepPlaying) stop();
  }

  function setMode(long: boolean) {
    slideMode = !long;
    persist();
    paint();
  }

  /* ------------------------------------------------------------- events */
  playButton.addEventListener('click', togglePlay);
  backBtn.addEventListener('click', () => {
    elapsed = Math.max(0, elapsed - 10);
    paintControls();
  });
  fwdBtn.addEventListener('click', () => {
    elapsed = Math.min(duration(), elapsed + 10);
    paintControls();
  });
  restartBtn.addEventListener('click', () => {
    elapsed = 0;
    paintControls();
    if (!playing) start();
  });
  range.addEventListener('input', () => {
    elapsed = (Number(range.value) / 1000) * duration();
    paintControls();
  });
  volRange.addEventListener('input', () => {
    volume = Number(volRange.value);
    muted = volume === 0;
    persist();
    paintControls();
  });
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    if (!muted && volume === 0) volume = 60;
    persist();
    paintControls();
  });
  autoBtn.addEventListener('click', () => {
    auto = !auto;
    persist();
    paintControls();
  });
  speedBtn.addEventListener('click', () => {
    const ladders = [1, 1.25, 1.5, 0.75];
    speed = ladders[(ladders.indexOf(speed) + 1) % ladders.length] ?? 1;
    persist();
    paintControls();
  });
  ccBtn.addEventListener('click', () => {
    cc = !cc;
    persist();
    paintControls();
  });
  prevBtn.addEventListener('click', () => go(index - 1));
  nextBtn.addEventListener('click', () => go(index + 1));
  modeBtn.addEventListener('click', () => setMode(slideMode));
  moreBtn.addEventListener('click', () => {
    const open = player.classList.toggle('lp-open');
    moreBtn.setAttribute('aria-expanded', String(open));
    paint();
  });
  void extras;

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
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

  paint();
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(paint, 150);
  });

  /* Hook for real audio: <audio data-slide-audio="3" src="…"> children of the deck. */
  const audioFor = (i: number) => deck!.querySelector<HTMLAudioElement>(`audio[data-slide-audio="${i + 1}"]`);
  if (audioFor(index)) noSound.hidden = true;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDeck, { once: true });
} else {
  initDeck();
}
