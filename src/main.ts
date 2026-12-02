import './style.css';
import { playground } from './playground.config';
import { getDefaults, parseDesign, designParams, validateConfig, type ComparisonGroup, type ComparisonOption } from './design';

const icons = {
  desktop: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  link: '<path d="m10 13 4-4m-6 6-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 3 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/>',
  arrow: '<path d="M7 17 17 7M7 7h10v10"/>',
};
function icon(name: keyof typeof icons) { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`; }
validateConfig(playground);
const { groups, pages } = playground;
for (const page of pages) {
  if (!['http:', 'https:'].includes(new URL(page.url, location.href).protocol)) {
    throw new Error(`Preview URL must use HTTP(S): ${page.id}`);
  }
}
function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
}
function sample(group: ComparisonGroup, option: ComparisonOption) {
  const id = escapeHtml(option.id);
  switch (group.presentation) {
    case 'button': return `<span class="button-sample ${id}">Button</span>`;
    case 'color': return `<span class="swatch" style="--swatch:${escapeHtml(option.swatch ?? '#b8c3b0')}"></span>`;
    case 'type': return `<span class="shape-sample ${id}">Aa</span>`;
    case 'layout': return `<span class="layout-sample ${id}"><i></i><i></i><i></i><i></i></span>`;
    default: return '';
  }
}
let design = parseDesign(new URLSearchParams(location.search), groups);
let page = pages.find(item => item.id === new URLSearchParams(location.search).get('page')) ?? pages[0];
let device = new URLSearchParams(location.search).get('device') === 'mobile' ? 'mobile' : 'desktop';
document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <aside class="inspector">
    <a class="brand" href="/" aria-label="agent-base ホーム"><span class="brand-symbol">a<span>·</span></span>agent-base</a>
    <div class="controls">${groups.map(group => `
      <section class="control-section">
        <h2>${escapeHtml(group.label)}</h2>
        <div class="options ${group.presentation === 'layout' ? 'layout-options' : ''}" role="group" aria-label="${escapeHtml(group.label)}">
          ${group.options.map(option => `
            <button class="option ${group.presentation ? '' : 'text-option'}" data-key="${escapeHtml(group.id)}" data-value="${escapeHtml(option.id)}" aria-pressed="false">
              <span aria-hidden="true">${sample(group, option)}</span>
              <span class="option-name">${escapeHtml(option.label)}</span>
              <span class="check" aria-hidden="true">✓</span>
            </button>`).join('')}
        </div>
      </section>`).join('')}</div>
  </aside>
  <main class="workspace">
    <header class="workspace-header">
      <h1>デザイン比較</h1>
      ${pages.length > 1 ? `<select id="page-select" aria-label="比較するページ">${pages.map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.label)}</option>`).join('')}</select>` : ''}
    </header>
    <div class="preview-toolbar">
      <span class="preview-label" title="プレビューに接続中"><i></i>プレビュー</span>
      <div class="toolbar-actions">
        <div class="device-switch" role="group" aria-label="プレビュー幅">
          <button data-device="desktop" aria-label="デスクトップ" title="デスクトップ">${icon('desktop')}</button>
          <button data-device="mobile" aria-label="モバイル" title="モバイル">${icon('mobile')}</button>
        </div>
        <span class="toolbar-divider"></span>
        <button id="reset" class="icon-button" aria-label="初期設定に戻す" title="初期設定に戻す">${icon('reset')}</button>
        <a href="./preview.html" target="_blank" rel="noopener" id="open-preview" class="icon-button" aria-label="プレビューを別タブで開く" title="プレビューを別タブで開く">${icon('arrow')}</a>
        <button id="share" class="share-button" aria-label="設定のリンクをコピー" title="設定のリンクをコピー">${icon('link')}共有</button>
      </div>
    </div>
    <div class="preview-stage">
      <div class="browser-frame">
        <iframe id="live-preview" title="デザイン比較のライブプレビュー"></iframe>
      </div>
    </div>
  </main><div id="notification" role="status" aria-live="polite"></div>`;
const frame = document.querySelector<HTMLIFrameElement>('#live-preview')!;
function previewUrl() {
  const url = new URL(page.url, location.href);
  for (const [key, value] of Object.entries(design)) url.searchParams.set(key, value);
  return url;
}
function loadPage() {
  const label = document.querySelector<HTMLElement>('.preview-label')!;
  label.classList.remove('connected');
  label.title = 'プレビューに接続中。表示されない場合は対象サイトのiframe許可設定を確認してください';
  frame.src = previewUrl().href;
}
function sync() {
  document.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(button => {
    button.setAttribute('aria-pressed', String(design[button.dataset.key!] === button.dataset.value));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-device]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.device === device)));
  document.querySelector('.browser-frame')!.classList.toggle('is-mobile', device === 'mobile');
  const params = designParams(design);
  params.set('page', page.id);
  if (device === 'mobile') params.set('device', device);
  history.replaceState(null, '', `?${params}`);
  const select = document.querySelector<HTMLSelectElement>('#page-select');
  if (select) select.value = page.id;
  const target = previewUrl();
  document.querySelector<HTMLAnchorElement>('#open-preview')!.href = target.href;
  frame.contentWindow?.postMessage({ type: 'agent-base:design', design }, target.origin);
}
document.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(button => button.addEventListener('click', () => {
  design = parseDesign(new URLSearchParams({ ...design, [button.dataset.key!]: button.dataset.value! }), groups);
  sync();
}));
document.querySelectorAll<HTMLButtonElement>('[data-device]').forEach(button => button.addEventListener('click', () => { device = button.dataset.device!; sync(); }));
document.querySelector<HTMLSelectElement>('#page-select')?.addEventListener('change', event => {
  page = pages.find(item => item.id === (event.target as HTMLSelectElement).value)!;
  loadPage();
  sync();
});
window.addEventListener('message', event => {
  if (event.source !== frame.contentWindow || event.origin !== previewUrl().origin || event.data?.type !== 'agent-base:ready') return;
  const label = document.querySelector<HTMLElement>('.preview-label')!;
  label.classList.add('connected');
  label.title = 'プレビュー接続済み';
  sync();
});
let noticeTimer: number;
function notify(message: string) {
  const notice = document.querySelector('#notification')!;
  notice.textContent = message;
  notice.classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => notice.classList.remove('visible'), 3000);
}
document.querySelector('#reset')!.addEventListener('click', () => { design = getDefaults(groups); device = 'desktop'; sync(); notify('初期設定に戻しました'); });
document.querySelector('#share')!.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); notify('このデザインのリンクをコピーしました'); }
  catch { notify('コピーできませんでした。アドレスバーのURLを共有してください'); }
});
window.addEventListener('popstate', () => {
  const params = new URLSearchParams(location.search);
  design = parseDesign(params, groups);
  const nextPage = pages.find(item => item.id === params.get('page')) ?? pages[0];
  const changed = nextPage.id !== page.id;
  page = nextPage;
  device = params.get('device') === 'mobile' ? 'mobile' : 'desktop';
  if (changed) loadPage();
  sync();
});
frame.addEventListener('load', sync);
loadPage();
sync();
