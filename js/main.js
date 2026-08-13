import * as THREE from 'three';
import { SceneStage } from './scene.js';
import { FACTORIES, createHeadphones } from './products.js';

const stage = new SceneStage();
const clock = new THREE.Clock();

function makeDraggable(el, target, { autoSpeed = 0.12, initialX = 0.08 } = {}) {
  const state = { dragging: false, rotY: 0, rotX: initialX, lastX: 0, lastY: 0 };
  el.style.cursor = 'grab';

  el.addEventListener('pointerdown', (e) => {
    state.dragging = true;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    el.setPointerCapture(e.pointerId);
    el.style.cursor = 'grabbing';
  });
  el.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.rotY += dx * 0.008;
    state.rotX = Math.min(0.5, Math.max(-0.4, state.rotX + dy * 0.006));
  });
  const end = () => {
    state.dragging = false;
    el.style.cursor = 'grab';
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointerleave', end);
  el.addEventListener('pointercancel', end);

  return {
    state,
    update(dt, extraYaw = 0) {
      if (!state.dragging) state.rotY += dt * autoSpeed;
      target.rotation.y = state.rotY + extraYaw;
      target.rotation.x = state.rotX;
    },
  };
}

function aspectFit(baseZ) {
  const aspect = window.innerWidth / window.innerHeight;
  return aspect < 1 ? baseZ / Math.max(aspect, 0.42) : baseZ;
}

function scrollProgress(wrapEl) {
  const rect = wrapEl.getBoundingClientRect();
  const scrollable = rect.height - window.innerHeight;
  if (scrollable <= 0) return 0;
  return Math.min(1, Math.max(0, -rect.top / scrollable));
}

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const updaters = [];

// ---------- Hero: AURA Pod ----------
const heroWrap = document.getElementById('hero-wrap');
const heroSlot = document.getElementById('hero-slot');
const heroScene = stage.createScene();
const heroCamera = stage.makeCamera(26);
heroCamera.position.set(0.6, 0.55, 5.6);
heroCamera.lookAt(0, -0.1, 0);

const pod = FACTORIES.earbuds('#e9ebf0');
heroScene.add(pod.group);
stage.register(heroSlot, heroScene, heroCamera);
const heroDrag = makeDraggable(heroSlot, pod.group, { autoSpeed: 0.1, initialX: 0.05 });

updaters.push((dt) => {
  const p = scrollProgress(heroWrap);
  heroDrag.update(dt, p * 1.1);
  const lidTarget = smoothstep(0.05, 0.5, p) * -2.0;
  pod.lidPivot.rotation.x += (lidTarget - pod.lidPivot.rotation.x) * Math.min(1, dt * 6);
  heroCamera.position.z = aspectFit(5.6 - p * 1.1);
  heroCamera.position.y = 0.55 - p * 0.45;
  heroCamera.lookAt(0, -0.1, 0);
});

// ---------- Explode: AURA Pulse ----------
const explodeWrap = document.getElementById('explode-wrap');
const explodeSlot = document.getElementById('explode-slot');
const explodeBar = document.getElementById('explode-bar');
const labelLayer = document.getElementById('label-layer');

const explodeScene = stage.createScene();
const explodeCamera = stage.makeCamera(32);
explodeCamera.position.set(0, 0, 4.6);

const pulse = createHeadphones('#e9ebf0');
explodeScene.add(pulse.group);
stage.register(explodeSlot, explodeScene, explodeCamera);
const explodeDrag = makeDraggable(explodeSlot, pulse.group, { autoSpeed: 0, initialX: 0 });

const labelEls = pulse.explodeParts.map((part) => {
  const el = document.createElement('div');
  el.className = 'part-label';
  el.innerHTML = `<span class="dot"></span><span class="text">${part.label}</span>`;
  labelLayer.appendChild(el);
  return { part, el };
});

let explodeActive = false;
new IntersectionObserver(([entry]) => { explodeActive = entry.isIntersecting; }, { threshold: 0.01 }).observe(explodeWrap);

updaters.push(() => {
  const p = scrollProgress(explodeWrap);
  const explodeAmt = smoothstep(0.08, 0.85, p);
  explodeBar.style.width = `${explodeAmt * 100}%`;

  for (const { mesh, rest, exploded } of pulse.explodeParts) {
    mesh.position.lerpVectors(rest, exploded, explodeAmt);
  }

  explodeDrag.update(0, p * Math.PI * 0.9);

  const showLabels = explodeActive && explodeAmt > 0.2;
  const rect = explodeSlot.getBoundingClientRect();
  const v = new THREE.Vector3();
  for (const { part, el } of labelEls) {
    if (!showLabels || rect.width < 10) {
      el.style.opacity = '0';
      continue;
    }
    v.copy(part.mesh.position).project(explodeCamera);
    const x = rect.left + (v.x * 0.5 + 0.5) * rect.width;
    const y = rect.top + (-v.y * 0.5 + 0.5) * rect.height;
    el.style.transform = `translate(${x}px, ${y}px)`;
    el.style.opacity = String(smoothstep(0.2, 0.4, explodeAmt));
  }
});

