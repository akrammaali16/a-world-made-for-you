import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Scene
const canvas = document.querySelector('#scene');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  35,
  canvas.clientWidth / canvas.clientHeight,
  0.1,
  100
);
camera.position.set(0, 0, window.innerWidth < 600 ? 25 : 18);
camera.lookAt(0, 0, 0);

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(canvas.clientWidth, canvas.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 1.8);
scene.add(ambientLight);

const pinkLight = new THREE.PointLight(0xff9fcb, 3, 15);
pinkLight.position.set(2, 3, 5);
scene.add(pinkLight);

const whiteLight = new THREE.PointLight(0xffffff, 2, 15);
whiteLight.position.set(-3, 1, 4);
scene.add(whiteLight);

// Flower
let flowerRoot = null;
let flowerGroup = null;
let modelBaseScale = 1;

const loader = new GLTFLoader();

loader.load(
  './assets/lily_bouquet.glb',

  function (gltf) {
    flowerRoot = gltf.scene;

   const box = new THREE.Box3().setFromObject(flowerRoot);
const size = box.getSize(new THREE.Vector3());
const center = box.getCenter(new THREE.Vector3());

const maxDim = Math.max(size.x, size.y, size.z);

modelBaseScale = 11 / maxDim;

flowerRoot.scale.setScalar(modelBaseScale);

// Keep the model's bounding-box center exactly at the scene origin.
flowerRoot.position.set(
  -center.x * modelBaseScale,
  -center.y * modelBaseScale,
  -center.z * modelBaseScale
);


    flowerGroup = new THREE.Group();

flowerGroup.add(flowerRoot);

flowerGroup.rotation.z = 3.55;

scene.add(flowerGroup);


    const loading = document.querySelector('#loading');
    if (loading) {
      loading.style.display = 'none';
    }

    setTimeout(function () {
      const intro = document.querySelector('#intro');
      if (intro) {
        intro.classList.add('visible');
      }
    }, 1000);
  },

  undefined,

  function (error) {
    console.error('Flower loading error:', error);

    const loading = document.querySelector('#loading');
    if (loading) {
      loading.textContent = 'FLOWER COULD NOT LOAD';
    }
  }
);

// Mouse and touch interaction
let isDragging = false;
let previousX = 0;
let previousY = 0;

let targetRotationY = Math.PI / 2;
let targetRotationX = -0.25;

let currentRotationY = Math.PI / 2;
let currentRotationX = -0.25;

let zoom = 1;

canvas.addEventListener('pointerdown', function (event) {
  isDragging = true;
  previousX = event.clientX;
  previousY = event.clientY;
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', function (event) {
  if (!isDragging || !flowerRoot) return;

  const deltaX = event.clientX - previousX;
  const deltaY = event.clientY - previousY;

  targetRotationY -= deltaX * 0.008;
  targetRotationX -= deltaY * 0.008;

  targetRotationX = Math.max(
    -0.8,
    Math.min(0.8, targetRotationX)
  );

  previousX = event.clientX;
  previousY = event.clientY;
});

canvas.addEventListener('pointerup', function () {
  isDragging = false;
});

canvas.addEventListener('pointercancel', function () {
  isDragging = false;
});

// Zoom with mouse wheel
canvas.addEventListener(
  'wheel',
  function (event) {
    event.preventDefault();

    zoom += event.deltaY * -0.001;
    zoom = Math.max(0.6, Math.min(1.8, zoom));
  },
  { passive: false }
);

// Enter button
const enterButton = document.querySelector('#enter');

if (enterButton) {
  enterButton.addEventListener('click', function () {
    const memories = document.querySelector('#memories');

    if (memories) {
      memories.scrollIntoView({
        behavior: 'smooth'
      });
    }
  });
}

// Animation
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  if (flowerRoot) {
    currentRotationY +=
      (targetRotationY - currentRotationY) * 0.08;

    currentRotationX +=
      (targetRotationX - currentRotationX) * 0.08;

    flowerRoot.rotation.y =
      currentRotationY + Math.sin(elapsed * 0.5) * 0.04;

   flowerRoot.rotation.x =
  currentRotationX + Math.sin(elapsed * 0.4) * 0.025;


   const targetScale = zoom;
flowerRoot.scale.setScalar(modelBaseScale * targetScale);
  }

  renderer.render(scene, camera);
}

animate();

