// ==UserScript==
// @name         내 유튜브
// @namespace    https://rrhwoddl.github.io/my-tube/
// @description  실제 유튜브의 색, 배치, 메뉴를 바꿉니다. 계정과 추천은 그대로입니다.
// @version      1.0.0
// @match        https://www.youtube.com/*
// @run-at       document-start
// @inject-into  content
// @grant        none
// @noframes
// @updateURL    https://rrhwoddl.github.io/my-tube/my-youtube.user.js
// @downloadURL  https://rrhwoddl.github.io/my-tube/my-youtube.user.js
// ==/UserScript==

/* 이 스크립트는 화면 모양만 바꿉니다. 로그인 정보나 시청 기록을 읽거나 어디로도 보내지 않습니다. */
(function start() {
'use strict';
if (!document.documentElement) { new MutationObserver((m, o) => { if (document.documentElement) { o.disconnect(); start(); } }).observe(document, { childList: true }); return; }
if (window.top !== window || document.documentElement.dataset.mtLoaded) return;
const root = document.documentElement;
root.dataset.mtLoaded = '1';

/* ================= 설정 ================= */
const DEFAULTS = { on: true, theme: 'cinema', size: 'm', shorts: true, comments: true, related: true };
let set = { ...DEFAULTS };
try { set = { ...DEFAULTS, ...JSON.parse(localStorage.getItem('mytube.ui') || '{}') }; } catch (e) {}
const save = () => { try { localStorage.setItem('mytube.ui', JSON.stringify(set)); } catch (e) {} };

// 순서: 바탕, 카드, 글자, 흐린 글자, 선, 강조, 강조 위 글자, 제목 띠, 띠 글자
const THEMES = {
  cinema: { name: '영상관', light: ['#eef3f2', '#ffffff', '#10272a', '#52696b', '#cfdbd9', '#ffd23f', '#10272a', '#103034', '#ffd23f'], dark: ['#0b1a1c', '#152e31', '#e8f1ef', '#a3bab8', '#28464a', '#ffd23f', '#10272a', '#06100f', '#ffd23f'] },
  paper: { name: '흑백', light: ['#ffffff', '#f1f1f1', '#141414', '#5a5a5a', '#d9d9d9', '#141414', '#ffffff', '#141414', '#ffffff'], dark: ['#000000', '#1b1b1b', '#f5f5f5', '#adadad', '#333333', '#f5f5f5', '#000000', '#1b1b1b', '#ffffff'] },
  plum: { name: '자두', light: ['#f8f0f5', '#ffffff', '#37142b', '#755468', '#e2ccd9', '#a82468', '#ffffff', '#4a1739', '#ffc2de'], dark: ['#1c0b16', '#331628', '#fae9f2', '#caa6b9', '#512a42', '#ff8fc0', '#37142b', '#12060e', '#ffc2de'] },
  sea: { name: '바다', light: ['#e9f3fa', '#ffffff', '#0c2740', '#4b667d', '#c6dae8', '#0a64b0', '#ffffff', '#0c2f50', '#b7e2ff'], dark: ['#071624', '#112a40', '#e6f2fb', '#9db8cd', '#234460', '#7fcbff', '#0c2740', '#030b13', '#b7e2ff'] }
};
const KEYS = ['page', 'card', 'ink', 'soft', 'line', 'accent', 'on', 'stage', 'caption'];
const tokens = list => KEYS.map((k, i) => '--mt-' + k + ':' + list[i] + ';').join('');

/* ================= 스타일 ================= */
function css() {
  const t = THEMES[set.theme] || THEMES.cinema;
  const scope = 'html[data-mt], html[data-mt] [dark], html[data-mt] [system-icons], html[data-mt] [darker-dark-theme]';
  const v = (value, ...names) => names.map(n => n + ':var(--mt-' + value + ')!important;').join('');
  const min = { s: 230, m: 310, l: 430 }[set.size] || 310;
  const columns = Math.max(1, Math.floor((window.innerWidth - 48 + 16) / (min + 16)));
  return `
html[data-mt] { ${tokens(t.light)} }
html[data-mt][dark] { ${tokens(t.dark)} }
${scope} {
  ${v('page', '--yt-spec-base-background', '--yt-spec-general-background-a', '--yt-spec-general-background-b', '--yt-spec-general-background-c', '--yt-spec-brand-background-solid', '--yt-spec-brand-background-primary', '--yt-spec-brand-background-secondary', '--yt-spec-error-background', '--yt-spec-text-primary-inverse', '--yt-sys-color-baseline--base-background', '--yt-live-chat-background-color', '--yt-live-chat-action-panel-background-color')}
  ${v('card', '--yt-spec-raised-background', '--yt-spec-menu-background', '--yt-spec-additive-background', '--yt-spec-badge-chip-background', '--yt-sys-color-baseline--raised-background', '--yt-sys-color-baseline--menu-background', '--yt-sys-color-baseline--additive-background', '--ytd-searchbox-background', '--ytd-searchbox-legacy-button-color')}
  ${v('ink', '--yt-spec-text-primary', '--yt-spec-inverted-background', '--yt-spec-icon-active-other', '--yt-spec-icon-inactive', '--yt-spec-wordmark-text', '--yt-spec-selected-nav-text', '--yt-endpoint-color', '--yt-endpoint-visited-color', '--yt-sys-color-baseline--text-primary', '--yt-sys-color-baseline--wordmark-text', '--ytd-searchbox-text-color', '--yt-live-chat-primary-text-color', '--yt-saturated-text-primary')}
  ${v('soft', '--yt-spec-text-secondary', '--yt-sys-color-baseline--text-secondary', '--yt-live-chat-secondary-text-color', '--yt-saturated-text-secondary')}
  ${v('line', '--yt-spec-outline', '--yt-spec-10-percent-layer', '--yt-spec-button-chip-background-hover', '--yt-spec-touch-response', '--yt-spec-mono-tonal-hover', '--yt-sys-color-baseline--outline', '--yt-sys-color-baseline--outline-opaque', '--ytd-searchbox-border-color', '--ytd-searchbox-legacy-border-color', '--ytd-searchbox-legacy-button-border-color')}
  --yt-saturated-raised-background: var(--mt-card) !important;
  --yt-spec-brand-icon-active: var(--mt-ink) !important;
}
html[data-mt], html[data-mt] body, html[data-mt] ytd-app { background: var(--mt-page) !important; }
html[data-mt] body, html[data-mt] yt-formatted-string, html[data-mt] .ytAttributedStringHost, html[data-mt] h1, html[data-mt] h2, html[data-mt] h3, html[data-mt] input, html[data-mt] button {
  font-family: "Apple SD Gothic Neo", "Pretendard", "Noto Sans KR", -apple-system, system-ui, sans-serif !important;
}

/* 상단 */
html[data-mt] #background.ytd-masthead, html[data-mt] #container.ytd-masthead, html[data-mt] #frosted-glass { background: var(--mt-page) !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
html[data-mt] .ytSearchboxComponentInputBox { background: var(--mt-card) !important; border-color: var(--mt-line) !important; border-radius: 10px 0 0 10px !important; box-shadow: none !important; }
html[data-mt] .ytSearchboxComponentInput { color: var(--mt-ink) !important; }
html[data-mt] .ytSearchboxComponentSearchButton { background: var(--mt-accent) !important; border-color: var(--mt-accent) !important; color: var(--mt-on) !important; border-radius: 0 10px 10px 0 !important; }
html[data-mt] .ytSearchboxComponentSuggestionsContainer { background: var(--mt-card) !important; border-color: var(--mt-line) !important; }
html[data-mt] .ytSuggestionComponentSuggestion { color: var(--mt-ink) !important; }

/* 왼쪽 작은 메뉴 대신 아래쪽 메뉴를 씁니다 */
html[data-mt] ytd-mini-guide-renderer { display: none !important; }
html[data-mt] ytd-app[mini-guide-visible] ytd-page-manager.ytd-app { margin-left: 0 !important; }
html[data-mt] ytd-page-manager.ytd-app { padding-bottom: 84px; }
html[data-mt] ytd-app[is-shorts-page] ytd-page-manager.ytd-app, html[data-mt="shorts"] ytd-page-manager.ytd-app { padding-bottom: 0; }

/* 칩과 버튼 */
html[data-mt] .ytChipShapeActive { background: var(--mt-ink) !important; color: var(--mt-page) !important; }
html[data-mt] .ytChipShapeInactive { background: var(--mt-card) !important; color: var(--mt-ink) !important; }
html[data-mt] .ytChipShapeActive, html[data-mt] .ytChipShapeInactive { border-radius: 18px !important; }
html[data-mt] :is(.yt-spec-button-shape-next--mono.yt-spec-button-shape-next--filled, .ytSpecButtonShapeNextMono.ytSpecButtonShapeNextFilled) { background: var(--mt-accent) !important; color: var(--mt-on) !important; }
html[data-mt] :is(.yt-spec-button-shape-next--mono.yt-spec-button-shape-next--tonal, .ytSpecButtonShapeNextMono.ytSpecButtonShapeNextTonal) { background: var(--mt-card) !important; color: var(--mt-ink) !important; }

/* 영상 카드 */
html[data-mt] :is(ytd-browse[page-subtype="home"], ytd-browse[page-subtype="subscriptions"], ytd-browse[page-subtype="channels"]) ytd-rich-grid-renderer:not([is-shorts-grid]) > #contents {
  display: grid !important; grid-template-columns: repeat(${columns}, minmax(0, 1fr)) !important; grid-auto-flow: dense; gap: 26px 16px !important;
  width: 100% !important; max-width: none !important; margin: 0 !important; padding: 16px 24px 0 !important; box-sizing: border-box !important;
}
html[data-mt] :is(ytd-browse[page-subtype="home"], ytd-browse[page-subtype="subscriptions"], ytd-browse[page-subtype="channels"]) ytd-rich-grid-renderer:not([is-shorts-grid]) > #contents > * { grid-column: 1 / -1; min-width: 0; }
html[data-mt] :is(ytd-browse[page-subtype="home"], ytd-browse[page-subtype="subscriptions"], ytd-browse[page-subtype="channels"]) ytd-rich-grid-renderer:not([is-shorts-grid]) > #contents > ytd-rich-item-renderer { grid-column: auto; width: auto !important; max-width: none !important; margin: 0 !important; }
html[data-mt] :is(yt-thumbnail-view-model, ytd-thumbnail, ytd-thumbnail a.ytd-thumbnail) { border-radius: 14px !important; }
html[data-mt] .ytLockupMetadataViewModelTitle, html[data-mt] #video-title { color: var(--mt-ink) !important; font-weight: 700 !important; letter-spacing: -.01em; }
html[data-mt] .ytThumbnailOverlayProgressBarHostWatchedProgressBarSegment, html[data-mt] ytd-thumbnail-overlay-resume-playback-renderer #progress { background: var(--mt-accent) !important; }

/* 영상 보는 화면: 제목을 자막처럼 */
html[data-mt] #cinematics, html[data-mt] #cinematic-container { display: none !important; }
html[data-mt] ytd-watch-metadata #title { background: var(--mt-stage); border-radius: 14px; padding: 12px 16px; margin-top: 4px; }
html[data-mt] ytd-watch-metadata #title h1, html[data-mt] ytd-watch-metadata #title h1 * { color: var(--mt-caption) !important; }
html[data-mt] ytd-watch-metadata #description { background: var(--mt-card) !important; border-radius: 14px !important; }
html[data-mt] .ytp-play-progress, html[data-mt] .ytp-swatch-background-color { background: var(--mt-accent) !important; }

/* 숨기기 */
html[data-mt][data-mt-shorts="off"] :is(ytd-reel-shelf-renderer, grid-shelf-view-model:has(a[href^="/shorts/"]), ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts]), ytd-video-renderer:has(a[href^="/shorts/"]), ytd-guide-entry-renderer:has(a[href^="/shorts"])),
html[data-mt][data-mt-shorts="off"] :is(ytd-browse[page-subtype="home"], ytd-browse[page-subtype="subscriptions"]) ytd-rich-item-renderer:has(a[href^="/shorts/"]),
html[data-mt][data-mt-comments="off"] :is(ytd-comments#comments, #comment-teaser),
html[data-mt][data-mt-related="off"] ytd-watch-flexy #related { display: none !important; }
`;
}

const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props || {}); n.append(...kids); return n; };
// 유튜브는 innerHTML을 막아 두어서 아이콘을 하나씩 만듭니다
function icon(...paths) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  for (const d of paths) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.append(p); }
  return s;
}
const sheet = el('style', { id: 'mt-style' });
function pageKind() { const p = location.pathname; return p.startsWith('/shorts') ? 'shorts' : p === '/watch' ? 'watch' : 'page'; }
function apply() {
  if (set.on) {
    root.dataset.mt = pageKind();
    root.dataset.mtShorts = set.shorts ? 'on' : 'off';
    root.dataset.mtComments = set.comments ? 'on' : 'off';
    root.dataset.mtRelated = set.related ? 'on' : 'off';
    const text = css();
    if (sheet.textContent !== text) sheet.textContent = text;
    if (!sheet.isConnected) (document.head || root).append(sheet);
  } else {
    for (const k of ['mt', 'mtShorts', 'mtComments', 'mtRelated']) delete root.dataset[k];
    sheet.remove();
  }
  drawDock();
}

