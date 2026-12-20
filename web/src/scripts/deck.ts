/**
 * Lesson player for DOE, laid out like the SPC course: a bar across the top of
 * the lesson page with the course name, the current screen title, the progress
 * of the lesson, a contents drawer, a resources menu, the transport controls,
 * the narration time bar and the caption line. Colours stay in the light DOE
 * palette.
 *
 * The speech is not recorded yet, so playback runs a virtual clock with an
 * estimated duration per screen; real files plug in through
 * `<audio data-slide-audio="n">` and the same clock drives them.
 */

import { getSlidesRead, recordSlidesRead } from '../lib/progress';
import { formatDoeHeaderCode, formatDoeScreenCode } from '../lib/screenRef';
import { withBase } from '../lib/urls';

type Group = {
  elements: HTMLElement[];
  title: string;
  caption: string;
  captionEn?: string;
  /** Length of the recorded narration for this screen, when a script exists. */
  seconds?: number;
  audio?: string;
};

type NarrationEntry = {
  index: number;
  title: string;
  displayScriptTh: string;
  enReference?: string;
  ttsCleanTh: string;
  seconds: number;
  audioFile: string;
};

/** Spoken scripts written for the recording step, one file per lesson. */
const NARRATION = import.meta.glob<{ default: { lesson: string; screens: NarrationEntry[] } }>(
  '../data/narration/*.json',
);

const MODE_KEY = 'doe-deck-mode';
const POS_KEY = (lesson: string) => `doe-deck:${lesson}`;
const PLAYER_KEY = 'doe-deck-player';

/** Narration pace used to estimate a screen duration until real audio exists. */
const CHARS_PER_SECOND = 12;
const MIN_SLIDE_SECONDS = 6;
const MAX_SLIDE_SECONDS = 150;

const SPEEDS = [1, 1.25, 1.5, 2];
const MIN_VALID_EN_DURATION_SEC = 1.5;

function deriveAudioPath(basePath: string, lang: 'th' | 'en'): string {
  if (!basePath) return '';
  if (lang === 'en' && /\.mp3$/i.test(basePath)) {
    return basePath.replace(/\.mp3$/i, '.en.mp3');
  }
  return basePath;
}

