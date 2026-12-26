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
    terms:normalizeSearch(`${card.querySelector('.card').textContent} ${card.dataset.search}`),
  }));
}

let catalog = buildCatalogIndex();

let category = 'all';
const mineFilter = document.querySelector('[data-filter="mine"]');

function filterCatalog() {
  const keywords = normalizeSearch(search.value).trim().split(/\s+/);
  let count = 0;
  if (category === 'mine' && mineFilter.hidden) category = 'all';

  for (const entry of catalog) {
    const matchesCategory = category === 'all'
      || (category === 'mine' ? Boolean(entry.owner) && entry.owner === mineFilter.dataset.owner : category === entry.category);
    const matchesSearch = keywords.every((keyword) => entry.terms.includes(keyword));
    entry.card.hidden = !matchesCategory || !matchesSearch;
    if (!entry.card.hidden) count += 1;
  }

  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }

  empty.hidden = count !== 0;
  const countMessage = count === 1 ? status.dataset.one : status.dataset.many;
  status.textContent = count ? countMessage.replace('{count}', number.format(count)) : emptyMessage;
}

search.addEventListener('input', filterCatalog);
for (const button of filters) {
  button.addEventListener('click', () => {
    category = button.dataset.filter;
    filterCatalog();
  });
}

document.querySelector('#catalog-reset').addEventListener('click', () => {
  category = 'all';
  search.value = '';
  filterCatalog();
  search.focus();
});

search.closest('label').hidden = false;
document.querySelector('.filters').hidden = false;

const likes = new Map();
const likePrefix = 'noleunja-play:like:';

function wireLikes() {
  for (const card of cards) {
    const button = card.querySelector('.card-like');
    if (!button || button.dataset.likeWired) continue;
    button.dataset.likeWired = '1';
    const key = likePrefix + button.dataset.likeKey;
    const count = button.querySelector('.like-count');

    function render(liked) {
      button.setAttribute('aria-pressed', String(liked));
      count.textContent = number.format(liked ? 1 : 0);
    }

    let saved = false;
    try {
      saved = localStorage.getItem(key) === '1';
    } catch {
      // A browser that blocks storage can still keep the current page's state.
    }
    render(saved);

    button.addEventListener('click', () => {
      const liked = button.getAttribute('aria-pressed') !== 'true';
      try {
        if (liked) localStorage.setItem(key, '1');
        else localStorage.removeItem(key);
      } catch {
        // The current page's button remains usable when storage is unavailable.
      }
      render(liked);
    });

    likes.set(key, render);
    card.classList.add('has-card-like');
    button.hidden = false;
  }

  if (likes.size) document.querySelector('#like-scope').hidden = false;
}

wireLikes();
if (likes.size) {
  window.addEventListener('storage', (event) => {
    if (event.key === null) {
      for (const render of likes.values()) render(false);
    } else {
      likes.get(event.key)?.(event.newValue === '1');
    }
  });
}

document.addEventListener('playcatalog:updated', () => {
  cards = [...document.querySelectorAll('#catalog-results > li')];
  catalog = buildCatalogIndex();
  wireLikes();
  filterCatalog();
});
