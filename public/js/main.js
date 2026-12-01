/* ==========================================================================
   Uranium Girls: site behaviour
   ========================================================================== */

'use strict';

/* ---------- content lists: edit these to add or remove photos ---------- */

// Scrapbook pages. Photos live in images/<folder>/ as 01.jpg, 02.jpg, ...
const SCRAPBOOKS = [
  { listId: 'sapphie-photos',     folder: 'gallery',     photos: 8, alt: 'Sapphie the dinosaur puppet' },
  { listId: 'bike-kill-photos',   folder: 'bike-kill',   photos: 6, alt: 'The Uranium Girls Bike Kill bike' },
  { listId: 'green-oasis-photos', folder: 'green-oasis', photos: 0, alt: 'Uranium Girls at Green Oasis Community Garden' }
];

// Sapphie prints page. Photos live in images/<folder>/ as <id>-1.jpg, <id>-2.jpg, ...
// with a smaller copy of <id>-1.jpg in images/<folder>/thumbs/.
// Not shown right now, but photos are in images/garments/: blue-tank, big-mean-tank,
// black-button-up, brown-polo, embroidered-tee, mint-pocket-tee, softball-tee, white-cami.
const PRINTS = [
  { folder: 'prints',   id: 'home-safe',              name: '"Fight For You And Me To Get Home Safe"', photos: 2 },
  { folder: 'garments', id: 'blue-polka-dot-sweater', name: 'Blue Polka Dot Sweater',                  photos: 2 },
  { folder: 'garments', id: 'mta-tank',               name: 'MTA Tank',                                photos: 1 },
  { folder: 'garments', id: 'fading-sapphie-tee',     name: 'Fading Sapphie Tee',                      photos: 1 },
  { folder: 'prints',   id: 'surveillance-cameras',   name: '"I Eat Surveillance Cameras"',            photos: 1 },
  { folder: 'garments', id: 'pink-tie-dye-v-neck',    name: 'Pink Tie-Dye V-Neck',                     photos: 2 },
  { folder: 'garments', id: 'periwinkle-sweatshirt',  name: 'Periwinkle Sweatshirt',                   photos: 1 },
  { folder: 'garments', id: 'orange-tee',             name: 'Orange Tee',                              photos: 2 }
];

// Bump to make browsers fetch fresh copies of replaced photos.
const PHOTO_VERSION = 1;


/* ---------- helpers ---------- */

function randomBetween(min, max) {
  return Math.round(min + Math.random() * (max - min));
}

function makeImage(src, alt) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  return img;
}


/* ---------- routing: each #hash shows one section, without reloading ---------- */

const ROUTES = {
  '#sapphie':     'page-sapphie',
  '#prints':      'page-prints',
  '#previous':    'page-previous',
  '#green-oasis': 'page-green-oasis',
  '#bike-kill':   'page-bike-kill',
  '#gone-wild':   'page-gone-wild',
  '#upcoming':    'page-upcoming',

  // old links, kept so they still work
  '#garments': 'page-prints',
  '#shop':     'page-prints',
  '#events':   'page-upcoming'
};

function setUpRouting() {
  const home = document.getElementById('home');
  const pages = document.querySelectorAll('.page');

  function showRoute() {
    const pageId = ROUTES[window.location.hash];
    home.hidden = Boolean(pageId);
    pages.forEach(function (page) { page.hidden = page.id !== pageId; });
    window.scrollTo(0, 0);
  }

  // always start at the top, even on refresh
  history.scrollRestoration = 'manual';
  window.addEventListener('hashchange', showRoute);
  showRoute();
}


/* ---------- drawn buttons: swap to the pressed drawing and shrink while held ---------- */

const PRESS_DELAY_MS = 130; // lets the press animation show before the page changes

