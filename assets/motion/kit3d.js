// Objek 3D bermerek CMS. Bentuk mesin sengaja generik: tanpa merek pabrikan.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const C = { navy: 0x022b59, blue: 0x0b60b4, red: 0xec462f, light: 0xc4e2f4, white: 0xffffff, body: 0xf1f5f9 };
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, ...o });
const box = (w, h, d, m, r = 0.05) => {
  const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
  x.castShadow = x.receiveShadow = true;
  return x;
};
const at = (o, x, y, z) => (o.position.set(x, y, z), o);
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));

function copier() {
  const g = new THREE.Group();
  const white = mat(C.body), navy = mat(C.navy), blue = mat(C.blue), dark = mat(0x01183a, { roughness: 0.7 });
  // Laci kertas
  for (let i = 0; i < 3; i++) {
    g.add(at(box(2.2, 0.5, 1.7, white, 0.06), 0, 0.3 + i * 0.53, 0));
    g.add(at(box(0.9, 0.09, 0.06, navy, 0.03), 0, 0.38 + i * 0.53, 0.86));
  }
  for (const x of [-0.85, 0.85]) for (const z of [-0.6, 0.6]) g.add(at(box(0.18, 0.16, 0.18, dark, 0.05), x, 0, z));
  // Badan tengah dengan rongga hasil cetak
  g.add(at(box(2.2, 0.5, 1.7, blue, 0.07), 0, 1.9, 0));
  g.add(at(box(0.34, 0.85, 1.7, white, 0.07), -0.93, 2.5, 0));
  g.add(at(box(2.0, 0.85, 0.3, dark, 0.05), 0.1, 2.5, -0.7));
  const tray = at(box(1.7, 0.07, 1.25, navy, 0.03), 0.2, 2.2, 0.05);
  tray.rotation.z = 0.06;
  g.add(tray);
  // Pemindai
  g.add(at(box(2.2, 0.34, 1.7, white, 0.07), 0, 3.05, 0));
  g.add(at(box(1.85, 0.02, 1.35, mat(0x0a2342, { roughness: 0.08 }), 0.01), 0, 3.225, 0));
  const beam = at(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 1.3), new THREE.MeshBasicMaterial({ color: 0xe6f6ff })), 0, 3.245, 0);
  const glow = at(new THREE.PointLight(0x9bdcff, 0, 3.2, 1.4), 0, 3.4, 0);
  g.add(beam, glow);
  // Tutup dengan engsel di belakang
  const lid = at(new THREE.Group(), 0, 3.24, -0.82);
  lid.add(at(box(2.2, 0.18, 1.66, blue, 0.07), 0, 0.1, 0.82));
  lid.add(at(box(1.15, 0.24, 1.2, white, 0.09), -0.42, 0.27, 0.78));
  g.add(lid);
  // Panel layar
  const panel = at(new THREE.Group(), 0.72, 3.02, 1.02);
  panel.rotation.x = -0.75;
  panel.add(box(0.86, 0.52, 0.1, navy, 0.05));
  panel.add(at(box(0.54, 0.36, 0.03, new THREE.MeshBasicMaterial({ color: 0x7cc7f2 }), 0.02), -0.1, 0, 0.055));
  panel.add(at(box(0.1, 0.1, 0.04, new THREE.MeshBasicMaterial({ color: C.red }), 0.045), 0.31, -0.1, 0.055));
  g.add(panel);
  // Kertas keluar
  const sheets = [0, 1, 2].map((i) => {
    const s = new THREE.Group();
    s.add(box(1.1, 0.014, 0.85, mat(C.white, { roughness: 0.9, clearcoat: 0 }), 0.006));
    for (let k = 0; k < 4; k++) s.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.004, k ? 0.62 : 0.36), new THREE.MeshBasicMaterial({ color: k ? 0xa9bdd2 : C.blue })), 0.38 - k * 0.2, 0.011, k ? 0 : -0.13));
    s.rotation.z = 0.06;
    g.add(s);
    return s;
  });
  g.position.y = -1.75;
  const root = new THREE.Group();
  root.add(g);
  return {
    root,
    frame(t, dur) {
      const intro = ease(t / 0.7);
      root.scale.setScalar(0.7 + 0.3 * intro);
      root.rotation.y = -0.95 + 0.55 * intro + Math.sin((t / dur) * Math.PI) * 0.12;
      // Tutup terbuka, cahaya memindai, tutup menutup, kertas keluar
      lid.rotation.x = -0.62 * smooth((t - 0.5) / 0.6) * (1 - smooth((t - 2.1) / 0.5));
      const s = smooth((t - 1.0) / 1.0);
      const on = smooth((t - 0.9) / 0.15) * (1 - smooth((t - 2.05) / 0.2));
      beam.position.x = glow.position.x = -0.85 + 1.7 * s;
      beam.visible = on > 0.01;
      glow.intensity = 9 * on;
      sheets.forEach((o, i) => {
        const p = ease((t - 2.4 - i * 0.38) / 0.55);
        o.visible = p > 0;
        o.position.set(-0.55 + 0.85 * p, 2.27 + i * 0.022 + 0.05 * p, 0.12 + i * 0.03);
      });
    },
  };
}