function textOf(el: Element | null): string {
  return (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** One readable caption: the first sentences of the screen, capped for two lines. */
function trimCaption(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 200) return clean;
  const window = clean.slice(0, 200);
  const cut = Math.max(window.lastIndexOf('. '), window.lastIndexOf('? '), window.lastIndexOf('! '), window.lastIndexOf(' — '));
  return cut > 80 ? window.slice(0, cut + 1) : `${window.trimEnd()}…`;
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
      const pairedVisual = current.length > 0 && current[current.length - 1].hasAttribute('data-slide-visual')
        ? current.pop()!
        : null;
      push(current, currentTitle);
      const heading = block.querySelector('h2, h3, h4');
      groups.push({
        elements: pairedVisual ? [pairedVisual, block] : [block],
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

function secondsFor(group: Group): number {
  if (typeof group.seconds === 'number' && group.seconds > 0) return group.seconds;
  const raw = group.caption.length / CHARS_PER_SECOND;
  return Math.max(MIN_SLIDE_SECONDS, Math.min(MAX_SLIDE_SECONDS, Math.round(raw)));
}

function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

declare global {
  interface Window {
    __doeDeckInit?: boolean;
  }
}

export async function initDeck() {
  if (window.__doeDeckInit) return;
  const deck = document.querySelector<HTMLElement>('[data-deck]');
  if (!deck) return;
  window.__doeDeckInit = true;
  document.querySelectorAll('#lesson-player').forEach((el) => el.remove());

  const lessonId = deck.dataset.deck ?? '';
  const groups = buildGroups(deck);
  if (groups.length < 2) return;

  const lessonTitle = textOf(document.querySelector('h1')).replace(/^[\d.]+\s*/, '');

  /* The written narration drives the captions and the estimated length; when a
     lesson has no script yet the player falls back to the screen text. */
  let hasScript = false;
  const scriptId = lessonId.replace(/^d(?=\d)/, '');
  const loader = Object.entries(NARRATION).find(([path]) => path.endsWith(`/${scriptId}.json`));
  if (loader) {
    try {
      const mod = await loader[1]();
      const screens = mod.default.screens ?? [];
      if (screens.length === groups.length) {
        screens.forEach((entry, i) => {
          const group = groups[i];
          if (!group) return;
          group.caption = entry.displayScriptTh;
          group.captionEn = entry.enReference ?? '';
          group.seconds = entry.seconds;
          group.audio = entry.audioFile;
        });
        hasScript = true;
      }
    } catch {
      hasScript = false;
    }
  }
  const lessonNumber = textOf(deck.querySelector('nav[aria-label="เส้นทาง"] span:nth-child(3)')).replace(/^บท\s*/, '');
  const codeKey = lessonId || lessonNumber;
  const baseDocumentTitle = document.title;
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

  /* ------------------------------------------------------------- player UI */
  const player = document.createElement('header');
  player.id = 'lesson-player';
  player.className = 'lp no-print';
  player.setAttribute('aria-label', 'เครื่องเล่นบทเรียน');
  player.innerHTML = `
    <div class="lp-head">
      <div class="lp-inner">
        <a class="lp-brand" href="${base}">DOE <span>for Manufacturing</span></a>
        <span class="lp-sep" aria-hidden="true">|</span>
        <span class="lp-code" data-lp-code></span>
        <span class="lp-title" data-lp-title></span>
        <span class="lp-hint" data-lp-nosound>${hasScript ? 'บทบรรยายพร้อม · ยังไม่มีไฟล์เสียง' : 'ยังไม่มีไฟล์เสียง'}</span>
        <div class="lp-spacer"></div>
        <div class="lp-progress" role="group" aria-label="ความคืบหน้าของบทเรียน">
          <div class="lp-progress-track"><div class="lp-progress-fill" data-lp-fill></div></div>
          <span class="lp-progress-count"><span data-lp-count>1 / 1</span></span>
        </div>
        <button type="button" class="lp-btn" data-lp-toc aria-expanded="false">☰ สารบัญ</button>
        <button type="button" class="lp-btn" data-lp-res aria-expanded="false">Resources</button>
      </div>
    </div>

    <div class="lp-controls">
      <div class="lp-inner lp-controls-inner">
        <div class="lp-left-group">
          <button type="button" class="lp-play" data-lp-play aria-label="เล่นเสียงบรรยาย">
            <span data-lp-icon>▶</span>
          </button>
          <span class="lp-listen-chip">
            <span class="lp-listen-label">ฟัง</span>
            <span class="lp-dur" data-lp-dur>(6 sec)</span>
          </span>
          <span class="lp-divider" aria-hidden="true"></span>
          <div class="lp-vol-box">
            <button type="button" class="lp-mute" data-lp-mute aria-label="ปิดเสียง">🔊</button>
            <input type="range" class="lp-vol" data-lp-vol min="0" max="100" step="5" value="100" aria-label="ระดับเสียง" />
            <span class="lp-volnum" data-lp-volnum>100%</span>
          </div>
        </div>
        <span class="lp-divider lp-divider-mid" aria-hidden="true"></span>
        <div class="lp-right-group">
          <button type="button" class="lp-pill lp-pill-auto" data-lp-auto aria-pressed="true">Auto ON</button>
          <button type="button" class="lp-pill" data-lp-speed aria-label="ความเร็วการเล่น">1x</button>
          <button type="button" class="lp-pill lp-pill-lang" data-lp-lang aria-pressed="false" aria-label="สลับภาษาคำบรรยาย">TH</button>
          <button type="button" class="lp-pill lp-pill-cc" data-lp-cc aria-pressed="true">CC ON</button>
        </div>
      </div>
    </div>

    <div class="lp-seek">
      <div class="lp-inner lp-seek-inner">
        <button type="button" class="lp-mini" data-lp-back aria-label="ถอยหลัง 10 วินาที">-10s</button>
        <input type="range" class="lp-range" data-lp-range min="0" max="1000" value="0" aria-label="ตำแหน่งการบรรยาย" />
        <button type="button" class="lp-mini" data-lp-fwd aria-label="เดินหน้า 10 วินาที">+10s</button>
        <span class="lp-time" data-lp-time>0:00 / 0:06</span>
        <button type="button" class="lp-mini lp-restart" data-lp-restart aria-label="เริ่มใหม่">↺ เริ่มใหม่</button>
      </div>
    </div>

    <div class="lp-cc" data-lp-ccbox>
      <div class="lp-inner">
        <p class="lp-cc-text" data-lp-cctext aria-live="polite"></p>
      </div>
    </div>

    <div class="lp-panel" data-panel-toc hidden>
      <div class="lp-inner lp-panel-inner">
        <div class="lp-panel-col">
          <p class="lp-panel-title">หน้าย่อยของบทนี้ (${groups.length})</p>
          <ol class="lp-toc" data-lp-toc-list></ol>
        </div>
        <div class="lp-panel-col">
          <p class="lp-panel-title">หลักสูตร</p>
          <ul class="lp-links">
            <li><a href="${base}">หน้าแรก</a></li>
            <li><a href="${base}path/">แผนการเรียน 17 บท</a></li>
            <li><a href="${base}glossary/">คำศัพท์ 30 คำ</a></li>
            <li><a href="${base}certificate/">ใบประกาศ</a></li>
          </ul>
        </div>
      </div>
    </div>

    <div class="lp-panel" data-panel-res hidden>
      <div class="lp-inner lp-panel-inner">
        <div class="lp-panel-col">
          <p class="lp-panel-title">เครื่องมือใช้บ่อย</p>
          <ul class="lp-links">
            <li><a href="${base}plan-sheet/">ใบวางแผน DOE (A4 พิมพ์ได้)</a></li>
            <li><a href="${base}cheatsheet/">ใบสรุป DOE หนึ่งหน้า (A4 พิมพ์ได้)</a></li>
            <li><a href="${base}line-checklist/">เช็กลิสต์ก่อนเริ่ม DOE บนไลน์จริง</a></li>
            <li><a href="${base}downloads/DOE_workbook.xlsx">สมุด Excel ตัวอย่าง (ใช้สูตร)</a></li>
            <li><a href="${base}glossary/">คำศัพท์และตัวย่อ</a></li>
            <li><a href="${base}certificate/">ใบประกาศจบหลักสูตร</a></li>
            <li><a href="${base}path/">ลำดับการเรียนที่แนะนำ</a></li>
          </ul>
        </div>
        <div class="lp-panel-col">
          <p class="lp-panel-title">ปุ่มลัด</p>
          <ul class="lp-links">
            <li>← → เปลี่ยนหน้า</li>
            <li>PageUp / PageDown เปลี่ยนหน้า</li>
            <li>Home / End ไปหน้าแรก–หน้าสุดท้าย</li>
            <li>ลิงก์ <code>#s3</code> เปิดตรงหน้าที่ต้องการได้</li>
          </ul>
        </div>
      </div>
    </div>
  `.trim();
  const mainEl = document.querySelector<HTMLElement>('main#main');
  const frame = document.createElement('div');
  frame.className = 'deck-frame';
  const stage = document.createElement('div');
  stage.className = 'deck-stage';
  const audio = document.createElement('audio');
  audio.setAttribute('data-slide-audio', '1');
  audio.preload = 'metadata';
  audio.hidden = true;
  player.appendChild(audio);
  stage.append(player);
  if (mainEl) stage.append(mainEl);
  frame.append(stage);
  document.body.prepend(frame);
  document.body.classList.add('deck-active');

  // Fixed 1280x720 training stage: the same screen on every window size.
  const fitStage = () => {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = `scale(${scale})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  const $ = <T extends HTMLElement>(sel: string) => player.querySelector<T>(sel)!;
  const playButton = $<HTMLButtonElement>('[data-lp-play]');
  const icon = $<HTMLElement>('[data-lp-icon]');
  const durEl = $<HTMLElement>('[data-lp-dur]');
  const codeEl = $<HTMLElement>('[data-lp-code]');
  const titleEl = $<HTMLElement>('[data-lp-title]');
  const noSound = $<HTMLElement>('[data-lp-nosound]');
  const progressFill = $<HTMLElement>('[data-lp-fill]');
  const countEl = $<HTMLElement>('[data-lp-count]');
  const tocBtn = $<HTMLButtonElement>('[data-lp-toc]');
  const resBtn = $<HTMLButtonElement>('[data-lp-res]');
  const tocPanel = $<HTMLElement>('[data-panel-toc]');
  const resPanel = $<HTMLElement>('[data-panel-res]');
  const tocList = $<HTMLElement>('[data-lp-toc-list]');
  const muteBtn = $<HTMLButtonElement>('[data-lp-mute]');
  const volRange = $<HTMLInputElement>('[data-lp-vol]');
  const volNum = $<HTMLElement>('[data-lp-volnum]');
  const autoBtn = $<HTMLButtonElement>('[data-lp-auto]');
  const speedBtn = $<HTMLButtonElement>('[data-lp-speed]');
  const langBtn = $<HTMLButtonElement>('[data-lp-lang]');
  const ccBtn = $<HTMLButtonElement>('[data-lp-cc]');
  const backBtn = $<HTMLButtonElement>('[data-lp-back]');
  const fwdBtn = $<HTMLButtonElement>('[data-lp-fwd]');
  const restartBtn = $<HTMLButtonElement>('[data-lp-restart]');
  const range = $<HTMLInputElement>('[data-lp-range]');
  const timeEl = $<HTMLElement>('[data-lp-time]');
  const ccBox = $<HTMLElement>('[data-lp-ccbox]');
  const ccText = $<HTMLElement>('[data-lp-cctext]');

  /* ---------------------------------------------------------------- state */
  const saved = JSON.parse(localStorage.getItem(PLAYER_KEY) ?? '{}') as {
    volume?: number;
    muted?: boolean;
    auto?: boolean;
    speed?: number;
    captionLang?: 'th' | 'en';
    cc?: boolean;
  };

  let volume = typeof saved.volume === 'number' ? saved.volume : 100;
  let muted = saved.muted === true;
  let auto = saved.auto !== false;
  let speed = typeof saved.speed === 'number' ? saved.speed : 1;
  let captionLang: 'th' | 'en' = saved.captionLang === 'en' ? 'en' : 'th';
  let cc = saved.cc !== false;
  let playing = false;
  let elapsed = 0;
  let loadedAudio = '';
  let audioFailed = false;
  let advancing = false;
  let enFallback = false;
  let playIntent = 0;
  let pendingResumePlay = false;

  const pathMatch = location.pathname.match(/\/(\d+)\/?$/);
  const pathSlide = pathMatch ? Number(pathMatch[1]) : NaN;
  const stored = Number(localStorage.getItem(POS_KEY(lessonId)) ?? '');
  let index = 0;
  if (Number.isFinite(pathSlide)) {
    index = pathSlide >= 1 && pathSlide <= groups.length ? pathSlide - 1 : 0;
  } else {
    const hash = Number(location.hash.replace('#s', ''));
    if (Number.isFinite(hash) && hash >= 1 && hash <= groups.length) index = hash - 1;
  }

  function effectiveAudioLang(): 'th' | 'en' {
    return captionLang === 'en' && !enFallback ? 'en' : 'th';
  }

  function hasAudioForCurrent(): boolean {
    return Boolean(groups[index]?.audio?.trim()) && !audioFailed;
  }

  function hasLoadedAudioDuration(): boolean {
    return hasAudioForCurrent() && Number.isFinite(audio.duration) && audio.duration > 0;
  }

  function applyAudioSettings() {
    audio.volume = Math.max(0, Math.min(1, volume / 100));
    audio.muted = muted;
    audio.playbackRate = speed;
  }

  function playCurrentAudio() {
    if (!hasAudioForCurrent()) return;
    applyAudioSettings();
    if (audio.readyState >= 1 && Math.abs(audio.currentTime - elapsed) > 0.25) {
      try {
        audio.currentTime = elapsed;
      } catch {
        /* ignore */
      }
    }
    const intent = ++playIntent;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        if (playIntent !== intent || !playing) return;
        if (err instanceof Error && err.name === 'AbortError') return;
        if (err instanceof Error && err.name === 'NotAllowedError') {
          stop();
          return;
        }
        audioFailed = true;
      });
    }
  }

  function syncAudioSource(options: { keepPlaying?: boolean; forceReload?: boolean } = {}) {
    const raw = groups[index]?.audio?.trim() ?? '';
    if (!raw) {
      if (loadedAudio) {
        playIntent++;
        pendingResumePlay = false;
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        loadedAudio = '';
      }
      audioFailed = false;
      return;
    }
    const targetSrc = withBase(deriveAudioPath(raw, effectiveAudioLang()));
    if (loadedAudio !== targetSrc || options.forceReload) {
      playIntent++;
      loadedAudio = targetSrc;
      audioFailed = false;
      pendingResumePlay = Boolean(options.keepPlaying);
      audio.pause();
      audio.src = targetSrc;
      audio.currentTime = 0;
      elapsed = 0;
      applyAudioSettings();
      audio.load();
    }
  }

  const duration = () => (hasLoadedAudioDuration() ? audio.duration : secondsFor(groups[index]!));

  let slidesRead = Math.min(groups.length, getSlidesRead(lessonId));

  function persist() {
    localStorage.setItem(
      PLAYER_KEY,
      JSON.stringify({ volume, muted, auto, speed, captionLang, cc }),
    );
  }

  /* --------------------------------------------------------------- render */
  function paintControls() {
    const total = duration();
    const hasScreenAudio = Boolean(groups[index]?.audio?.trim());
    noSound.hidden = hasScreenAudio;
    if (!hasScreenAudio) noSound.textContent = 'ยังไม่มีไฟล์เสียง';
    icon.textContent = playing ? '❚❚' : '▶';
    playButton.setAttribute('aria-label', playing ? 'หยุดเสียงบรรยาย' : 'เล่นเสียงบรรยาย');
    playButton.classList.toggle('is-playing', playing);
    durEl.textContent = `(${Math.round(total)} sec)`;
    range.value = String(Math.round((elapsed / total) * 1000));
    timeEl.textContent = `${clock(elapsed)} / ${clock(total)}`;
    const screenCode = formatDoeScreenCode(codeKey, index + 1);
    codeEl.textContent = formatDoeHeaderCode(codeKey, index + 1);
    const screenTitle = groups[index]?.title ?? lessonTitle;
    titleEl.textContent = screenTitle;
    titleEl.title = groups[index]?.title ?? '';
    document.title = screenTitle ? `${screenCode} — ${screenTitle}` : `${screenCode} — ${baseDocumentTitle}`;
    countEl.textContent = `${index + 1} / ${groups.length} ( ${slidesRead} อ่านแล้ว)`;
    progressFill.style.width = `${((index + 1) / groups.length) * 100}%`;
    volNum.textContent = `${muted ? 0 : volume}%`;
    volRange.value = String(muted ? 0 : volume);
    muteBtn.textContent = muted || volume === 0 ? '🔇' : '🔊';
    autoBtn.textContent = auto ? 'Auto ON' : 'Auto OFF';
    autoBtn.setAttribute('aria-pressed', String(auto));
    speedBtn.textContent = `${speed}x`;
    const enCaption = groups[index]?.captionEn?.trim() ?? '';
    langBtn.textContent = captionLang.toUpperCase();
    langBtn.setAttribute('aria-pressed', String(captionLang === 'en'));
    langBtn.title =
      captionLang === 'en' && !enCaption
        ? 'ยังไม่มีบทอังกฤษของหน้านี้'
        : captionLang === 'en'
          ? 'กำลังแสดงคำบรรยายภาษาอังกฤษ'
          : 'สลับเป็นคำบรรยายภาษาอังกฤษ';
    ccBtn.textContent = cc ? 'CC ON' : 'CC OFF';
    ccBtn.setAttribute('aria-pressed', String(cc));
    ccBox.hidden = !cc;
    const activeCaption = captionLang === 'en' && enCaption ? enCaption : (groups[index]?.caption ?? '');
    ccText.textContent = activeCaption;
    ccText.parentElement?.parentElement?.classList.toggle('lp-cc-empty', !activeCaption);
    [...tocList.children].forEach((li, i) => {
      li.classList.toggle('is-current', i === index);
      const btn = li.querySelector('button');
      if (btn) btn.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
    updateCueSteps(total);
  }

  function ensureCueStyles() {
    if (document.getElementById('doe-cue-styles')) return;
    const style = document.createElement('style');
    style.id = 'doe-cue-styles';
    style.textContent = `
      [data-cue-at][data-cue-step] [data-cue] {
        opacity: 0.38;
        transition: opacity 0.2s ease, stroke-width 0.2s ease, filter 0.2s ease;
      }
      [data-cue-at][data-cue-step="1"] [data-cue="1"],
      [data-cue-at][data-cue-step="2"] [data-cue="2"],
      [data-cue-at][data-cue-step="3"] [data-cue="3"],
      [data-cue-at][data-cue-step="4"] [data-cue="4"],
      [data-cue-at][data-cue-step="5"] [data-cue="5"],
      [data-cue-at][data-cue-step="6"] [data-cue="6"],
      [data-cue-at][data-cue-step="7"] [data-cue="7"],
      [data-cue-at][data-cue-step="8"] [data-cue="8"],
      [data-cue-at][data-cue-step="9"] [data-cue="9"],
      [data-cue-at][data-cue-step="10"] [data-cue="10"] {
        opacity: 1;
        filter: drop-shadow(0 0 6px rgba(37, 99, 235, 0.35));
      }
      @media (prefers-reduced-motion: reduce) {
        [data-cue-at][data-cue-step] [data-cue] {
          transition: none;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function updateCueSteps(total: number) {
    ensureCueStyles();
    const isCueActive = playing || elapsed > 0;
    const ratio = total > 0 ? Math.min(1, Math.max(0, elapsed / total)) : 0;
    const currentGroup = groups[index];
    if (!currentGroup) return;

    for (const el of currentGroup.elements) {
      const roots: HTMLElement[] = [];
      if (el.hasAttribute('data-cue-at')) roots.push(el);
      el.querySelectorAll<HTMLElement>('[data-cue-at]').forEach((r) => roots.push(r));

      for (const root of roots) {
        if (!isCueActive) {
          root.removeAttribute('data-cue-step');
          continue;
        }
        const raw = root.getAttribute('data-cue-at') ?? '';
        const thresholds = raw
          .split(',')
          .map((s) => Number(s.trim()))
          .filter((n) => Number.isFinite(n));
        let step = 0;
        for (let i = 0; i < thresholds.length; i++) {
          if (ratio >= thresholds[i]!) step = i + 1;
        }
        if (step > 0) {
          root.setAttribute('data-cue-step', String(step));
        } else {
          root.removeAttribute('data-cue-step');
        }
      }
    }
  }

  function paintSlides() {
    deck!.classList.add('deck-on');
    groups.forEach((group, i) => {
      const active = i === index;
      for (const el of group.elements) {
        if (active) {
          el.hidden = false;
          el.removeAttribute('aria-hidden');
          el.setAttribute('data-deck-reveal', '');
        } else {
          el.hidden = true;
          el.setAttribute('aria-hidden', 'true');
          el.removeAttribute('data-deck-reveal');
        }
      }
    });
  }

  function paint() {
    syncAudioSource();
    paintSlides();
    paintControls();
    fitStage();
    document.body.style.paddingTop = '0px';
  }

  /* ------------------------------------------------------------- playback */
  let raf = 0;
  let last = 0;

  function finishScreen() {
    if (advancing) return;
    advancing = true;
    if (auto && index < groups.length - 1) {
      go(index + 1, { keepPlaying: true });
    } else {
      stop();
    }
  }

  function tick(now: number) {
    if (!playing) return;
    const dt = last ? (now - last) / 1000 : 0;
    last = now;
    const total = duration();
    const useAudioClock = hasLoadedAudioDuration() && !audio.paused;
    if (useAudioClock) {
      elapsed = Math.min(total, audio.currentTime);
    } else if (!hasAudioForCurrent() || audioFailed) {
      elapsed = Math.min(total, elapsed + dt * speed);
    } else if (audio.currentTime > 0) {
      elapsed = Math.min(total, audio.currentTime);
    }
    paintControls();
    if (useAudioClock) {
      if (audio.ended) {
        finishScreen();
        return;
      }
    } else if (!hasAudioForCurrent() || audioFailed) {
      if (elapsed >= total) {
        finishScreen();
        return;
      }
    }
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (playing) return;
    advancing = false;
    if (elapsed >= duration()) {
      elapsed = 0;
      if (hasAudioForCurrent() && audio.readyState >= 1) {
        try {
          audio.currentTime = 0;
        } catch {
          /* ignore */
        }
      }
    }
    playing = true;
    last = 0;
    if (hasAudioForCurrent()) {
      pendingResumePlay = false;
      playCurrentAudio();
    }
    paintControls();
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    playIntent++;
    pendingResumePlay = false;
    playing = false;
    cancelAnimationFrame(raf);
    raf = 0;
    if (!audio.paused) audio.pause();
    paintControls();
  }

  function seekTo(seconds: number) {
    const total = duration();
    const clamped = Math.max(0, Math.min(total, seconds));
    elapsed = clamped;
    if (hasAudioForCurrent() && audio.readyState >= 1) {
      try {
        audio.currentTime = clamped;
      } catch {
        /* ignore */
      }
    }
    paintControls();
  }

  function slideUrlFor(slideNum: number): string {
    const p = location.pathname;
    if (/\/\d+\/?$/.test(p)) return p.replace(/\/\d+\/?$/, `/${slideNum}/`);
    return `${p.endsWith('/') ? p : `${p}/`}${slideNum}/`;
  }

  function go(next: number, options: { keepPlaying?: boolean; fromPopState?: boolean } = {}) {
    const clamped = Math.max(0, Math.min(groups.length - 1, next));
    if (clamped === index) return;
    const shouldContinue = Boolean(options.keepPlaying);
    playIntent++;
    pendingResumePlay = false;
    enFallback = false;
    cancelAnimationFrame(raf);
    raf = 0;
    audio.pause();
    playing = false;
    advancing = false;
    index = clamped;
    slidesRead = recordSlidesRead(lessonId, index, groups.length);
    elapsed = 0;
    localStorage.setItem(POS_KEY(lessonId), String(index + 1));
    if (!options.fromPopState) {
      history.pushState({ slide: index + 1 }, '', slideUrlFor(index + 1));
    }
    paint();
    window.scrollTo({
      top: 0,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
    if (shouldContinue) start();
    else paintControls();
  }

  function setPanel(which: 'toc' | 'res' | null) {
    const openToc = which === 'toc';
    const openRes = which === 'res';
    tocPanel.hidden = !openToc;
    resPanel.hidden = !openRes;
    tocBtn.setAttribute('aria-expanded', String(openToc));
    resBtn.setAttribute('aria-expanded', String(openRes));
    tocBtn.classList.toggle('is-open', openToc);
    resBtn.classList.toggle('is-open', openRes);
    fitStage();
    document.body.style.paddingTop = '0px';
  }

  /* ----------------------------------------------------------- contents */
  groups.forEach((group, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = `<span class="lp-toc-num">${formatDoeScreenCode(codeKey, i + 1)}</span><span>${group.title || 'หน้า ' + (i + 1)}</span>`;
    btn.addEventListener('click', () => {
      setPanel(null);
      go(i);
    });
    li.appendChild(btn);
    tocList.appendChild(li);
  });

  /* --------------------------------------------------------------- events */
  audio.addEventListener('loadedmetadata', () => {
    if (
      captionLang === 'en' &&
      !enFallback &&
      Number.isFinite(audio.duration) &&
      audio.duration > 0 &&
      audio.duration < MIN_VALID_EN_DURATION_SEC
    ) {
      enFallback = true;
      syncAudioSource({ keepPlaying: playing || pendingResumePlay });
      paintControls();
      return;
    }
    if (pendingResumePlay && playing && audio.paused) {
      pendingResumePlay = false;
      playCurrentAudio();
    }
    paintControls();
  });
  audio.addEventListener('durationchange', () => paintControls());
  audio.addEventListener('ended', () => {
    if (!playing) return;
    elapsed = duration();
    paintControls();
    finishScreen();
  });
  audio.addEventListener('error', () => {
    if (!loadedAudio) return;
    const raw = groups[index]?.audio?.trim() ?? '';
    if (captionLang === 'en' && !enFallback && raw) {
      enFallback = true;
      syncAudioSource({ keepPlaying: playing || pendingResumePlay });
      paintControls();
      return;
    }
    pendingResumePlay = false;
    audioFailed = true;
  });

  playButton.addEventListener('click', () => (playing ? stop() : start()));
  backBtn.addEventListener('click', () => {
    seekTo(elapsed - 10);
  });
  fwdBtn.addEventListener('click', () => {
    seekTo(elapsed + 10);
  });
  restartBtn.addEventListener('click', () => {
    seekTo(0);
    if (!playing) start();
    else if (hasAudioForCurrent() && audio.paused) {
      playCurrentAudio();
    }
  });
  range.addEventListener('input', () => {
    seekTo((Number(range.value) / 1000) * duration());
  });
  volRange.addEventListener('input', () => {
    volume = Number(volRange.value);
    muted = volume === 0;
    applyAudioSettings();
    persist();
    paintControls();
  });
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    if (!muted && volume === 0) volume = 60;
    applyAudioSettings();
    persist();
    paintControls();
  });
  autoBtn.addEventListener('click', () => {
    auto = !auto;
    persist();
    paintControls();
  });
  speedBtn.addEventListener('click', () => {
    speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length] ?? 1;
    applyAudioSettings();
    persist();
    paintControls();
  });
  langBtn.addEventListener('click', () => {
    const wasPlaying = playing;
    captionLang = captionLang === 'th' ? 'en' : 'th';
    enFallback = false;
    persist();
    syncAudioSource({ keepPlaying: wasPlaying, forceReload: true });
    if (wasPlaying && !raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
    paintControls();
  });
  ccBtn.addEventListener('click', () => {
    cc = !cc;
    persist();
    paintControls();
  });
  tocBtn.addEventListener('click', () => setPanel(tocPanel.hidden ? 'toc' : null));
  resBtn.addEventListener('click', () => setPanel(resPanel.hidden ? 'res' : null));

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    if (event.key === 'Escape') {
      setPanel(null);
      return;
    }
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

  window.addEventListener('popstate', () => {
    const m = location.pathname.match(/\/(\d+)\/?$/);
    const target = m ? Number(m[1]) : 1;
    const nextIdx = target >= 1 && target <= groups.length ? target - 1 : 0;
    go(nextIdx, { fromPopState: true });
  });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(paint, 150);
  });

  paint();
  setPanel(null);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDeck, { once: true });
} else {
  initDeck();
}
