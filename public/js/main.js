/* ==========================================================================
   Uranium Girls: site behaviour
   ========================================================================== */

'use strict';


/* ==========================================================================
   Content: edit these lists to add or remove photos
   ========================================================================== */

// Bump to make browsers fetch fresh copies after replacing a photo.
const PHOTO_VERSION = 1;

// Sapphie and project pages: scattered collages. The page's collage element is <id>-collage.
// Files: images/<id>/01.jpg, 02.jpg, ... with smaller copies in images/<id>/thumbs/.
// credits: photo number -> photographer's Instagram handle, shown as "photo: @name".
// shuffle: show the photos in a new random order on every visit.
const PROJECTS = [
  { id: 'sapphie',    title: 'Sapphie at Dyke March 2026', count: 97, shuffle: true },
  { id: 'blood-meal', title: 'Blood Meal', count: 13 },
  { id: 'gone-wild',  title: 'Gone Wild',  count: 16 },
  {
    id: 'bike-kill', title: 'Bike Kill', count: 14,
    credits: { 1: 'neilconstantine', 2: 'fastpassnyc', 3: 'pissorgy', 12: 'brooklynmagazine' }
  }
];

// Sapphie prints page. Files: images/<folder>/<id>-1.jpg, <id>-2.jpg, ...
// with a smaller copy of <id>-1.jpg in images/<folder>/thumbs/.
// More garment photos are in images/garments/ but not shown: blue-tank, big-mean-tank,
// black-button-up, brown-polo, embroidered-tee, mint-pocket-tee, softball-tee, white-cami.
const PRINTS = [
  { folder: 'prints',   id: 'home-safe',              name: '"Fight For You And Me To Get Home Safe"', count: 2 },
  { folder: 'garments', id: 'blue-polka-dot-sweater', name: 'Blue Polka Dot Sweater',                  count: 2 },
  { folder: 'garments', id: 'mta-tank',               name: 'MTA Tank',                                count: 1 },
  { folder: 'garments', id: 'fading-sapphie-tee',     name: 'Fading Sapphie Tee',                      count: 1 },
  { folder: 'prints',   id: 'surveillance-cameras',   name: '"I Eat Surveillance Cameras"',            count: 1 },
  { folder: 'garments', id: 'pink-tie-dye-v-neck',    name: 'Pink Tie-Dye V-Neck',                     count: 2 },
  { folder: 'garments', id: 'periwinkle-sweatshirt',  name: 'Periwinkle Sweatshirt',                   count: 1 },
  { folder: 'garments', id: 'orange-tee',             name: 'Orange Tee',                              count: 2 }
];

// The site used to be one page with #hash links; send old links to the new pages.
const OLD_LINKS = {
  '#sapphie':     'sapphie.html',
  '#prints':      'prints.html',
  '#garments':    'prints.html',
  '#previous':    'previous.html',
  '#green-oasis': 'blood-meal.html',
  '#bike-kill':   'bike-kill.html',
  '#gone-wild':   'gone-wild.html',
  '#upcoming':    'upcoming.html',
  '#events':      'upcoming.html'
};

const CLAY_LAYERS = 14;      // header depth: how many stacked copies of the text
const PRESS_DELAY_MS = 130;  // lets a button's press animation show before the page changes
const TYPING_SPEED_MS = 7;   // about us: time per typed character
const TYPING_SPEED_PHONE_MS = 2.5; // about us on phones (600px wide or less): faster
const PROMPT_PAUSE_MS = 500; // about us: pause after the prompt line, before typing starts
const GLITCH_GAP_MS = [3000, 8000]; // glitches: random wait between them, in this range
const GLITCH_LENGTH_MS = 1300;      // glitches: a little longer than the longest one in style.css
const GLITCH_TARGETS = '.button-grid a, .drawing-link, .clay-title, .collage-tile, .contact';

// people who turn motion off get no glitches and no typing (style.css stops the other animations)
const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ==========================================================================
   Helpers
   ========================================================================== */

function randomBetween(min, max) {
  return Math.round(min + Math.random() * (max - min));
}

// Returns a copy of the list in random order (Fisher-Yates shuffle).
function shuffled(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Creates an element with an optional class and properties, e.g. make('img', 'hero', { src: 'a.jpg' }).
function make(tag, className, properties) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  Object.assign(element, properties);
  return element;
}

// images/<folder>/[thumbs/]<file>?v=...
function imagePath(folder, file, thumb) {
  return 'images/' + folder + '/' + (thumb ? 'thumbs/' : '') + file + '?v=' + PHOTO_VERSION;
}

// 1 -> "01.jpg"
function numberedFile(n) {
  return String(n).padStart(2, '0') + '.jpg';
}

// Wires up a <dialog>: its close button, and clicking the dark backdrop around it.
function makeClosable(dialog, closeButton) {
  closeButton.addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) dialog.close();
  });
}


/* ==========================================================================
   Old links
   ========================================================================== */