function toner() {
  const g = new THREE.Group();
  const add = (r, h, m, y) => { const c = at(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64), m), 0, y, 0); c.castShadow = c.receiveShadow = true; g.add(c); };
  add(0.62, 2.9, mat(C.navy), 0);
  add(0.7, 0.62, mat(C.blue), 1.6);
  add(0.66, 0.16, mat(C.white), 1.2);
  add(0.7, 0.34, mat(C.body), -1.55);
  add(0.3, 0.3, mat(C.red), -1.8);
  g.add(at(box(0.9, 1.3, 0.12, mat(C.white), 0.05), 0, -0.1, 0.58));
  g.add(at(box(0.6, 0.12, 0.04, mat(C.blue), 0.02), 0, 0.25, 0.65));
  g.add(at(box(0.6, 0.08, 0.04, mat(C.light), 0.02), 0, 0.02, 0.65));
  g.add(at(box(0.6, 0.08, 0.04, mat(C.light), 0.02), 0, -0.18, 0.65));
  g.rotation.z = -0.5;
  return spin(g, 0.35);
}

function paper() {
  const g = new THREE.Group();
  const m = mat(C.white, { roughness: 0.85, clearcoat: 0 });
  for (let i = 0; i < 9; i++) { const s = at(box(2.1, 0.07, 2.8, i % 4 === 3 ? mat(C.light) : m, 0.015), Math.sin(i * 2.1) * 0.05, i * 0.085, Math.cos(i * 1.7) * 0.05); s.rotation.y = Math.sin(i * 3.3) * 0.035; g.add(s); }
  // Tanda centang, mengambil gestur logo
  const v = new THREE.Shape([[-0.75, 0.15], [-0.45, 0.32], [-0.18, -0.12], [0.85, 0.95], [-0.16, -0.62]].map((p) => new THREE.Vector2(...p)));
  const c = new THREE.Mesh(new THREE.ExtrudeGeometry(v, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), mat(C.red));
  c.rotation.x = -Math.PI / 2; c.position.set(0, 0.74, 0.1); c.castShadow = true;
  g.add(c);
  g.rotation.x = 0.55;
  g.position.y = -0.2;
  return spin(g, 0.4);
}

function wrench() {
  const s = new THREE.Shape();
  const a = 0.62; // bukaan rahang
  s.moveTo(-0.24, -1.21); s.lineTo(-0.24, 0.75);
  s.absarc(0, 1.35, 0.72, -Math.PI / 2 - 0.35, Math.PI / 2 + a, true);
  s.lineTo(-0.3, 1.35); s.lineTo(0, 1.12); s.lineTo(0.3, 1.35);
  s.absarc(0, 1.35, 0.72, Math.PI / 2 - a, -Math.PI / 2 + 0.35, true);
  s.lineTo(0.24, 0.75); s.lineTo(0.24, -1.21);
  s.absarc(0, -1.6, 0.46, 1.02, Math.PI - 1.02, true);
  const hole = new THREE.Path(); hole.absarc(0, -1.62, 0.2, 0, Math.PI * 2); s.holes.push(hole);
  const w = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 48 }), mat(C.blue));
  w.position.z = -0.12; w.castShadow = true;
  const g = new THREE.Group(); g.add(w);
  g.add(at(box(0.2, 1.5, 0.1, mat(C.light), 0.04), 0, -0.35, 0.16));
  g.rotation.z = -0.6;
  return spin(g, 0.5);
}

function spin(g, amp) {
  const root = new THREE.Group(); root.add(g);
  return { root, frame(t, dur) {
    const i = ease(t / 0.6);
    root.scale.setScalar(0.4 + 0.6 * i);
    root.rotation.y = -1.6 * (1 - i) + Math.sin((t / dur) * Math.PI * 2) * amp;
    root.position.y = Math.sin((t / dur) * Math.PI * 2) * 0.07;
  } };
}

const MODELS = { copier, toner, paper, wrench };

// Ubah objek jadi gambar garis: bidang biru tua menutup garis di belakangnya, garis tepi terang tergambar bertahap
function jadiGaris(root) {
  const isi = new THREE.MeshBasicMaterial({ color: C.navy, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5 });
  const tinta = (color) => new LineMaterial({ color, linewidth: 4.5 });
  const garis = tinta(C.light), aksen = tinta(0xffd21f);
  const all = [], list = []; root.traverse((o) => o.isMesh && list.push(o)); root.traverse((o) => { if (o.isPointLight) o.visible = false; });
  for (const o of list) {
    const q = o.geometry.parameters, terang = o.material.isMeshBasicMaterial;
    const g = q?.width ? new THREE.BoxGeometry(q.width, q.height, q.depth) : o.geometry;
    const l = new LineSegments2(new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(g, 28)), terang ? aksen : garis);
    l.userData.n = l.geometry.instanceCount;
    o.add(l); o.material = isi; o.castShadow = o.receiveShadow = false; all.push(l);
  }
  return (t) => all.forEach((l, i) => { l.geometry.instanceCount = Math.ceil(l.userData.n * smooth((t - (i / all.length) * 0.7) / 0.5)); l.visible = l.geometry.instanceCount > 0; });
}

export function scene3d(model, w, h, { garis = false } = {}) {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(w, h, false);
  r.setClearColor(0, 0);
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NeutralToneMapping;
  const s = new THREE.Scene();
  s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
  s.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3.5, 6, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  s.add(key);
  const cam = new THREE.PerspectiveCamera(26, w / h, 0.1, 50);
  const tall = model === 'copier';
  cam.position.set(0, tall ? 3.1 : 1.6, tall ? 10.6 : 10.5);
  cam.lookAt(0, tall ? 0.1 : 0, 0);
  const m = MODELS[model]();
  s.add(m.root);
  const gambar = garis && jadiGaris(m.root);
  if (garis) r.toneMapping = THREE.NoToneMapping;
  return { canvas: r.domElement, frame(t, dur) { m.frame(t, dur); if (gambar) gambar(t); r.render(s, cam); } };
}
