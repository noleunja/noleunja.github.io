const search = document.querySelector('#catalog-search');
const filters = [...document.querySelectorAll('[data-filter]')];
let cards = [...document.querySelectorAll('#catalog-results > li')];
const status = document.querySelector('#catalog-status');
const empty = document.querySelector('#catalog-empty');
const locale = document.documentElement.lang;
const emptyMessage = empty.querySelector('p').textContent;
const number = new Intl.NumberFormat(locale);

function normalizeSearch(text) {
  return text.normalize('NFKD').replace(/\p{Diacritic}/gu, '').normalize('NFC').toLocaleLowerCase(locale);
}

function buildCatalogIndex() {
  return cards.map((card) => ({
    card,
    category: card.dataset.category,
    owner: card.dataset.owner,
    private: 'private' in card.dataset,
    terms:normalizeSearch(`${card.querySelector('.card').textContent} ${card.dataset.search}`),
  }));
}

let catalog = buildCatalogIndex();

function categoryFromUrl() {
  const value = new URL(location.href).searchParams.get('category');
  return filters.some(button => button.dataset.filter === value && value !== 'mine') ? value : 'all';
}

let category = categoryFromUrl();
function selectCategory(value) {
  category = value;
  const url = new URL(location.href);
  if (value === 'all' || value === 'mine') url.searchParams.delete('category');
  else url.searchParams.set('category', value);
  history.replaceState(history.state, '', url);
  filterCatalog();
}
const mineFilter = document.querySelector('[data-filter="mine"]');

function filterCatalog() {
  const keywords = normalizeSearch(search.value).trim().split(/\s+/);
  let count = 0;
  if (category === 'mine' && mineFilter.hidden) category = 'all';

  for (const entry of catalog) {
    // Private entries show up only under the owner's own filter.
    const matchesCategory = category === 'mine'
      ? Boolean(entry.owner) && entry.owner === mineFilter.dataset.owner
      : !entry.private && (category === 'all' || category === entry.category);
    const matchesSearch = keywords.every((keyword) => entry.terms.includes(keyword));
    entry.card.hidden = !matchesCategory || !matchesSearch;
    if (!entry.card.hidden) count += 1;
  }

  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }

  document.querySelector('#catalog-results').toggleAttribute('data-mine', category === 'mine');
  empty.hidden = count !== 0;
  const countMessage = count === 1 ? status.dataset.one : status.dataset.many;
  status.textContent = count ? countMessage.replace('{count}', number.format(count)) : emptyMessage;
}

search.addEventListener('input', filterCatalog);
for (const button of filters) {
  button.addEventListener('click', () => {
    selectCategory(button.dataset.filter);
  });
}

document.querySelector('#catalog-reset').addEventListener('click', () => {
  search.value = '';
  selectCategory('all');
  search.focus();
});

search.closest('label').hidden = false;
document.querySelector('.filters').hidden = false;

const shareText = {
  ko: { label: '링크 복사', copied: '링크를 복사했어요.', failed: '링크를 복사하지 못했어요.' },
  en: { label: 'Copy link', copied: 'Link copied.', failed: 'Could not copy the link.' },
  es: { label: 'Copiar enlace', copied: 'Enlace copiado.', failed: 'No se pudo copiar el enlace.' },
  ja: { label: 'リンクをコピー', copied: 'リンクをコピーしました。', failed: 'リンクをコピーできませんでした。' },
}[locale] ?? { label: 'Copy link', copied: 'Link copied.', failed: 'Could not copy the link.' };
const shareToast = document.createElement('p');
shareToast.className = 'share-toast';
shareToast.setAttribute('role', 'status');
document.body.append(shareToast);
let shareToastTimer;

function showShareToast(message) {
  shareToast.textContent = message;
  shareToast.classList.add('is-visible');
  clearTimeout(shareToastTimer);
  shareToastTimer = setTimeout(() => shareToast.classList.remove('is-visible'), 2000);
}

function addShareButtons() {
  for (const card of cards) {
    const link = card.querySelector('a.card');
    if (!link || card.querySelector('.card-share')) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'card-share';
    button.setAttribute('aria-label', `${shareText.label} · ${card.querySelector('h3')?.textContent ?? ''}`);
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(link.href);
        showShareToast(shareText.copied);
      } catch {
        showShareToast(shareText.failed);
      }
    });
    card.append(button);
    card.classList.add('has-card-share');
  }
}

addShareButtons();
filterCatalog();

document.addEventListener('playcatalog:updated', () => {
  cards = [...document.querySelectorAll('#catalog-results > li')];
  catalog = buildCatalogIndex();
  addShareButtons();
  filterCatalog();
});

const features = document.querySelector('.features');
if (features) {
  const track = features.querySelector('.features-track');
  const slides = [...track.children];
  const dots = [...features.querySelectorAll('.features-dots button')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let paused = false;
  const go = (index) => track.scrollTo({ left: slides[index].offsetLeft, behavior: still.matches ? 'auto' : 'smooth' });
  // Follows swipes as well as dot clicks and autoplay.
  const sync = () => {
    current = Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth));
    features.dataset.slide = current;
    dots.forEach((dot, index) => dot.setAttribute('aria-current', index === current));
  };
  track.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  addEventListener('load', sync);
  sync();
  dots.forEach((dot, index) => dot.addEventListener('click', () => go(index)));
  for (const [on, off] of [['pointerenter', 'pointerleave'], ['focusin', 'focusout']]) {
    features.addEventListener(on, () => { paused = true; });
    features.addEventListener(off, () => { paused = false; });
  }
  setInterval(() => {
    if (!paused && !still.matches && !document.hidden) go((current + 1) % slides.length);
  }, 5000);
}