// ---------- Product grid ----------
document.querySelectorAll('[data-product-slot]').forEach((el) => {
  const key = el.dataset.productSlot;
  const scene = stage.createScene();
  const camera = stage.makeCamera(30);
  camera.position.set(0.5, 0.2, key === 'headphones' ? 4.4 : 3.4);
  camera.lookAt(0, 0, 0);

  const built = FACTORIES[key]('#e9ebf0');
  scene.add(built.group);
  stage.register(el, scene, camera);
  const drag = makeDraggable(el, built.group, { autoSpeed: 0.18, initialX: 0.08 });
  updaters.push((dt) => drag.update(dt));
});

// ---------- Customizer ----------
const customizerSlot = document.getElementById('customizer-slot');
const customizerScene = stage.createScene();
const customizerCamera = stage.makeCamera(30);
stage.register(customizerSlot, customizerScene, customizerCamera);
const customizerDrag = makeDraggable(customizerSlot, null, { autoSpeed: 0.15, initialX: 0.08 });

const PRODUCT_INFO = {
  earbuds: { name: 'AURA Pod', price: '$179', camera: [0.5, 0.2, 3.2], fov: 28 },
  headphones: { name: 'AURA Pulse', price: '$329', camera: [0.5, 0.1, 4.4], fov: 30 },
  speaker: { name: 'AURA Column', price: '$249', camera: [0.5, 0.2, 3.6], fov: 28 },
};

const SWATCHES = [
  { name: 'Silver', hex: '#e9ebf0' },
  { name: 'Obsidian', hex: '#1a1c22' },
  { name: 'Violet', hex: '#7c5cff' },
  { name: 'Cyan', hex: '#33e0ff' },
  { name: 'Coral', hex: '#ef476f' },
];

let currentProduct = 'headphones';
let currentGroup = null;
let currentColorable = [];
let colorTarget = new THREE.Color(SWATCHES[0].hex);

function loadProduct(key, colorHex) {
  if (currentGroup) {
    customizerScene.remove(currentGroup);
    currentGroup.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }
  const built = FACTORIES[key](colorHex);
  currentGroup = built.group;
  currentColorable = built.colorable;
  customizerScene.add(currentGroup);
  customizerDrag.target = currentGroup;

  const info = PRODUCT_INFO[key];
  customizerCamera.position.set(...info.camera);
  customizerCamera.fov = info.fov;
  customizerCamera.lookAt(0, key === 'headphones' ? -0.2 : 0, 0);
  customizerCamera.updateProjectionMatrix();

  document.getElementById('customizer-name').textContent = info.name;
  document.getElementById('customizer-price').textContent = info.price;
  document.getElementById('customizer-price-2').textContent = info.price;
}

customizerDrag.target = null;
loadProduct(currentProduct, SWATCHES[0].hex);

updaters.push((dt) => {
  if (!customizerDrag.target) return;
  if (!customizerDrag.state.dragging) customizerDrag.state.rotY += dt * 0.15;
  customizerDrag.target.rotation.y = customizerDrag.state.rotY;
  customizerDrag.target.rotation.x = customizerDrag.state.rotX;

  for (const mesh of currentColorable) {
    mesh.material.color.lerp(colorTarget, dt * 6);
  }
});

const swatchWrap = document.getElementById('swatches');
SWATCHES.forEach((sw, i) => {
  const btn = document.createElement('button');
  btn.className = 'swatch' + (i === 0 ? ' active' : '');
  btn.style.setProperty('--sw', sw.hex);
  btn.title = sw.name;
  btn.addEventListener('click', () => {
    colorTarget = new THREE.Color(sw.hex);
    swatchWrap.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
    btn.classList.add('active');
  });
  swatchWrap.appendChild(btn);
});

document.getElementById('product-tabs').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-product]');
  if (!btn) return;
  currentProduct = btn.dataset.product;
  document.querySelectorAll('#product-tabs button').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  loadProduct(currentProduct, `#${colorTarget.getHexString()}`);
});

document.querySelectorAll('[data-customize]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.customize;
    document.querySelectorAll('#product-tabs button').forEach((b) => {
      b.classList.toggle('active', b.dataset.product === key);
    });
    currentProduct = key;
    loadProduct(key, `#${colorTarget.getHexString()}`);
    document.getElementById('customizer').scrollIntoView({ behavior: 'smooth' });
  });
});

// ---------- Chrome: nav, loader, footer ----------
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

const navToggle = document.getElementById('nav-toggle');
navToggle.addEventListener('click', () => {
  document.body.classList.toggle('nav-open');
});
document.querySelectorAll('.nav-links a, .nav-cta').forEach((a) => {
  a.addEventListener('click', () => document.body.classList.remove('nav-open'));
});

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    document.body.classList.add('ready');
    setTimeout(() => document.getElementById('loader').classList.add('hidden'), 500);
  });
});

// ---------- Main loop ----------
function tick() {
  const dt = Math.min(0.05, clock.getDelta());
  for (const fn of updaters) fn(dt);
  stage.renderAll();
  requestAnimationFrame(tick);
}
tick();