// Responsive resize
window.addEventListener('resize', function () {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  if (width === 0 || height === 0) return;

  camera.aspect = width / height;

  // Give the flower a little more horizontal room on narrow phone screens.
  // This prevents the bouquet from looking pushed to one side or being cropped.
  camera.position.z = width < 600 ? 25 : 18;
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Romantic floating particles
const particlesContainer = document.querySelector('#particles');

if (particlesContainer) {
  for (let i = 0; i < 35; i++) {
    const particle = document.createElement('span');

    particle.className = 'particle';

    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDuration = (8 + Math.random() * 12) + 's';
    particle.style.animationDelay = (Math.random() * 15) + 's';

    const size = 2 + Math.random() * 3;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';

    particlesContainer.appendChild(particle);
  }
}
// =================================
// MEMORY LIGHTBOX
// =================================

const lightbox = document.querySelector('#lightbox');
const lightboxImage = document.querySelector('#lightboxImage');
const lightboxDate = document.querySelector('#lightboxDate');
const lightboxTitle = document.querySelector('#lightboxTitle');

const lightboxClose = document.querySelector('#lightboxClose');
const lightboxPrev = document.querySelector('#lightboxPrev');
const lightboxNext = document.querySelector('#lightboxNext');

let currentMemory = 0;

function getMemoryCards() {
  return document.querySelectorAll('.memory-card');
}

// Open memory
function openMemory(index) {
  const cards = getMemoryCards();

  if (!cards.length || !lightbox) return;

  currentMemory = (index + cards.length) % cards.length;

  const card = cards[currentMemory];
  const image = card.querySelector('.memory-photo img');

  if (!image) return;

  lightboxImage.style.opacity = '0';

  lightboxImage.src = image.src;
  lightboxDate.textContent = card.querySelector('.memory-date').textContent;
  lightboxTitle.textContent = card.querySelector('h3').textContent;

  lightboxImage.onload = function () {
    lightboxImage.style.opacity = '1';
  };

  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

// Previous
function previousMemory() {
  openMemory(currentMemory - 1);
}

// Next
function nextMemory() {
  openMemory(currentMemory + 1);
}

// Card clicks
function attachMemoryEvents() {
  const cards = getMemoryCards();

  cards.forEach((card, index) => {
    card.addEventListener('click', () => openMemory(index));
  });
}

attachMemoryEvents();

// Navigation buttons
if (lightboxPrev) {
  lightboxPrev.addEventListener('click', previousMemory);
}

if (lightboxNext) {
  lightboxNext.addEventListener('click', nextMemory);
}

// Close
function closeLightbox() {
  if (!lightbox) return;

  lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

if (lightboxClose) {
  lightboxClose.addEventListener('click', closeLightbox);
}

// Outside click
if (lightbox) {
  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });
}

// Keyboard navigation
document.addEventListener('keydown', function (event) {
  if (!lightbox || !lightbox.classList.contains('active')) return;

  if (event.key === 'Escape') {
    closeLightbox();
  }

  if (event.key === 'ArrowRight') {
    nextMemory();
  }

  if (event.key === 'ArrowLeft') {
    previousMemory();
  }
});
// Create 13 scrapbook memories
const memoryGrid = document.querySelector('#memoryGrid');

const memoriesData = [
  ["2024", "The Beginning", "Regarder mes yeux quand ils t'ont vue 😂"],
  ["6 JUNE 2025", "A Beautiful Evening", "Notre toute premiere photo ensemble."],
  ["A SPECIAL MOMENT", "Memory 3", "Another little piece of our story."],
  ["A SPECIAL MOMENT", "Memory 4", "Mon tout premier cadeau de tapart."],
  ["A SPECIAL MOMENT", "Memory 5", "Notre premier petit-dejeuner, et mon premier régime apres notre separation😂."],
  ["A SPECIAL MOMENT", "Memory 6", "Un parfum que j'ai tant aimé."],
  ["A SPECIAL MOMENT", "Memory 7", "Notre petit endroit a nous."],
  ["A SPECIAL MOMENT", "Memory 8", "On ne se ressemble pas, tu trouves ? 😂."],
  ["A SPECIAL MOMENT", "Memory 9", "Notre deuxieme photo... et la derniere."],
 ["A SPECIAL MOMENT", "Memory 10", "Another chapter of our story."],
  ["A SPECIAL MOMENT", "Memory 11", "A memory close to my heart."],
  ["A SPECIAL MOMENT", "Memory 12", "Seul loin de chez moi, mais tu es avec moi."],
  ["A SPECIAL MOMENT", "Memory 13", "Loin de chez moi, mais jamais loin de toi ❤️."],
  ["A SPECIAL MOMENT", "La première fois que j’ai vu ta story", "C’était la première fois que je voyais une de tes stories, et je ne sais pas pourquoi, mais ça m’a fait tellement plaisir. Un petit moment qui m’a vraiment fait sourire. ❤️"]
];


if (memoryGrid) {

  memoryGrid.innerHTML = '';

  memoriesData.forEach((memory, index) => {

    const card = document.createElement('article');
    card.className = 'memory-card';

    const photo = document.createElement('div');
    photo.className = 'memory-photo';

    const image = document.createElement('img');
    image.src = 'assets/images/photo_' + (index + 1) + '.jpg';
    image.alt = memory[1];
    image.loading = 'lazy';

    const number = document.createElement('span');
    number.textContent = String(index + 1).padStart(2, '0');

    photo.appendChild(image);
    photo.appendChild(number);

    const date = document.createElement('p');
    date.className = 'memory-date';
    date.textContent = memory[0];

    const title = document.createElement('h3');
    title.textContent = memory[1];

    const description = document.createElement('p');
    description.textContent = memory[2];

    card.appendChild(photo);
    card.appendChild(date);
    card.appendChild(title);
    card.appendChild(description);

    memoryGrid.appendChild(card);
  });
}
// Attach Lightbox events after creating memories
const updatedMemoryCards = document.querySelectorAll('.memory-card');

updatedMemoryCards.forEach((card, index) => {
  card.addEventListener('click', () => openMemory(index));
});

// =================================
// FINAL MESSAGE / LETTER INTERACTION
// =================================
const openLetterButton = document.querySelector('#openLetter');
const letterCard = document.querySelector('#letterCard');

if (openLetterButton && letterCard) {
  openLetterButton.addEventListener('click', function () {
    const isOpen = letterCard.classList.toggle('open');
    openLetterButton.setAttribute('aria-expanded', String(isOpen));
    letterCard.setAttribute('aria-hidden', String(!isOpen));
    openLetterButton.innerHTML = isOpen
      ? 'CLOSE MY MESSAGE <span>×</span>'
      : 'OPEN MY MESSAGE <span>♡</span>';

    if (isOpen) {
      window.setTimeout(function () {
        letterCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 250);
    }
  });
}