/* ================= 아래쪽 메뉴와 꾸미기 창 ================= */
const DOCK = `
:host { all: initial; }
* { box-sizing: border-box; }
.dock, .panel { font: 600 13px/1.4 "Apple SD Gothic Neo", "Noto Sans KR", -apple-system, system-ui, sans-serif; color: var(--ink); background: var(--card); border: 1px solid var(--line); }
.dock { position: fixed; z-index: 2100; left: 50%; bottom: calc(14px + env(safe-area-inset-bottom)); transform: translateX(-50%); display: flex; gap: 2px; padding: 5px; border-radius: 20px; box-shadow: 0 6px 24px rgba(0,0,0,.24); transition: transform .22s ease; }
.dock.away { transform: translate(-50%, calc(100% + 40px)); }
.dock.side { left: 12px; bottom: 50%; transform: translateY(50%); flex-direction: column; }
.dock a, .dock button { width: 72px; min-height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 4px; border: 0; border-radius: 15px; background: none; color: var(--soft); font: inherit; font-size: 12px; text-decoration: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.dock [aria-current], .dock [aria-expanded="true"] { background: var(--accent); color: var(--on); }
.dock.mini { left: auto; right: 14px; transform: none; }
.dock.mini.away { transform: none; }
svg { width: 23px; height: 23px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.panel { position: fixed; z-index: 2101; left: 50%; bottom: calc(92px + env(safe-area-inset-bottom)); transform: translateX(-50%); width: min(400px, calc(100vw - 32px)); max-height: calc(100vh - 130px); overflow-y: auto; padding: 16px; border-radius: 20px; box-shadow: 0 10px 40px rgba(0,0,0,.32); }
.panel.side { left: 104px; bottom: 50%; transform: translateY(50%); }
.panel.mini { left: auto; right: 14px; transform: none; }
.head { display: flex; align-items: center; justify-content: space-between; margin: -4px -6px 4px 0; }
h2 { margin: 0; font-size: 18px; } h3 { margin: 14px 0 8px; font-size: 14px; color: var(--soft); }
.x { width: 44px; height: 44px; display: grid; place-items: center; border: 0; background: none; color: inherit; cursor: pointer; }
.picks { display: flex; gap: 8px; }
.picks button { flex: 1; min-height: 48px; padding: 6px; border: 2px solid var(--line); border-radius: 12px; background: none; color: inherit; font: inherit; font-size: 14px; cursor: pointer; }
.picks button[aria-pressed="true"] { border-color: var(--ink); }
.swatch { display: flex; height: 22px; margin-bottom: 5px; border-radius: 6px; overflow: hidden; border: 1px solid var(--line); } .swatch i { flex: 1; }
label { display: flex; align-items: center; justify-content: space-between; min-height: 48px; border-top: 1px solid var(--line); font-size: 16px; cursor: pointer; }
input { appearance: none; -webkit-appearance: none; position: relative; width: 50px; height: 30px; margin: 0; border-radius: 15px; background: var(--soft); cursor: pointer; }
input::after { content: ""; position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform .15s; }
input:checked { background: #0b7a75; } input:checked::after { transform: translateX(20px); }
:focus-visible { outline: 3px solid #3aa6ff; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
@media (max-width: 480px) { .dock a, .dock button { width: 62px; } }
`;
const host = el('div', { id: 'mt-dock' });
const shadow = host.attachShadow({ mode: 'open' });
let open = false, away = false, full = false, holder = null;

