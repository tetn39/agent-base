import './preview.css';
import { playground } from './playground.config';
import { connectPreview } from './bridge';

const projects = [
  { name: 'Brand refresh', category: 'ブランディング', status: '進行中', progress: 68, art: 'brand-art', initials: ['YK', 'AS'], date: '12月 08日', title: 'a new\nperspective.' },
  { name: 'Website redesign', category: 'Webデザイン', status: '進行中', progress: 42, art: 'web-art', initials: ['MN', 'YK'], date: '12月 12日', title: 'Make room\nfor better.' },
  { name: 'Mobile experience', category: 'プロダクト', status: 'レビュー', progress: 90, art: 'mobile-art', initials: ['AS', 'KT'], date: '12月 15日', title: 'Good things,\non the go.' },
];
let filter = 'all';
let query = '';
let currentView = 'projects';
const root = document.querySelector<HTMLDivElement>('#preview')!;
root.innerHTML = `<div class="product-shell">
  <aside class="product-sidebar"><a class="product-brand" href="#projects"><span class="forma-icon">f</span>forma<span class="brand-period">.</span></a><button class="team-switch"><span class="team-icon">S</span><span>Studio workspace<small>Pro plan</small></span><span class="chevrons">⌃<br>⌄</span></button><div class="nav-label">WORKSPACE</div><nav><button data-view="overview"><span>◫</span>概要</button><button data-view="projects" class="active"><span>▦</span>プロジェクト<small class="project-count">3</small></button><button data-view="tasks"><span>☑</span>マイタスク<span class="tiny-dot"></span></button><button data-view="members"><span>♧</span>メンバー</button></nav><div class="sidebar-bottom"><div class="upgrade-card"><span>✳</span><strong>アイデアを、もっと自由に。</strong><p>チームの可能性を広げよう。</p><button id="plan-button">プランを見る <span>↗</span></button></div><button class="profile" id="profile-button"><span class="avatar">Y</span><span>Yuki Tanaka<small>Personal account</small></span><span class="profile-menu">···</span></button></div></aside>
  <main class="product-main"><header class="product-topbar"><span>ワークスペース <span>/</span> <strong id="page-crumb">プロジェクト</strong></span><div><button class="notification-button" id="notifications" aria-label="通知">♧<i></i></button><span class="topbar-divider"></span><span class="avatar small">Y</span></div></header><div class="product-content"><div class="page-heading"><div><div class="product-eyebrow">LET’S MAKE SOMETHING GREAT</div><h1 id="page-title">プロジェクト<span class="heading-dot">.</span></h1><p id="page-description">アイデアをかたちに。チームと一緒に、次の一歩を。</p></div><button class="primary-button" id="new-project"><span>＋</span>新規プロジェクト</button></div><section class="stats" aria-label="プロジェクト概要"><article><span class="stat-icon">▦</span><div><p>すべてのプロジェクト</p><strong id="total-count">12</strong><span class="stat-change">↗ 2 <small>先月比</small></span></div></article><article><span class="stat-icon">◷</span><div><p>進行中</p><strong id="active-count">8</strong><span class="stat-caption">いいペースです</span></div></article><article><span class="stat-icon">✓</span><div><p>今月の完了</p><strong>4</strong><span class="stat-change">↗ 1 <small>先月比</small></span></div></article></section><div id="projects-view"><div class="project-toolbar"><div class="project-tabs" role="group" aria-label="プロジェクト絞り込み"><button data-filter="all" aria-pressed="true">すべて<span id="tab-count">3</span></button><button data-filter="進行中" aria-pressed="false">進行中</button><button data-filter="レビュー" aria-pressed="false">レビュー</button></div><label class="search"><span>⌕</span><input type="search" placeholder="プロジェクトを検索" aria-label="プロジェクトを検索"><kbd>⌕</kbd></label></div><div class="project-grid" id="project-grid"></div><div class="product-bottom"><span><i></i>すべての変更を保存しました</span><span>Designed for a little more focus. <b>✳</b></span></div></div><section id="alternate-view" hidden></section></div></main></div>
  <dialog id="project-dialog"><form id="project-form"><div class="dialog-eyebrow">A NEW BEGINNING</div><h2>新しいプロジェクト</h2><p>小さなアイデアから、はじめよう。</p><label>プロジェクト名<input name="projectName" required maxlength="60" placeholder="例：新しいブランドサイト" autocomplete="off"></label><label>カテゴリ<select name="category"><option>Webデザイン</option><option>ブランディング</option><option>プロダクト</option></select></label><div class="dialog-actions"><button type="button" class="secondary-button" id="cancel-project">キャンセル</button><button class="primary-button" type="submit">作成する</button></div></form></dialog>
  <dialog id="detail-dialog"><div id="detail-content"></div><button class="secondary-button" id="close-detail">閉じる</button></dialog><div class="product-toast" role="status" aria-live="polite"></div>`;

