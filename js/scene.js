import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export class SceneStage {
  constructor() {
    this.canvas = document.getElementById('gl');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(0x000000, 0);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.slots = [];
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
  }

  createScene() {
    const scene = new THREE.Scene();
    scene.environment = this.envMap;

    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(3, 4, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x8ab4ff, 1.1);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    const fill = new THREE.HemisphereLight(0x8899ff, 0x0a0a0c, 0.55);
    scene.add(fill);

    return scene;
  }

  makeCamera(fov = 32) {
    return new THREE.PerspectiveCamera(fov, 1, 0.1, 50);
  }

  register(el, scene, camera) {
    const slot = { el, scene, camera, visible: true };
    const io = new IntersectionObserver(
      ([entry]) => {
        slot.visible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    io.observe(el);
    this.slots.push(slot);
    return slot;
  }

  renderAll() {
    const r = this.renderer;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    r.setScissorTest(false);
    r.clear();
    r.setScissorTest(true);

    for (const slot of this.slots) {
      if (!slot.visible) continue;
      const rect = slot.el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh || rect.right < 0 || rect.left > vw) continue;

      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const x = Math.round(rect.left);
      const y = Math.round(vh - rect.bottom);

      slot.camera.aspect = width / height;
      slot.camera.updateProjectionMatrix();

      r.setViewport(x, y, width, height);
      r.setScissor(x, y, width, height);
      r.render(slot.scene, slot.camera);
    }
  }
}
