const search = document.querySelector('#catalog-search');
const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('#catalog-results > li')];
const status = document.querySelector('#catalog-status');
const empty = document.querySelector('#catalog-empty');
const catalog = cards.map((card) => ({
  card,
  category: card.dataset.category,
  terms: `${card.textContent} ${card.dataset.search}`.normalize('NFKC').toLocaleLowerCase('ko'),
}));

let category = 'all';

function filterCatalog() {
  const keywords = search.value.normalize('NFKC').toLocaleLowerCase('ko').trim().split(/\s+/);
  let count = 0;

  for (const entry of catalog) {
    const matchesCategory = category === 'all' || category === entry.category;
    const matchesSearch = keywords.every((keyword) => entry.terms.includes(keyword));
    entry.card.hidden = !matchesCategory || !matchesSearch;
    if (!entry.card.hidden) count += 1;
  }

  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }

  empty.hidden = count !== 0;
  status.textContent = count ? `${count}개 항목` : '검색 결과가 없어요.';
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