const LINKS = [
  ['/', '홈', ['M4 11l8-7 8 7v9h-5v-6H9v6H4z'], p => p === '/'],
  ['/shorts/', '쇼츠', ['M9 3h6a2 2 0 012 2v14a2 2 0 01-2 2H9a2 2 0 01-2-2V5a2 2 0 012-2z', 'M11 9.500v5l3.500-2.500z'], p => p.startsWith('/shorts')],
  ['/feed/subscriptions', '구독', ['M12 4.500a4 4 0 100 8 4 4 0 000-8z', 'M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6z'], p => p === '/feed/subscriptions'],
  ['/feed/you', '보관함', ['M6 3.500h12v17l-6-4.500-6 4.500z'], p => p === '/feed/you' || p === '/feed/library' || p === '/feed/history' || p === '/feed/playlists']
];
// 유튜브 자체 메뉴를 대신 눌러 새로고침 없이 이동합니다. 메뉴를 못 찾으면 주소로 이동합니다.
function goTo(e, path) {
  if (e.metaKey || e.ctrlKey) return;
  e.preventDefault(); close();
  if (location.pathname === path) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const own = document.querySelector('ytd-mini-guide-entry-renderer a[href="' + path + '"], ytd-guide-entry-renderer a[href="' + path + '"]' + (path === '/' ? ', ytd-topbar-logo-renderer a#logo' : ''));
  const before = location.href;
  if (own) own.click();
  setTimeout(() => { if (location.href === before) location.assign(path); }, own ? 700 : 0);
}
const close = () => { open = false; drawDock(); };
function change(part) { Object.assign(set, part); save(); apply(); window.dispatchEvent(new Event('resize')); }

