import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function physMat(color, opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: opts.metalness ?? 0.2,
    roughness: opts.roughness ?? 0.35,
    clearcoat: opts.clearcoat ?? 0.5,
    clearcoatRoughness: opts.clearcoatRoughness ?? 0.25,
    envMapIntensity: opts.envMapIntensity ?? 1.1,
  });
}

const darkMat = () => physMat('#16181e', { metalness: 0.4, roughness: 0.55, clearcoat: 0.1 });
const metalMat = () => physMat('#c9cdd3', { metalness: 0.9, roughness: 0.22, clearcoat: 0 });
const softMat = () => physMat('#1c1e25', { metalness: 0.05, roughness: 0.85, clearcoat: 0 });

function tagColorable(mesh) {
  mesh.userData.colorable = true;
  return mesh;
}

let glowTex = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.25)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  glowTex = new THREE.CanvasTexture(canvas);
  return glowTex;
}

export function createEarbuds(baseColor = '#e7e9ee') {
  const group = new THREE.Group();
  const colorable = [];

  const bodyMat = physMat(baseColor, { metalness: 0.15, roughness: 0.25, clearcoat: 0.7 });

  const bodyW = 1.5;
  const bodyH = 0.85;
  const bodyD = 1.0;
  const bodyY = -0.15;
  const bodyTop = bodyY + bodyH / 2;
  const bodyBackZ = -bodyD / 2;

  const body = new THREE.Mesh(new RoundedBoxGeometry(bodyW, bodyH, bodyD, 4, 0.2), bodyMat);
  body.position.y = bodyY;
  tagColorable(body);
  colorable.push(body);
  group.add(body);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, bodyTop, bodyBackZ);
  group.add(lidPivot);

  const lidW = bodyW;
  const lidH = 0.3;
  const lidD = bodyD * 0.94;
  const lid = new THREE.Mesh(new RoundedBoxGeometry(lidW, lidH, lidD, 4, 0.16), bodyMat.clone());
  lid.position.set(0, lidH / 2, lidD / 2);
  tagColorable(lid);
  colorable.push(lid);
  lidPivot.add(lid);

  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, bodyW * 0.7, 12), metalMat());
  hinge.rotation.z = Math.PI / 2;
  lidPivot.add(hinge);

  function makeBud(x) {
    const bud = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 20), physMat('#f4f5f7', { roughness: 0.2, clearcoat: 0.8 }));
    shell.scale.set(1, 1.15, 1.05);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.3, 16), physMat('#f4f5f7', { roughness: 0.3 }));
    stem.position.set(0, -0.22, 0.02);
    stem.rotation.x = 0.15;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), darkMat());
    tip.position.set(0, -0.02, 0.13);
    bud.add(shell, stem, tip);
    bud.position.set(x, bodyTop - 0.18, 0.05);
    bud.scale.setScalar(0.75);
    return bud;
  }

  const budL = makeBud(-0.22);
  const budR = makeBud(0.22);
  group.add(budL, budR);

  return { group, colorable, lidPivot };
}

export function createHeadphones(baseColor = '#e7e9ee') {
  const group = new THREE.Group();
  const colorable = [];
  const explodeParts = [];

  const shellMat = physMat(baseColor, { metalness: 0.2, roughness: 0.3, clearcoat: 0.6 });

  const band = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.07, 16, 64, Math.PI), shellMat.clone());
  band.rotation.z = Math.PI;
  band.position.y = 0.05;
  tagColorable(band);
  colorable.push(band);
  group.add(band);
  explodeParts.push({
    mesh: band,
    rest: band.position.clone(),
    exploded: band.position.clone().add(new THREE.Vector3(0, 0.4, 0)),
    label: 'Headband',
  });

  function buildSide(sign) {
    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 12), metalMat());
    yoke.position.set(sign * 0.98, -0.45, 0);
    group.add(yoke);
    explodeParts.push({
      mesh: yoke,
      rest: yoke.position.clone(),
      exploded: yoke.position.clone().add(new THREE.Vector3(sign * 0.28, 0.12, 0)),
      label: 'Slider Arm',
    });

    const driver = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 32), metalMat());
    driver.rotation.z = Math.PI / 2;
    driver.position.set(sign * 1.0, -0.65, 0);
    group.add(driver);
    explodeParts.push({
      mesh: driver,
      rest: driver.position.clone(),
      exploded: driver.position.clone().add(new THREE.Vector3(sign * 0.2, 0, 0)),
      label: 'Driver Unit',
    });

    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.32, 32), shellMat.clone());
    shell.rotation.z = Math.PI / 2;
    shell.position.set(sign * 1.1, -0.65, 0);
    tagColorable(shell);
    colorable.push(shell);
    group.add(shell);
    explodeParts.push({
      mesh: shell,
      rest: shell.position.clone(),
      exploded: shell.position.clone().add(new THREE.Vector3(sign * 0.5, 0, 0)),
      label: 'Cup Shell',
    });

    const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.14, 16, 32), softMat());
    cushion.rotation.y = Math.PI / 2;
    cushion.position.set(sign * 1.28, -0.65, 0);
    group.add(cushion);
    explodeParts.push({
      mesh: cushion,
      rest: cushion.position.clone(),
      exploded: cushion.position.clone().add(new THREE.Vector3(sign * 0.95, 0, 0)),
      label: 'Ear Cushion',
    });
  }

  buildSide(-1);
  buildSide(1);

  return { group, colorable, explodeParts };
}

export function createSpeaker(baseColor = '#e7e9ee') {
  const group = new THREE.Group();
  const colorable = [];

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.58, 1.5, 32),
    physMat(baseColor, { metalness: 0.1, roughness: 0.6, clearcoat: 0.15 })
  );
  tagColorable(body);
  colorable.push(body);
  group.add(body);

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.06, 32), darkMat());
  top.position.y = 0.78;
  group.add(top);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 32), darkMat());
  base.position.y = -0.78;
  group.add(base);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.018, 12, 48),
    new THREE.MeshBasicMaterial({ color: '#33e0ff' })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.35;
  group.add(ring);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: '#33e0ff',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glow.scale.set(1.6, 1.6, 1);
  glow.position.y = -0.35;
  group.add(glow);

  return { group, colorable };
}

export const FACTORIES = {
  earbuds: createEarbuds,
  headphones: createHeadphones,
  speaker: createSpeaker,
};