function redirectOldLinks() {
  const newPage = OLD_LINKS[window.location.hash];
  if (newPage) window.location.replace(newPage);
}


/* ==========================================================================
   Drawn buttons: green on hover, green and shrunk while held
   ========================================================================== */

function setUpDrawnButtons() {
  document.querySelectorAll('.button-grid a, .drawing-link').forEach(function (button) {
    const img = button.querySelector('img');
    const normalSrc = img.getAttribute('src');
    const greenSrc = img.dataset.green;
    let hovered = false;
    let held = false;

    new Image().src = greenSrc; // preload so the swap is instant

    function update() {
      button.classList.toggle('pressed', held);
      img.src = hovered || held ? greenSrc : normalSrc;
    }

    // hover only counts for a mouse: on a phone, a tap would leave the button stuck green
    button.addEventListener('pointerenter', function (event) {
      hovered = event.pointerType === 'mouse';
      update();
    });
    button.addEventListener('pointerleave', function () { hovered = held = false; update(); });
    button.addEventListener('pointerdown', function () { held = true; update(); });
    ['pointerup', 'pointercancel'].forEach(function (type) {
      button.addEventListener(type, function () { held = false; update(); });
    });

    // keyboard users see it green while it's focused
    button.addEventListener('focus', function () { hovered = button.matches(':focus-visible'); update(); });
    button.addEventListener('blur', function () { hovered = false; update(); });

    // links wait for the press animation; plain buttons (about us) act straight away
    if (button.href) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        setTimeout(function () { window.location.href = button.href; }, PRESS_DELAY_MS);
      });
    }
  });
}


/* ==========================================================================
   Collages: level tiles at random sizes and spots, click one for a close-up
   ========================================================================== */

// Every collage is built from items shaped like:
// { name, thumb, photos: [full-size src, ...], credit: 'handle' or undefined }

function printItems() {
  return PRINTS.map(function (print) {
    const photos = [];
    for (let n = 1; n <= print.count; n++) photos.push(imagePath(print.folder, print.id + '-' + n + '.jpg'));
    return { name: print.name, thumb: imagePath(print.folder, print.id + '-1.jpg', true), photos: photos };
  });
}

function projectItems(project) {
  const items = [];
  for (let n = 1; n <= project.count; n++) {
    items.push({
      name: project.title + ', photo ' + n,
      thumb: imagePath(project.id, numberedFile(n), true),
      photos: [imagePath(project.id, numberedFile(n))],
      credit: project.credits && project.credits[n]
    });
  }
  return items;
}

// Finds the collage on this page, if any, and the items to fill it with.
function findCollage() {
  const prints = document.getElementById('prints-collage');
  if (prints) return { element: prints, items: printItems(), keepShape: false };

  for (const project of PROJECTS) {
    const element = document.getElementById(project.id + '-collage');
    // keepShape: show whole photos, so signs and flyers aren't cropped
    if (element) {
      const items = projectItems(project);
      return { element: element, items: project.shuffle ? shuffled(items) : items, keepShape: true };
    }
  }
  return null;
}

// Builds the close-up window and returns a function that opens it for an item.
function createCloseup() {
  const dialog = make('dialog', 'dialog closeup');
  const closeButton = make('button', 'dialog-close', { type: 'button', innerHTML: '&times;' });
  closeButton.setAttribute('aria-label', 'close');
  const photo = make('img', 'closeup-photo');
  const credit = make('p', 'closeup-credit');
  const thumbs = make('div', 'closeup-thumbs');

  dialog.append(closeButton, photo, credit, thumbs);
  document.body.appendChild(dialog);
  makeClosable(dialog, closeButton);

  function showPhoto(item, index) {
    photo.src = item.photos[index];
    photo.alt = item.photos.length > 1 ? item.name + ', photo ' + (index + 1) : item.name;
    thumbs.querySelectorAll('button').forEach(function (button, buttonIndex) {
      button.setAttribute('aria-pressed', String(buttonIndex === index));
    });
  }

  function showCredit(handle) {
    credit.replaceChildren();
    credit.hidden = !handle;
    if (!handle) return;
    const link = make('a', '', {
      href: 'https://www.instagram.com/' + handle + '/',
      textContent: '@' + handle,
      target: '_blank',
      rel: 'noopener'
    });
    credit.append('photo: ', link);
  }

  function showThumbs(item) {
    thumbs.replaceChildren();
    if (item.photos.length < 2) return;
    item.photos.forEach(function (src, index) {
      const button = make('button', '', { type: 'button' });
      button.setAttribute('aria-label', 'show photo ' + (index + 1));
      button.appendChild(make('img', '', { src: src, alt: '' }));
      button.addEventListener('click', function () { showPhoto(item, index); });
      thumbs.appendChild(button);
    });
  }

  return function open(item) {
    showThumbs(item);
    showPhoto(item, 0);
    showCredit(item.credit);
    dialog.setAttribute('aria-label', item.name); // announced by screen readers, not shown
    dialog.showModal();
  };
}