function drawDock() {
  const dark = root.hasAttribute('dark'), t = (THEMES[set.theme] || THEMES.cinema)[dark ? 'dark' : 'light'];
  const kind = pageKind(), place = !set.on ? 'mini' : kind === 'shorts' ? 'side' : '';
  KEYS.forEach((k, i) => host.style.setProperty('--' + k, t[i]));
  host.style.display = full ? 'none' : '';
  const tool = el('button', { type: 'button', onclick: () => { open = !open; drawDock(); if (open) shadow.querySelector('.panel .x').focus(); } }, icon('M4 7h9M19 7h1M4 17h1M11 17h9', 'M16 4.400a2.600 2.600 0 100 5.200 2.600 2.600 0 000-5.200z', 'M8 14.400a2.600 2.600 0 100 5.200 2.600 2.600 0 000-5.200z'), '꾸미기');
  tool.setAttribute('aria-expanded', open);
  const dock = el('nav', { className: 'dock ' + place + (away && !open ? ' away' : '') });
  dock.setAttribute('aria-label', '빠른 메뉴');
  if (set.on) for (const [path, name, paths, is] of LINKS) {
    if (path === '/shorts/' && !set.shorts) continue;
    const a = el('a', { href: path, onclick: e => goTo(e, path) }, icon(...paths), name);
    if (is(location.pathname) && !open) a.setAttribute('aria-current', 'page');
    dock.append(a);
  }
  dock.append(tool);
  shadow.replaceChildren(el('style', { textContent: DOCK }), dock, ...(open ? [panel(place, dark)] : []));
}
function panel(place, dark) {
  const redraw = (part, find) => { change(part); const n = shadow.querySelector(find); if (n) n.focus(); };
  const picks = (name, items, value, make) => el('div', { className: 'picks' }, ...items.map(([id, label]) => {
    const b = el('button', { type: 'button', id: 'p-' + name + '-' + id, onclick: () => redraw({ [name]: id }, '#p-' + name + '-' + id) }, ...(make ? [make(id)] : []), label);
    b.setAttribute('aria-pressed', id === value);
    return b;
  }));
  const toggle = (name, label) => el('label', {}, label, el('input', { type: 'checkbox', id: 't-' + name, checked: set[name], onchange: () => redraw({ [name]: !set[name] }, '#t-' + name) }));
  const swatch = id => { const c = THEMES[id][dark ? 'dark' : 'light']; return el('span', { className: 'swatch' }, ...[0, 7, 5].map(i => { const n = el('i'); n.style.background = c[i]; return n; })); };
  const p = el('div', { className: 'panel ' + place });
  p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', '꾸미기');
  const x = el('button', { type: 'button', className: 'x', onclick: close }, icon('M6 6l12 12M18 6L6 18')); x.setAttribute('aria-label', '닫기');
  p.append(el('div', { className: 'head' }, el('h2', { textContent: '꾸미기' }), x), toggle('on', '내 디자인 쓰기'));
  if (set.on) p.append(
    el('h3', { textContent: '색' }), picks('theme', Object.entries(THEMES).map(([id, x]) => [id, x.name]), set.theme, swatch),
    el('h3', { textContent: '영상 크기' }), picks('size', [['s', '작게'], ['m', '보통'], ['l', '크게']], set.size),
    el('h3', { textContent: '보이기' }), toggle('shorts', '쇼츠'), toggle('comments', '댓글'), toggle('related', '영상 옆 추천'));
  return p;
}