function setUpPressableButtons() {
  document.querySelectorAll('.button-grid a, .drawing-link').forEach(function (button) {
    const img = button.querySelector('img');
    const normalSrc = img && img.getAttribute('src');
    const pressedSrc = img && img.dataset.pressed;

    if (pressedSrc) new Image().src = pressedSrc; // preload so the swap is instant

    function press() {
      button.classList.add('pressed');
      if (pressedSrc) img.src = pressedSrc;
    }
    function release() {
      button.classList.remove('pressed');
      if (pressedSrc) img.src = normalSrc;
    }

    button.addEventListener('pointerdown', press);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (type) {
      button.addEventListener(type, release);
    });

    button.addEventListener('click', function (event) {
      event.preventDefault();
      const target = button.getAttribute('href');
      setTimeout(function () { window.location.hash = target; }, PRESS_DELAY_MS);
    });
  });
}


/* ---------- scrapbook pages: photos stacked and loosely scattered ---------- */

function buildScrapbook(book) {
  const list = document.getElementById(book.listId);

  for (let n = 1; n <= book.photos; n++) {
    const number = String(n).padStart(2, '0');
    const img = makeImage('images/' + book.folder + '/' + number + '.jpg?v=' + PHOTO_VERSION, book.alt);

    img.style.width = randomBetween(78, 94) + '%';
    img.style.marginTop = randomBetween(20, 60) + 'px';
    img.style.translate = randomBetween(-15, 15) + 'px 0';

    list.appendChild(img);
  }
}


/* ---------- Sapphie prints: level tiles at random sizes and spots, click for a close-up ---------- */

function printPhoto(print, n, thumb) {
  const folder = 'images/' + print.folder + '/' + (thumb ? 'thumbs/' : '');
  return folder + print.id + '-' + n + '.jpg?v=' + PHOTO_VERSION;
}

function buildPrintsPage() {
  const collage = document.getElementById('prints-collage');
  const closeup = document.getElementById('closeup');
  const closeupPhoto = closeup.querySelector('.closeup-photo');
  const closeupThumbs = closeup.querySelector('.closeup-thumbs');

  function showPhoto(print, n) {
    closeupPhoto.src = printPhoto(print, n);
    closeupPhoto.alt = print.name + ', photo ' + n;
    closeupThumbs.querySelectorAll('button').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.n === String(n)));
    });
  }

  function openCloseup(print) {
    closeupThumbs.replaceChildren();

    if (print.photos > 1) {
      for (let n = 1; n <= print.photos; n++) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.n = String(n);
        button.setAttribute('aria-label', 'show photo ' + n);
        button.appendChild(makeImage(printPhoto(print, n), ''));
        button.addEventListener('click', function () { showPhoto(print, n); });
        closeupThumbs.appendChild(button);
      }
    }

    showPhoto(print, 1);
    closeup.setAttribute('aria-label', print.name); // announced by screen readers, not shown
    closeup.showModal();
  }

  // a new arrangement on every load
  PRINTS.forEach(function (print) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'print-tile';
    tile.style.width = randomBetween(95, 260) + 'px';
    tile.style.margin = [
      randomBetween(0, 70), randomBetween(6, 40), randomBetween(0, 30), randomBetween(6, 40)
    ].join('px ') + 'px';
    tile.style.translate = randomBetween(-20, 20) + 'px ' + randomBetween(-15, 25) + 'px';

    const img = makeImage(printPhoto(print, 1, true), print.name);
    img.loading = 'lazy';
    tile.appendChild(img);

    tile.addEventListener('click', function () { openCloseup(print); });
    collage.appendChild(tile);
  });

  closeup.querySelector('.closeup-close').addEventListener('click', function () { closeup.close(); });
  closeup.addEventListener('click', function (event) {
    if (event.target === closeup) closeup.close(); // click on the dark backdrop
  });
}


/* ---------- start ---------- */

setUpRouting();
setUpPressableButtons();
SCRAPBOOKS.forEach(buildScrapbook);
buildPrintsPage();