function makeTile(item, keepShape, onClick) {
  const tile = make('button', 'collage-tile' + (keepShape ? ' keep-shape' : ''), { type: 'button' });
  tile.style.width = randomBetween(95, 260) + 'px';
  tile.style.margin = [randomBetween(0, 70), randomBetween(6, 40), randomBetween(0, 30), randomBetween(6, 40)]
    .map(function (px) { return px + 'px'; })
    .join(' ');
  tile.style.translate = randomBetween(-20, 20) + 'px ' + randomBetween(-15, 25) + 'px';

  tile.appendChild(make('img', '', { src: item.thumb, alt: item.name, loading: 'lazy' }));
  tile.addEventListener('click', function () { onClick(item); });
  return tile;
}

function buildCollage() {
  const collage = findCollage();
  if (!collage) return;

  const openCloseup = createCloseup();
  // a new arrangement on every load
  collage.items.forEach(function (item) {
    collage.element.appendChild(makeTile(item, collage.keepShape, openCloseup));
  });
}


/* ==========================================================================
   Clay header: stack copies of the title, each a little further back, so it has depth
   ========================================================================== */

function buildClayTitle() {
  const title = document.querySelector('.clay-title');
  if (!title) return;

  const text = title.textContent;
  const swing = make('span', 'clay-swing');
  swing.setAttribute('aria-hidden', 'true'); // screen readers get the aria-label instead

  // back layers first, front face last so it sits on top
  for (let depth = CLAY_LAYERS; depth >= 0; depth--) {
    const layer = make('span', 'clay-layer' + (depth === 0 ? ' front' : ''), { textContent: text });
    layer.style.setProperty('--depth', depth);
    swing.appendChild(layer);
  }

  title.setAttribute('aria-label', text);
  title.replaceChildren(swing);
}


/* ==========================================================================
   About us: a terminal window that types the text out
   ========================================================================== */

function setUpAboutTerminal() {
  const button = document.getElementById('about-button');
  if (!button) return; // only on the home page

  const terminal = document.getElementById('about-terminal');
  const typed = terminal.querySelector('.terminal-typed');
  const untyped = terminal.querySelector('.terminal-untyped');
  const fullText = document.getElementById('about-text').textContent;
  const isPhone = window.matchMedia('(max-width: 600px)');
  let pause = null; // the wait after the prompt line
  let frame = null; // the next typing step

  function stopTyping() {
    clearTimeout(pause);
    cancelAnimationFrame(frame);
  }

  // shows the first `length` characters; the rest stays in place, invisible
  function showUpTo(length) {
    typed.textContent = fullText.slice(0, length);
    untyped.textContent = fullText.slice(length);
  }

  function showAll() {
    stopTyping();
    showUpTo(fullText.length);
  }

  // Types by the clock rather than one character per tick: phones slow down fast timers,
  // so counting time keeps the speed steady (several characters can appear in one step).
  function startTyping() {
    const msPerCharacter = isPhone.matches ? TYPING_SPEED_PHONE_MS : TYPING_SPEED_MS;
    const start = performance.now();

    function step(now) {
      const length = Math.min(fullText.length, Math.floor((now - start) / msPerCharacter));
      showUpTo(length);
      if (length < fullText.length) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }

  button.addEventListener('click', function () {
    stopTyping();
    showUpTo(0);
    terminal.showModal();
    if (REDUCE_MOTION) showAll();
    else pause = setTimeout(startTyping, PROMPT_PAUSE_MS);
  });

  terminal.querySelector('.terminal-screen').addEventListener('click', showAll); // click to skip
  terminal.addEventListener('close', stopTyping);
  makeClosable(terminal, terminal.querySelector('.dialog-close'));
}


/* ==========================================================================
   Glitches: every so often a random button, photo or the header glitches
   ========================================================================== */

function startGlitching() {
  if (REDUCE_MOTION) return;

  function scheduleNext() {
    setTimeout(glitchSomething, randomBetween(GLITCH_GAP_MS[0], GLITCH_GAP_MS[1]));
  }

  // adds .glitch to one random target for a moment (the look is in style.css), then waits for the next
  function glitchSomething() {
    const targets = document.querySelectorAll(GLITCH_TARGETS);
    const popUpOpen = document.querySelector('dialog[open]'); // nothing glitches behind a pop-up
    if (targets.length && !popUpOpen) {
      const target = targets[randomBetween(0, targets.length - 1)];
      target.classList.add('glitch');
      setTimeout(function () { target.classList.remove('glitch'); }, GLITCH_LENGTH_MS);
    }
    scheduleNext();
  }

  scheduleNext();
}


/* ==========================================================================
   Start
   ========================================================================== */

redirectOldLinks();
setUpDrawnButtons();
buildCollage();
setUpAboutTerminal();
buildClayTitle();
startGlitching();
