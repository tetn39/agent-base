import './landing.css';
import { playground } from './playground.config';
import { connectPreview } from './bridge';

// The same connection works with any page markup or framework.
connectPreview({ groups: playground.groups });

document.querySelector<HTMLDivElement>('#landing')!.innerHTML = `
  <header class="site-header">
    <a class="site-logo" href="#">forma<span>®</span></a>
    <a class="nav-link" href="#work">制作事例 <span>↗</span></a>
  </header>
  <main>
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">INDEPENDENT DESIGN STUDIO</span>
        <h1>余白から、<br>可能性がひらく。</h1>
        <p>ブランドとプロダクトの、次のかたちを。<br>大切なことを見つめ、シンプルに届けます。</p>
        <button class="primary-button" id="contact">一緒につくる <span>↗</span></button>
      </div>
      <div class="hero-art" aria-hidden="true"><span class="art-caption">A NEW PERSPECTIVE</span><div class="sculpture"></div><span class="art-index">FORM / 001</span></div>
    </section>
    <section class="work" id="work">
      <div class="section-title"><h2>Selected work</h2><span>2025 — 2026</span></div>
      <div class="work-grid">
        <a href="#brand" class="work-card" data-work="brand"><div class="work-art brand-art"><span>mori.</span><i></i></div><div class="work-meta"><h3>Mori, a quieter everyday</h3><span>Brand identity ↗</span></div></a>
        <a href="#product" class="work-card" data-work="product"><div class="work-art product-art"><span>Less,<br>but better.</span><i></i></div><div class="work-meta"><h3>Objects with intention</h3><span>Digital experience ↗</span></div></a>
      </div>
    </section>
  </main>
  <footer class="site-footer"><span>© Forma Studio 2026</span><span>Thoughtfully made.</span></footer>
  <dialog id="contact-dialog"><form method="dialog"><button class="close-dialog" aria-label="閉じる">×</button></form><span class="eyebrow">LET’S MAKE SOMETHING</span><h2>次のアイデアを、<br>一緒に。</h2><p>これはデザイン比較用のサンプルです。<br>問い合わせは送信されません。</p></dialog>
  <dialog id="work-dialog"><form method="dialog"><button class="close-dialog" aria-label="閉じる">×</button></form><span class="eyebrow">SELECTED WORK</span><h2 id="work-title"></h2><p id="work-description"></p></dialog>`;

document.querySelector('#contact')!.addEventListener('click', () => {
  document.querySelector<HTMLDialogElement>('#contact-dialog')!.showModal();
});
document.querySelectorAll<HTMLAnchorElement>('[data-work]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const brand = link.dataset.work === 'brand';
    document.querySelector('#work-title')!.textContent = brand ? 'Mori, a quieter everyday' : 'Objects with intention';
    document.querySelector('#work-description')!.textContent = brand
      ? '自然と暮らしの距離を近づける、ブランドアイデンティティのサンプル。'
      : '使う人に寄り添う、デジタルプロダクトのサンプル。';
    document.querySelector<HTMLDialogElement>('#work-dialog')!.showModal();
  });
});