connectPreview({ groups: playground.groups });
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!); }
function renderProjects() {
  const visible = projects.map((project, index) => ({ ...project, index })).filter(project => (filter === 'all' || project.status === filter) && `${project.name} ${project.category}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  document.querySelector('#project-grid')!.innerHTML = visible.length ? visible.map(project => `<button class="project-card" data-project="${project.index}"><div class="project-art ${project.art}"><span class="art-label">${project.art === 'brand-art' ? 'STUDIO / 001' : project.art === 'web-art' ? 'A BETTER EVERYDAY' : 'FORMA MOBILE'}</span><strong>${escapeHtml(project.title).replace(/\n/g, '<br>')}</strong><span class="art-decoration"></span><span class="art-footer">${project.art === 'brand-art' ? 'BRAND STRATEGY & IDENTITY' : project.art === 'web-art' ? 'LESS, BUT BETTER. ↗' : 'TAKE YOUR IDEAS WITH YOU ↗'}</span></div><div class="card-content"><div class="card-category">${escapeHtml(project.category)}<span>···</span></div><h2>${escapeHtml(project.name)}</h2><div class="card-status"><span class="status-pill ${project.status === 'レビュー' ? 'review' : ''}"><i></i>${project.status}</span><span>${project.progress}%</span></div><div class="progress-track"><div style="width:${project.progress}%"></div></div><div class="card-footer"><span class="avatar-stack">${project.initials.map((name, index) => `<span class="mini-avatar tone-${index}">${name}</span>`).join('')}<span class="extra-member">+1</span></span><span class="due-date">◷ ${project.date}</span></div></div></button>`).join('') : '<div class="empty-state"><span>⌕</span><h2>プロジェクトが見つかりません</h2><p>検索ワードやフィルターを変えてみてください。</p></div>';
  document.querySelectorAll<HTMLButtonElement>('[data-project]').forEach(button => button.addEventListener('click', () => {
    const project = projects[Number(button.dataset.project)]!;
    showDetail(project.name, `<p>${escapeHtml(project.category)} · ${project.status}</p><p>進捗 ${project.progress}%</p><div class="progress-track"><div style="width:${project.progress}%"></div></div><p>期限：${project.date}</p><p>担当メンバー：${project.initials.join('、')}</p>`);
  }));
}
renderProjects();
document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter!;
  document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  renderProjects();
}));
document.querySelector<HTMLInputElement>('.search input')!.addEventListener('input', event => { query = (event.target as HTMLInputElement).value; renderProjects(); });
const dialog = document.querySelector<HTMLDialogElement>('#project-dialog')!;
document.querySelector('#new-project')!.addEventListener('click', () => dialog.showModal());
document.querySelector('#cancel-project')!.addEventListener('click', () => dialog.close());
document.querySelector<HTMLFormElement>('#project-form')!.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const data = new FormData(form);
  const name = String(data.get('projectName')).trim();
  if (!name) { form.querySelector('input')!.focus(); return; }
  projects.push({ name, category: String(data.get('category')), status: '進行中', progress: 0, art: 'brand-art', initials: ['YK'], date: '未設定', title: 'A fresh\nstart.' });
  document.querySelector('#total-count')!.textContent = String(12 + projects.length - 3);
  document.querySelector('#active-count')!.textContent = String(8 + projects.length - 3);
  document.querySelector('#tab-count')!.textContent = String(projects.length);
  document.querySelector('.project-count')!.textContent = String(projects.length);
  filter = 'all'; query = '';
  document.querySelector<HTMLInputElement>('.search input')!.value = '';
  document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.filter === 'all')));
  setView('projects'); renderProjects(); dialog.close(); form.reset(); toast('プロジェクトを作成しました（プレビュー内のみ）');
});
function showDetail(title: string, content: string) {
  document.querySelector('#detail-content')!.innerHTML = `<h2>${escapeHtml(title)}</h2>${content}`;
  document.querySelector<HTMLDialogElement>('#detail-dialog')!.showModal();
}
document.querySelector('#close-detail')!.addEventListener('click', () => document.querySelector<HTMLDialogElement>('#detail-dialog')!.close());
function setView(view: string) {
  currentView = view;
  const titles: Record<string, string> = { projects: 'プロジェクト', overview: '概要', tasks: 'マイタスク', members: 'メンバー' };
  document.querySelector('#page-crumb')!.textContent = titles[view];
  document.querySelector('#page-title')!.innerHTML = `${titles[view]}<span class="heading-dot">.</span>`;
  document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === currentView));
  document.querySelector<HTMLElement>('#projects-view')!.hidden = view !== 'projects';
  const alternate = document.querySelector<HTMLElement>('#alternate-view')!;
  alternate.hidden = view === 'projects';
  if (view === 'overview') alternate.innerHTML = '<div class="info-panel"><span class="panel-eyebrow">THIS MONTH</span><h2>いいアイデアが、育っています。</h2><p>4つのプロジェクトが完了。次のアイデアを、チームと一緒に。</p><div class="overview-bars"><i style="height:35%"></i><i style="height:52%"></i><i style="height:45%"></i><i style="height:72%"></i><i style="height:60%"></i><i style="height:88%"></i><i style="height:100%"></i></div></div>';
  if (view === 'tasks') {
    alternate.innerHTML = '<div class="info-panel"><h2>今日のフォーカス</h2><label class="task-row"><input type="checkbox">ブランドコンセプトを整理する<span>Brand refresh</span></label><label class="task-row"><input type="checkbox">トップページのデザインレビュー<span>Website redesign</span></label><label class="task-row"><input type="checkbox">プロトタイプをチームに共有する<span>Mobile experience</span></label></div>';
  }
  if (view === 'members') alternate.innerHTML = `<div class="info-panel"><h2>いいチームで、いいものを。</h2>${[['YK', 'Yuki Tanaka', 'Designer'], ['AS', 'Aoi Sato', 'Art Director'], ['MN', 'Mina Nakamura', 'Developer'], ['KT', 'Kei Takahashi', 'Designer']].map(([initials, name, role]) => `<div class="member-row"><span class="avatar">${initials}</span><strong>${name}</strong><span>${role}</span></div>`).join('')}</div>`;
}
document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.view!)));
document.querySelector('.product-brand')!.addEventListener('click', event => { event.preventDefault(); setView('projects'); });
document.querySelector('#plan-button')!.addEventListener('click', () => showDetail('Studio Pro', '<p>無制限のプロジェクト、チーム共有、自由なアイデア。</p><p>これはデザイン比較用のサンプルです。契約・課金は発生しません。</p>'));
document.querySelector('#profile-button')!.addEventListener('click', () => showDetail('Yuki Tanaka', '<p>Designer · Studio workspace</p><p>デザイン比較用のサンプルアカウントです。</p>'));
document.querySelector('.team-switch')!.addEventListener('click', () => showDetail('Studio workspace', '<p>このプレビューでは1つのサンプルワークスペースを表示しています。</p>'));
document.querySelector('#notifications')!.addEventListener('click', () => showDetail('通知', '<p>新しい通知はありません。</p>'));
let toastTimer: number;
function toast(message: string) {
  const element = document.querySelector('.product-toast')!;
  element.textContent = message; element.classList.add('visible');
  clearTimeout(toastTimer); toastTimer = window.setTimeout(() => element.classList.remove('visible'), 3500);
}