/* ================= 화면 변화 따라가기 ================= */
apply();                                         // 첫 화면이 그려지기 전에 색부터 적용
function mount() { if (document.body && !host.isConnected) document.body.append(host); if (set.on && !sheet.isConnected) (document.head || root).append(sheet); }
let path = location.pathname;
function check() {
  mount();
  const now = !!document.fullscreenElement || !!document.webkitFullscreenElement || !!document.querySelector('ytd-watch-flexy[fullscreen]');
  if (path !== location.pathname || now !== full) { path = location.pathname; full = now; away = false; apply(); }
}
document.addEventListener('DOMContentLoaded', check);
for (const name of ['yt-navigate-finish', 'yt-page-data-updated', 'fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(name, check);
window.addEventListener('popstate', check);
setInterval(check, 1000);
new MutationObserver(drawDock).observe(root, { attributes: true, attributeFilter: ['dark'] });
let last = 0;
window.addEventListener('scroll', () => {
  const y = window.scrollY, d = y - last;
  if (Math.abs(d) < 12) return;
  last = y;
  const next = d > 0 && y > 120;
  if (next !== away) { away = next; const n = shadow.querySelector('.dock'); if (n && !open && set.on && pageKind() !== 'shorts') n.classList.toggle('away', away); }
}, { passive: true });
let resizing;
window.addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(() => { if (set.on) { const t = css(); if (sheet.textContent !== t) sheet.textContent = t; } }, 150); });
document.addEventListener('pointerdown', e => { if (open && !e.composedPath().includes(host)) close(); }, true);
document.addEventListener('keydown', e => { if (open && e.key === 'Escape') close(); }, true);
})();
