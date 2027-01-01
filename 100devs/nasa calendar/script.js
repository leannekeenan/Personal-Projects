const API = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic';
const $ = id => document.getElementById(id);
const today = new Date();
let view = new Date(today.getFullYear(), today.getMonth(), 1);
let request = 0;

const pad = n => String(n).padStart(2, '0');
const yymmdd = (y, m, d) => pad(y % 100) + pad(m + 1) + pad(d);
const plain = html => new DOMParser().parseFromString(html || '', 'text/html').body.textContent.trim();

function el(tag, props = {}) {
  return Object.assign(document.createElement(tag), props);
}

// The API returns 25 entries per page at most, so ask for a month in two halves
async function getRange(y, m, from, to) {
  const res = await fetch(`${API}?date_from=${yymmdd(y, m, from)}&date_to=${yymmdd(y, m, to)}&per_page=25`);
  if (!res.ok) throw new Error(res.status);
  return res.json();
}

async function render() {
  const id = ++request;
  const y = view.getFullYear(), m = view.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const isNow = y === today.getFullYear() && m === today.getMonth();
  const last = isNow ? today.getDate() : days;

  $('month').textContent = view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  $('next').disabled = isNow;
  $('prev').disabled = y === 1995 && m === 6;

  const grid = $('grid');
  grid.replaceChildren(...['Sun', 'Mon','Tue','Wed','Thu','Fri','Sat']
    .map(n => el('div', { className: 'name', textContent: n })));
  const offset = view.getDay();
  for (let i = 0; i < offset; i++) grid.append(el('div'));

  const cells = {};
  for (let d = 1; d <= days; d++) {
    const cell = el('button', { className: 'day', disabled: true });
    cell.append(el('span', { textContent: d }));
    cells[d] = cell;
    grid.append(cell);
  }

  $('status').textContent = 'Loading photos…';
  try {
    const ranges = [getRange(y, m, 1, Math.min(last, 16))];
    if (last > 16) ranges.push(getRange(y, m, 17, last));
    const items = (await Promise.all(ranges)).flat();
    if (id !== request) return; // user already moved to another month

    for (const item of items) {
      const [iy, im, d] = item.date.split('-').map(Number);
      const cell = cells[d];
      if (!cell || iy !== y || im !== m + 1) continue;
      const title = plain(item.title);
      cell.disabled = false;
      cell.setAttribute('aria-label', `${item.date}: ${title}`);
      cell.onclick = () => show(item, title);
      if (item.hdurl) {
        // for videos, hdurl is a still frame
        const img = el('img', { src: item.hdurl, alt: '', loading: 'lazy' });
        img.onerror = () => img.remove();
        cell.prepend(img);
      }
      if (item.media_type === 'video') cell.append(el('b', { textContent: '▶' }));
    }
    $('status').textContent = items.length ? '' : 'No photos for this month.';
  } catch (err) {
    console.error(err);
    if (id === request) $('status').textContent = 'Couldn’t load NASA photos. Try changing months or reloading.';
  }
}

// The actual video is inside the entry's HTML, not in hdurl
function videoPlayer(item) {
  const doc = new DOMParser().parseFromString(item.basic_html || '', 'text/html');
  const sources = [...doc.querySelectorAll('video[src], source[src], iframe[src], a[href]')]
    .map(node => new URL(node.getAttribute('src') || node.getAttribute('href'), 'https://science.nasa.gov').href);

  const file = sources.find(src => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src));
  if (file) return el('video', { src: file, controls: true, playsInline: true });

  const embed = sources.find(src => /youtube(-nocookie)?\.com\/embed\/|player\.vimeo\.com/.test(src));
  if (embed) return el('iframe', { src: embed, title: 'Video', allowFullscreen: true });

  return null;
}

function show(item, title) {
  const box = $('detail');
  box.replaceChildren(el('h2', { textContent: title }), el('div', { textContent: item.date }));
  const player = item.media_type === 'video' ? videoPlayer(item) : null;
  if (player) {
    box.append(player);
  } else if (item.hdurl) {
    box.append(el('img', { src: item.hdurl, alt: title }));
  }
  box.append(
    el('p', { textContent: plain(item.explanation) }),
    el('a', { href: item.url || item.permalink, target: '_blank', rel: 'noopener', textContent: 'View on NASA' })
  );
  $('viewer').showModal();
}

// stop any video when the popup closes
$('viewer').onclose = () => $('detail').replaceChildren();

$('prev').onclick = () => { view.setMonth(view.getMonth() - 1); render(); };
$('next').onclick = () => { view.setMonth(view.getMonth() + 1); render(); };
render();