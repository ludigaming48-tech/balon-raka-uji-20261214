// VIDEO 09 — "Balon Raksasa Tanpa Setir" (nomor 5, 14 Des 2026).
// Set 3D bersih bidang besar + tokoh cutout datar bergaris tegas (keluarga gajah XcJhN8CZ4EE),
// kain balon satu permukaan parametrik deterministik (bukan simulasi), timing dari suara H nyata.
// Keselamatan staging nomor 3/4: Raka bersyal jauh dari kipas menyala, tidak ada orang di bawah
// mulut saat api menyala, badan tidak condong keluar keranjang, katup dibuka perlahan.
import '@fontsource/archivo-black/400.css';
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Character, type PersonP} from './engine/chars/rig';
import {CAPS, TOTAL} from './timing';

export {TOTAL};
type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const eio = (t: number) => { t = cl(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const l3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const keys3 = (a: V3, b: V3, c: V3, t: number): V3 => t < 0.5 ? l3(a, b, eio(t * 2)) : l3(b, c, eio((t - 0.5) * 2));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const INK = '#241a20';

// ---------- tekstur kanvas ----------
const texCache = new Map<string, THREE.Texture>();
function makeTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  let t = texCache.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(key, t); return t;
}
// panel kain: merah-krem berselang, nat ink tegas, rok mulut gelap di bawah (v=0), pita di bahu
const kainTex = () => makeTex('kain', 1024, 1024, (g) => {
  const N = 16, s = 1024 / N;
  for (let i = 0; i < N; i++) {
    g.fillStyle = i % 2 ? '#f2cf96' : '#b91408'; g.fillRect(i * s, 0, s, 1024);
    g.fillStyle = i % 2 ? 'rgba(180,140,90,0.13)' : 'rgba(90,10,8,0.16)';
    g.fillRect(i * s + s * 0.62, 0, s * 0.38, 1024); // sisi teduh tiap panel, bacaan bentuk
  }
  g.fillStyle = '#2e3a5c'; g.fillRect(0, 1024 * 0.13, 1024, 1024 * 0.055); // pita bahu biru dongker
  g.fillStyle = '#33302e'; g.fillRect(0, 1024 * 0.90, 1024, 1024 * 0.10);  // rok mulut gelap
  g.strokeStyle = INK; g.lineWidth = 7;
  for (let i = 0; i <= N; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 1024); g.stroke(); }
  g.lineWidth = 5;
  for (const y of [0.13, 0.185, 0.42, 0.66, 0.90]) { g.beginPath(); g.moveTo(0, 1024 * y); g.lineTo(1024, 1024 * y); g.stroke(); }
});
const anyamTex = () => makeTex('anyam', 512, 512, (g) => {
  g.fillStyle = '#6b4c2c'; g.fillRect(0, 0, 512, 512);
  const n = 8, s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const hor = (i + j) % 2 === 0;
    g.fillStyle = ['#cfa06a', '#c09258', '#d8ac74'][Math.floor(rnd(i * 7 + j) * 3)];
    g.beginPath(); g.roundRect(i * s + 3, j * s + 3, s - 6, s - 6, 12); g.fill();
    g.strokeStyle = 'rgba(70,45,22,0.55)'; g.lineWidth = 3;
    for (let k = 1; k < 4; k++) { g.beginPath();
      if (hor) { g.moveTo(i * s + 6, j * s + k * s / 4); g.lineTo((i + 1) * s - 6, j * s + k * s / 4); }
      else { g.moveTo(i * s + k * s / 4, j * s + 6); g.lineTo(i * s + k * s / 4, (j + 1) * s - 6); }
      g.stroke(); }
  }
});
const kayuTex = () => makeTex('kayu', 512, 512, (g) => {
  g.fillStyle = '#8a653f'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = i % 3 ? 'rgba(70,45,24,0.35)' : 'rgba(180,140,90,0.4)'; g.lineWidth = 2 + rnd(i) * 4;
    g.beginPath(); const x = rnd(i * 3) * 512; g.moveTo(x, 0);
    g.bezierCurveTo(x + 14, 170, x - 14, 340, x + 6, 512); g.stroke();
  }
  g.fillStyle = 'rgba(36,26,32,0.8)';
  for (let i = 0; i <= 4; i++) g.fillRect(0, i * 128 - 3, 512, 6);
});
const bataTex = () => makeTex('bata', 512, 512, (g) => {
  g.fillStyle = '#d9bd92'; g.fillRect(0, 0, 512, 512);
  const rh = 64;
  for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) {
    g.fillStyle = ['#f0d3a2', '#e9c996', '#f4d9ae'][Math.floor(rnd(r * 9 + i) * 3)];
    g.fillRect(i * 170 + (r % 2) * 85 + 4, r * rh + 4, 162, rh - 8);
  }
});
// genting: baris besar kontras sedang + nat ink tipis (detail terpilih atap, ronde perbaikan)
const atapTex = () => makeTex('atap', 512, 256, (g) => {
  g.fillStyle = '#6e564a'; g.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 5; r++) for (let i = -1; i < 9; i++) {
    g.fillStyle = ['#8a6a58', '#7d6050', '#94735e'][Math.floor(rnd(r * 11 + i) * 3)];
    g.beginPath(); g.roundRect(i * 64 + (r % 2) * 32 + 3, r * 52 + 3, 58, 48, 10); g.fill();
    g.fillStyle = 'rgba(36,26,32,0.35)'; g.fillRect(i * 64 + (r % 2) * 32 + 3, r * 52 + 43, 58, 7);
  }
});
// papan angka festival: keadaan 0 kosong-berjudul, 1 kubus panas, 2 dua kubus, 3 balok miring ke 34 kg
const papanTex = (st: number) => makeTex('papan' + st, 1024, 800, (g) => {
  g.fillStyle = '#f7ecd2'; g.fillRect(0, 0, 1024, 800);
  g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(10, 10, 1004, 780);
  g.fillStyle = '#22365e'; g.textAlign = 'center';
  g.font = '900 74px "Archivo Black", sans-serif'; g.fillText('SATU CONTOH', 512, 104);
  const cube = (x: number, y: number, s: number, c1: string, c2: string, c3: string) => {
    const d = s * 0.34;
    g.lineWidth = 10; g.strokeStyle = INK; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + d, y - d); g.lineTo(x + s + d, y - d); g.lineTo(x + s, y); g.closePath();
    g.fillStyle = c3; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x + s, y); g.lineTo(x + s + d, y - d); g.lineTo(x + s + d, y + s - d); g.lineTo(x + s, y + s); g.closePath();
    g.fillStyle = c2; g.fill(); g.stroke();
    g.beginPath(); g.rect(x, y, s, s); g.fillStyle = c1; g.fill(); g.stroke();
  };
  const tilt = st >= 3 ? 0.10 : 0; // balok miring turun ke sisi 34 kg (kanan)
  const by = 560;
  g.save(); g.translate(512, by); g.rotate(tilt);
  g.fillStyle = '#6b4c30'; g.fillRect(-430, -14, 860, 28);
  g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(-430, -14, 860, 28);
  g.restore();
  g.beginPath(); g.moveTo(512 - 70, 700); g.lineTo(512 + 70, 700); g.lineTo(512, by + 8); g.closePath();
  g.fillStyle = '#39424c'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  const dropL = -Math.sin(tilt) * 250, dropR = Math.sin(tilt) * 250;
  if (st >= 1) {
    cube(150, by - 14 - 230 + dropL, 230, '#d94a22', '#a83214', '#f07a3a');
    g.fillStyle = '#fff'; g.font = '900 62px "Archivo Black", sans-serif';
    g.fillText('28 m³', 265, by - 150 + dropL);
    g.fillStyle = INK; g.font = '900 44px "Archivo Black", sans-serif';
    g.fillText('UDARA PANAS', 265, 742);
    g.fillStyle = '#b9180d'; g.font = '900 84px "Archivo Black", sans-serif';
    g.fillText('±22,5 kg', 265, 200);
  }
  if (st >= 2) {
    cube(610, by - 14 - 230 + dropR, 230, '#5b84b8', '#3c5f8c', '#84a8d0');
    g.fillStyle = '#fff'; g.font = '900 62px "Archivo Black", sans-serif';
    g.fillText('28 m³', 725, by - 150 + dropR);
    g.fillStyle = INK; g.font = '900 44px "Archivo Black", sans-serif';
    g.fillText('UDARA BIASA', 725, 742);
    g.fillStyle = '#2e4a74'; g.font = '900 84px "Archivo Black", sans-serif';
    g.fillText('±34 kg', 725, 200);
  }
});

// ---------- primitif + ink set tegas ----------
const M: React.FC<{c?: string; map?: THREE.Texture; flat?: boolean; side?: THREE.Side; rough?: number}> =
  ({c = '#ffffff', map, flat, side, rough = 1}) => <meshStandardMaterial color={c} map={map} flatShading={flat} side={side} roughness={rough} metalness={0} />;
const Box: React.FC<{p: V3; s: V3; c?: string; map?: THREE.Texture; r?: V3; noCast?: boolean}> = ({p, s, c, map, r, noCast}) => (
  <mesh position={p} rotation={r} castShadow={!noCast} receiveShadow><boxGeometry args={s} /><M c={c} map={map} /></mesh>);
const Cyl: React.FC<{p: V3; rt: number; rb?: number; h: number; c?: string; map?: THREE.Texture; r?: V3; seg?: number; open?: boolean; side?: THREE.Side}> =
  ({p, rt, rb, h, c, map, r, seg = 24, open, side}) => (
    <mesh position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[rt, rb ?? rt, h, seg, 1, open]} /><M c={c} map={map} side={side} /></mesh>);
const Rod: React.FC<{a: V3; b: V3; r: number; c: string}> = ({a, b, r, c}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length() || 0.001;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} castShadow>
    <cylinderGeometry args={[r, r, len, 8]} /><M c={c} /></mesh>;
};
// siluet ink: cangkang hitam BackSide sedikit lebih besar (pohon, kain) — terbaca di strip, bukan 1px
const InkBall: React.FC<{p: V3; r: number; c: string; sy?: number}> = ({p, r, c, sy = 0.86}) => <>
  <mesh position={p} scale={[1.055, sy * 1.07, 1.055]}><icosahedronGeometry args={[r, 2]} />
    <meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
  <mesh position={p} scale={[1, sy, 1]} castShadow receiveShadow><icosahedronGeometry args={[r, 2]} /><M c={c} flat /></mesh>
</>;

const Sky = () => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {},
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 v; void main(){
      float h = normalize(v).y;
      vec3 top = vec3(0.110,0.322,0.737); vec3 mid = vec3(0.184,0.443,0.847);
      vec3 hor = vec3(0.318,0.569,0.890); vec3 haze = vec3(0.494,0.604,0.741);
      vec3 c = h > 0.16 ? mix(mid, top, smoothstep(0.16,0.62,h)) : mix(hor, mid, smoothstep(-0.02,0.16,h));
      c = mix(haze, c, smoothstep(-0.015, 0.055, h));
      gl_FragColor = vec4(c,1.0); }`,
  }), []);
  return <mesh material={mat} renderOrder={-10}><sphereGeometry args={[160, 32, 16]} /></mesh>;
};
const Cloud: React.FC<{p: V3; s: number}> = ({p, s}) => (
  <group position={p} scale={s}>
    {([[0, 0, 0, 1.7], [1.4, -0.14, 0, 1.15], [-1.4, -0.16, 0, 1.1], [0.5, 0.3, 0, 1.05]] as number[][]).map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} scale={[1, 0.40, 0.55]}><sphereGeometry args={[r, 20, 14]} />
        <meshStandardMaterial color="#f4f6f2" roughness={1} /></mesh>))}
  </group>);

// ---------- kain balon: satu permukaan parametrik ----------
// RONDE PERBAIKAN NOMOR 5: profil balon udara sungguhan — mulut sempit, leher panjang menanjak,
 // bahu terlebar di 70% tinggi, puncak membulat landai. Profil lama terlebar di 56% dan membola.
const PROF: [number, number][] = [[0, 0.48], [0.06, 0.63], [0.16, 1.04], [0.32, 1.56], [0.52, 1.92], [0.70, 2.02], [0.84, 1.88], [0.93, 1.50], [0.98, 1.04], [1, 0.64]];
function profile(u: number) {
  for (let i = 1; i < PROF.length; i++) if (u <= PROF[i][0]) {
    const [a, ra] = PROF[i - 1], [b, rb] = PROF[i];
    return lerp(ra, rb, sm((u - a) / (b - a)));
  }
  return 0.64;
}
export type KainP = {mouth: V3; inflate: number; upright: number; dir?: V3; sway?: number; valve?: number; t?: number};
const H_KAIN = 4.9, L_KAIN = 6.6;
function kainRadius(u: number, inf: number) {
  const p = profile(u);
  const lemas = 0.16 + p * 0.40;
  let r = lerp(lemas, p, sm(inf));
  if (u < 0.07) r = lerp(lerp(0.17, 0.48, sm(cl(inf * 1.7))), r, u / 0.07);
  return r;
}
function kainAxis(u: number, P: KainP): V3 {
  const dir = P.dir ?? [-0.52, 0, -0.86];
  const flat = lerp(0.30, 0.90, sm(P.inflate));
  const rV = kainRadius(u, P.inflate) * flat;
  const len = L_KAIN * lerp(0.94, 0.86, sm(P.inflate));
  const rebah: V3 = [
    P.mouth[0] + dir[0] * len * u + Math.sin(u * 3.1) * 0.18 * (1 - P.inflate) * -dir[2],
    lerp(P.mouth[1], rV + 0.03, sm(cl(u / 0.14))),
    P.mouth[2] + dir[2] * len * u + Math.sin(u * 3.1) * 0.18 * (1 - P.inflate) * dir[0],
  ];
  const tegak: V3 = [P.mouth[0] + (P.sway ?? 0) * Math.sin(u * Math.PI * 0.62), P.mouth[1] + H_KAIN * u, P.mouth[2]];
  const ku = sm(cl((P.upright - u * 0.20) / 0.80));
  return l3(rebah, tegak, ku);
}
function kainGeom(P: KainP, off: number) {
  const NU = 40, NT = 44, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const flat = lerp(lerp(0.30, 0.90, sm(P.inflate)), 1, sm(P.upright));
  for (let i = 0; i <= NU; i++) {
    const u = i / NU, c = new THREE.Vector3(...kainAxis(u, P));
    const c2 = new THREE.Vector3(...kainAxis(cl(u + 0.02), P)), c1 = new THREE.Vector3(...kainAxis(cl(u - 0.02), P));
    const T = c2.sub(c1).normalize();
    const ref = Math.abs(T.z) > 0.85 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
    const A = new THREE.Vector3().crossVectors(ref, T).normalize();
    const B = new THREE.Vector3().crossVectors(T, A).normalize();
    const r0 = kainRadius(u, P.inflate) + off;
    for (let j = 0; j <= NT; j++) {
      const th = j / NT * Math.PI * 2;
      // kerut gelombang besar yang menyusut saat terisi, bukan noise halus
      const kerut = 1 + (1 - sm(P.inflate)) * (0.13 * Math.sin(th * 7 + u * 22) + 0.07 * Math.sin(u * 34 + th * 2))
        + 0.012 * Math.sin(th * 16);
      const o = A.clone().multiplyScalar(Math.cos(th)).add(B.clone().multiplyScalar(Math.sin(th))).multiplyScalar(r0 * kerut);
      o.y *= flat;
      const v = c.clone().add(o);
      pos.push(v.x, Math.max(0.015, v.y), v.z); uv.push(j / NT, u);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) {
    const a = i * (NT + 1) + j, b = a + NT + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const Kain: React.FC<KainP> = (P) => {
  const top = kainAxis(1, P), valve = P.valve ?? 0;
  const tegak = P.upright > 0.6;
  return <group>
    <mesh geometry={kainGeom(P, 0.045)}><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    <mesh geometry={kainGeom(P, 0)} castShadow receiveShadow>
      <meshStandardMaterial map={kainTex()} roughness={0.92} side={THREE.DoubleSide} /></mesh>
    {/* bagian dalam mulut gelap satu bidang */}
    {tegak && <mesh position={[P.mouth[0], P.mouth[1] + 0.58, P.mouth[2]]} rotation={[Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.84, 24]} /><meshBasicMaterial color="#1c1410" side={THREE.DoubleSide} /></mesh>}
    {/* katup parasut puncak: cakram panel, membuka sedikit + miring, celah gelap di bawahnya */}
    {tegak && <>
      <mesh position={[top[0], top[1] - 0.04, top[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.62, 28]} /><meshBasicMaterial color="#1c1410" side={THREE.DoubleSide} /></mesh>
      <group position={[top[0] + valve * 0.30, top[1] + 0.10 - valve * 0.16, top[2]]} rotation={[0, 0, -valve * 0.55]}>
        <mesh scale={[1.06, 0.34, 1.06]}><sphereGeometry args={[0.68, 28, 14]} />
          <meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
        <mesh scale={[1, 0.30, 1]} castShadow><sphereGeometry args={[0.68, 28, 14]} />
          <meshStandardMaterial map={kainTex()} roughness={0.92} /></mesh>
        <Cyl p={[0, 0.16, 0]} rt={0.07} h={0.10} c="#39424c" seg={12} />
      </group>
    </>}
  </group>;
};
// tali katup merah menyusuri permukaan depan kain dari puncak ke tangan di keranjang
const TaliKatup: React.FC<{mouth: V3; hand: V3; sway?: number}> = ({mouth, hand, sway = 0}) => {
  const pts: V3[] = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, r = kainRadius(u, 1);
    pts.push([mouth[0] + 0.52 + sway * Math.sin(u * Math.PI * 0.62), mouth[1] + H_KAIN * u,
      mouth[2] + Math.sqrt(Math.max(0.02, r * r - 0.27)) + 0.045]);
  }
  return <group>
    <Rod a={hand} b={pts[0]} r={0.034} c="#a81d10" />
    {pts.slice(0, -1).map((p, i) => <Rod key={i} a={p} b={pts[i + 1]} r={0.030} c="#a81d10" />)}
    {/* gagang tarik kayu persis di titik tangan: kontak terbaca di ECU, bukan tali tipis hilang */}
    <Rod a={[hand[0] - 0.13, hand[1], hand[2]]} b={[hand[0] + 0.13, hand[1], hand[2]]} r={0.038} c="#7a5230" />
    {[1, -1].map((sx) => <mesh key={sx} position={[hand[0] + sx * 0.14, hand[1], hand[2]]} castShadow>
      <sphereGeometry args={[0.052, 12, 10]} /><M c="#5a3c20" /></mesh>)}
  </group>;
};
// ---------- keranjang + rangka + pembakar + api ----------
export const valveAt = (b: V3): V3 => [b[0] + 0.08, b[1] + 1.22, b[2] + 0.82];
export const valveGrip = (b: V3, side: number): V3 => [b[0] + 0.02 + side * 0.11, b[1] + 1.37, b[2] + 0.82];
export const nozzleAt = (b: V3): V3 => [b[0], b[1] + 2.30, b[2]];
// API RONDE PERBAIKAN: bukan kerucut padat. Empat selubung tetes (lathe) dengan shader fresnel —
 // tengah pekat, siluet meluruh transparan, ujung menipis dan bergelombang, denyut deterministik dari t.
let flameGeomCache: THREE.BufferGeometry | null = null;
function flameGeom() {
  if (flameGeomCache) return flameGeomCache;
  const NV = 26, NT = 30, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= NV; i++) {
    const v = i / NV;
    const r = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.68)), 0.80); // pangkal sempit, perut 41%, ujung lancip
    for (let j = 0; j <= NT; j++) {
      const th = j / NT * Math.PI * 2;
      pos.push(Math.cos(th) * r, v, Math.sin(th) * r); uv.push(j / NT, v);
    }
  }
  for (let i = 0; i < NV; i++) for (let j = 0; j < NT; j++) {
    const a = i * (NT + 1) + j, b = a + NT + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  flameGeomCache = g; return g;
}
const FlameLayer: React.FC<{r: number; len: number; c1: string; c2: string; o: number; t: number; ph: number; ro: number}> =
  ({r, len, c1, c2, o, t, ph, ro}) => {
    const mat = useMemo(() => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.FrontSide,
      uniforms: {uT: {value: 0}, uPh: {value: ph}, uO: {value: o},
        uC1: {value: new THREE.Color(c1)}, uC2: {value: new THREE.Color(c2)}},
      vertexShader: `uniform float uT; uniform float uPh; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ vUv = uv; vec3 p = position; float v = uv.y;
          float th = atan(position.z, position.x);
          float rip = 1.0 + (sin(th*5.0 + v*15.0 - uT*30.0 + uPh)*0.16 + sin(th*3.0 - v*9.0 - uT*21.0)*0.10) * v * (1.0-v*0.55);
          p.xz *= rip;
          p.x += sin(uT*17.0 + uPh + v*6.0) * 0.10 * v*v;
          p.z += cos(uT*13.0 + uPh + v*5.0) * 0.07 * v*v;
          vec4 mv = modelViewMatrix * vec4(p,1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uO; uniform vec3 uC1; uniform vec3 uC2; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ float v = vUv.y;
          float edge = abs(dot(normalize(vN), normalize(vV)));
          float a = uO * pow(edge, 1.35) * (1.0 - smoothstep(0.58, 1.0, v) * 0.88) * smoothstep(0.0, 0.05, v);
          gl_FragColor = vec4(mix(uC1, uC2, v), a); }`,
    }), [c1, c2, o, ph]);
    mat.uniforms.uT.value = t;
    return <mesh geometry={flameGeom()} material={mat} scale={[r, len, r]} renderOrder={ro} />;
  };
const Flame: React.FC<{a: V3; b: V3; k: number; t: number}> = ({a, b, k, t}) => {
  if (k <= 0.02) return null;
  const flick = 1 + Math.sin(t * 31) * 0.05 + Math.sin(t * 47) * 0.035;
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A), len = d.length() * cl(k) * flick || 0.01;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const w = (0.82 + 0.18 * cl(k)) * (1 + Math.sin(t * 39) * 0.05);
  return <group position={A} quaternion={q}>
    <FlameLayer r={0.265 * w} len={len} c1="#d94a12" c2="#f07a18" o={0.50} t={t} ph={0} ro={8} />
    <FlameLayer r={0.150 * w} len={len * 0.86} c1="#f59a1f" c2="#ffc93a" o={0.78} t={t} ph={2.1} ro={9} />
    <FlameLayer r={0.100 * w} len={len * 0.64} c1="#ffd968" c2="#fff3c0" o={0.98} t={t} ph={4.2} ro={10} />
    <FlameLayer r={0.095 * w} len={len * 0.24} c1="#2f6fd4" c2="#6fb7ff" o={0.92} t={t} ph={1.3} ro={11} />
    {[0,1,2,3].map((i)=>{ const a=i*1.7+t*2.3, off=0.13+0.05*Math.sin(t*23+i*2.0);
      return <group key={i} position={[Math.cos(a)*off, len*0.10, Math.sin(a)*off]} rotation={[Math.sin(a)*0.20,0,Math.cos(a)*0.20]}>
        <FlameLayer r={0.085*w} len={len*(0.62+0.16*Math.sin(t*19+i*2.4))} c1="#e05a10" c2="#ffb02e" o={0.66} t={t} ph={i*1.9+0.7} ro={9} /></group>; })}
    {Array.from({length:22}).map((_,i)=>{ const u=(t*(0.9+rnd(i)*0.9)+rnd(i*3))%1, a=rnd(i*7)*6.28;
      return <mesh key={'b'+i} position={[Math.cos(a)*(0.05+u*0.24), u*len*1.05, Math.sin(a)*(0.05+u*0.20)]} renderOrder={12}>
        <sphereGeometry args={[0.016+0.012*(1-u),6,5]} /><meshBasicMaterial color={i%3?'#ffcf5a':'#ff7a1e'} transparent opacity={0.95*(1-u)} depthWrite={false} /></mesh>; })}
    <pointLight position={[0, len * 0.4, 0]} intensity={8 * k} distance={6} color="#ff9a3a" />
  </group>;
};
// riak udara panas tipis (puncak/mulut), selektif dan kausal
const Riak: React.FC<{p: V3; k: number; t: number}> = ({p, k, t}) => k <= 0.02 ? null : <group>
  {Array.from({length:34}).map((_, i) => {
    const u = (t * (0.35 + rnd(i) * 0.35) + rnd(i * 3)) % 1, a = rnd(i * 7) * 6.28;
    return <mesh key={i} position={[p[0] + Math.cos(a) * (0.08 + u * 0.55) + Math.sin(t * 7 + i) * 0.08 * u, p[1] + u * 1.7, p[2] + Math.sin(a) * (0.08 + u * 0.4)]}
      scale={[0.55, 2.4, 0.55]} renderOrder={6}>
      <sphereGeometry args={[0.035 + u * 0.05, 8, 6]} />
      <meshBasicMaterial color="#ffe2b0" transparent opacity={0.55 * k * (1 - u)} depthWrite={false} /></mesh>;
  })}
</group>;
const Keranjang: React.FC<{b: V3; flame?: number; t: number; mouth?: V3; tilt?: number; roda?: number}> = ({b, flame = 0, t, mouth, tilt = 0, roda = 0}) => {
  const v = valveAt(b);
  // RONDE PERBAIKAN NOMOR 5 — rangka TIDAK lagi memotong wajah: keranjang dilebarkan, empat tiang
  // nyaris tegak di SUDUT (di luar kedua kepala), tanpa palang depan, blok pembakar di atas kepala
  // (2,08 lawan puncak kepala +-1,65), dan pipa+katup turun lewat celah tengah antar tokoh.
  return <group position={b} rotation={[0, 0, tilt]}>
    <Box p={[0, 0.46, 0]} s={[1.66, 0.92, 1.36]} map={anyamTex()} />
    <Box p={[0, 0.95, 0]} s={[1.76, 0.09, 1.46]} c="#33241a" />
    <Box p={[0, 0.05, 0]} s={[1.52, 0.10, 1.24]} c="#33241a" />
    {[0.28, 0.64].map((y) => <Box key={y} p={[0, y, 0]} s={[1.70, 0.045, 1.40]} c="#4a3421" />)}
    {[1, -1].map((sx) => [1, -1].map((sz) => (
      <Box key={sx + ',' + sz} p={[sx * 0.82, 0.46, sz * 0.67]} s={[0.075, 0.94, 0.075]} c={INK} />)))}
    {/* dua tabung propana di belakang, di luar siluet kepala */}
    {[-0.66, 0.66].map((x) => <group key={x}>
      <Cyl p={[x, 0.60, -0.48]} rt={0.14} h={0.80} c="#7d8a96" seg={16} />
      <mesh position={[x, 1.00, -0.48]} scale={[1, 0.55, 1]} castShadow><sphereGeometry args={[0.14, 16, 10]} /><M c="#7d8a96" /></mesh>
      <Cyl p={[x, 1.09, -0.48]} rt={0.045} h={0.10} c="#39424c" seg={10} />
    </group>)}
    {/* rangka pembakar: tiang sudut tegak + rel samping + palang belakang saja */}
    {[1, -1].map((sx) => [1, -1].map((sz) => (
      <Rod key={'f' + sx + sz} a={[sx * 0.82, 0.92, sz * 0.65]} b={[sx * 0.75, 2.14, sz * 0.58]} r={0.027} c="#39424c" />)))}
    {[1, -1].map((sx) => <Rod key={'rel' + sx} a={[sx * 0.75, 2.14, -0.58]} b={[sx * 0.75, 2.14, 0.58]} r={0.025} c="#39424c" />)}
    <Rod a={[-0.75, 2.14, -0.58]} b={[0.75, 2.14, -0.58]} r={0.025} c="#39424c" />
    {[1, -1].map((sz) => <Rod key={'mnt' + sz} a={[-0.75, 2.10, sz * 0.20]} b={[0.75, 2.10, sz * 0.20]} r={0.020} c="#39424c" />)}
    {/* blok pembakar di atas kepala + dua nosel + selang */}
    <Box p={[0, 2.08, 0]} s={[0.46, 0.18, 0.32]} c="#39424c" />
    <Box p={[0, 2.00, 0]} s={[0.50, 0.05, 0.36]} c={INK} />
    {[-0.11, 0.11].map((x) => <Cyl key={x} p={[x, 2.23, 0]} rt={0.080} rb={0.052} h={0.15} c="#22282f" seg={14} />)}
    <Rod a={[-0.66, 1.12, -0.48]} b={[-0.16, 2.02, -0.12]} r={0.022} c="#22282f" />
    <Rod a={[0.66, 1.12, -0.48]} b={[0.16, 2.02, -0.12]} r={0.022} c="#22282f" />
    {/* pipa katup lewat celah tengah antar kepala ke roda merah besar di depan bibir (titik kontak ECU) */}
    <Rod a={[0.02, 2.00, 0.14]} b={[v[0] - b[0], v[1] - b[1] + 0.10, v[2] - b[2] - 0.04]} r={0.022} c="#39424c" />
    <group position={[v[0] - b[0], v[1] - b[1], v[2] - b[2]]} rotation={[0.38, 0, 0]}><group rotation={[0, 0, roda]}>
      <mesh castShadow><torusGeometry args={[0.190, 0.040, 10, 30]} /><M c="#b91408" /></mesh><mesh position={[0.190,0,0.03]} castShadow><sphereGeometry args={[0.052,12,10]} /><M c="#f2b01e" /></mesh>
      {[0, Math.PI / 3, 2 * Math.PI / 3].map((a) => (
        <Box key={a} p={[0, 0, 0]} s={[0.38, 0.042, 0.042]} c="#8c1a12" r={[0, 0, a]} />))}
      <Cyl p={[0, 0, 0]} rt={0.055} h={0.11} c="#22282f" r={[Math.PI / 2, 0, 0]} seg={12} />
    </group></group>
    {mouth && flame > 0 && <Flame a={[0, 2.30, 0]} b={[mouth[0] - b[0], mouth[1] - b[1] + 0.24, mouth[2] - b[2]]} k={flame} t={t} />}
  </group>;
};
// tali beban dari rangka ke cincin mulut
const TaliBeban: React.FC<{b: V3; mouth: V3}> = ({b, mouth}) => <group>
  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const a = i / 8 * Math.PI * 2 + 0.4;
    const fx = b[0] + Math.sign(Math.cos(a)) * 0.75, fz = b[2] + Math.sign(Math.sin(a)) * 0.58;
    return <Rod key={i} a={[fx, b[1] + 2.14, fz]}
      b={[mouth[0] + Math.cos(a) * 0.48, mouth[1] + 0.06, mouth[2] + Math.sin(a) * 0.48]} r={0.016} c="#2c2620" />;
  })}
</group>;
// UJI GERAK V2: sudut baling-baling lama spin*t*22 melompat 0,7 -> 189 rad dalam
// 0,3 dtk saat menyala (dan mundur 282 rad saat mati). Ini integral kecepatan
// sungguhan: naik halus 8,3-8,9, 22 rad/dtk, turun halus 12,8-13,6.
function sudutKipas(t: number) {
  const W = 22, I = (u: number) => u * u * u - 0.5 * u * u * u * u; // integral smoothstep
  if (t < 8.3) return 0.7;
  if (t < 8.9) return 0.7 + W * 0.6 * I((t - 8.3) / 0.6);
  const dasar = 0.7 + W * 0.3;
  if (t < 12.8) return dasar + W * (t - 8.9);
  const b = dasar + W * 3.9;
  if (t < 13.6) { const u = (t - 12.8) / 0.8; return b + W * 0.8 * (u - I(u)); }
  return b + W * 0.4;
}
const Kipas: React.FC<{p: V3; ry: number; spin: number; t: number}> = ({p, ry, spin, t}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.82, 0]} castShadow><torusGeometry args={[0.62, 0.055, 10, 36]} /><M c="#2e5a74" /></mesh>
    <mesh position={[0, 0.82, 0.07]}><torusGeometry args={[0.62, 0.022, 8, 36]} /><M c={INK} /></mesh>
    <mesh position={[0, 0.82, -0.07]}><torusGeometry args={[0.62, 0.022, 8, 36]} /><M c={INK} /></mesh>
    {/* jeruji ink */}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = i * Math.PI / 6;
      return <Rod key={i} a={[Math.cos(a) * 0.62, 0.82 + Math.sin(a) * 0.62, 0.075]}
        b={[-Math.cos(a) * 0.62, 0.82 - Math.sin(a) * 0.62, 0.075]} r={0.011} c={INK} />;
    })}
    {[0.24, 0.44].map((r) => <mesh key={r} position={[0, 0.82, 0.075]}><torusGeometry args={[r, 0.010, 6, 32]} /><M c={INK} /></mesh>)}
    {/* baling-baling berputar hanya saat menyala */}
    <group position={[0, 0.82, 0]} rotation={[0, 0, sudutKipas(t)]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[0, 0, i * Math.PI * 2 / 3]} castShadow>
          <group position={[0.32, 0, 0]} rotation={[0.6, 0, 0.25]}>
            <mesh scale={[1, 0.62, 0.10]}><sphereGeometry args={[0.30, 16, 10]} /><M c="#39424c" /></mesh>
          </group>
        </mesh>))}
    </group>
    {spin > 0 && <mesh position={[0, 0.82, 0.02]} renderOrder={5}><circleGeometry args={[0.58, 36]} />
      <meshBasicMaterial color="#39424c" transparent opacity={0.30 * spin} depthWrite={false} side={THREE.DoubleSide} /></mesh>}
    <Cyl p={[0, 0.82, 0]} rt={0.15} h={0.34} c="#22282f" r={[Math.PI / 2, 0, 0]} seg={16} />
    <Box p={[0, 0.30, -0.16]} s={[0.52, 0.42, 0.44]} c="#c24a16" />
    <Box p={[0, 0.30, -0.16]} s={[0.56, 0.07, 0.48]} c={INK} />
    {[1, -1].map((s) => <group key={s}>
      <Rod a={[s * 0.5, 0.55, 0]} b={[s * 0.58, 0.10, 0.18]} r={0.028} c="#2c333c" />
      <Cyl p={[s * 0.58, 0.15, 0.18]} rt={0.15} h={0.07} c="#22282f" r={[0, 0, Math.PI / 2]} seg={16} />
      <Cyl p={[s * 0.58, 0.15, 0.18]} rt={0.06} h={0.09} c="#8a94a0" r={[0, 0, Math.PI / 2]} seg={12} />
    </group>)}
    <Rod a={[0.3, 0.45, -0.3]} b={[0.72, 0.95, -0.62]} r={0.024} c="#2c333c" />
    <Rod a={[-0.3, 0.45, -0.3]} b={[-0.72, 0.95, -0.62]} r={0.024} c="#2c333c" />
    <Rod a={[-0.72, 0.95, -0.62]} b={[0.72, 0.95, -0.62]} r={0.024} c="#2c333c" />
  </group>);
const Papan: React.FC<{p: V3; ry?: number; st: number}> = ({p, ry = 0.18, st}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.78, 0.78].map((x) => <Box key={x} p={[x, 0.75, -0.06]} s={[0.10, 1.5, 0.10]} map={kayuTex()} />)}
    <Box p={[0, 1.42, -0.05]} s={[2.06, 1.62, 0.09]} map={kayuTex()} />
    <Box p={[0, 2.26, -0.02]} s={[2.14, 0.09, 0.13]} c={INK} />
    <Box p={[0, 0.58, -0.02]} s={[2.14, 0.09, 0.13]} c={INK} />
    <mesh position={[0, 1.42, 0.005]} receiveShadow><planeGeometry args={[1.94, 1.52]} />
      <meshStandardMaterial map={papanTex(st)} roughness={0.9} /></mesh>
    {[1, -1].map((s) => <Box key={s} p={[s * 1.05, 1.42, -0.02]} s={[0.09, 1.72, 0.13]} c={INK} />)}
  </group>);

// ---------- set lapangan festival pagi ----------
const House: React.FC<{p: V3; ry?: number; w?: number; wall?: string; hh?: number}> = ({p, ry = 0, w = 4.6, wall, hh = 3.4}) => {
  const h = hh, d = 3.2;
  return <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, h / 2, 0]} s={[w, h, d]} map={wall ? undefined : bataTex()} c={wall} />
    <Box p={[0, 0.09, 0]} s={[w + 0.14, 0.18, d + 0.14]} c="#a8906c" />
    {/* ink tepi tegas: sudut, lis atap, bubungan — yang gagal terbaca di v1 */}
    {[1, -1].map((sx) => [1, -1].map((sz) => (
      <Box key={sx + ',' + sz} p={[sx * w / 2, h / 2, sz * d / 2]} s={[0.075, h, 0.075]} c={INK} />)))}
    {[1, -1].map((s) => <group key={s}>
      <Box p={[0, h + 0.44, s * 0.92]} s={[w + 0.8, 0.10, 2.25]} map={atapTex()} r={[s * 0.60, 0, 0]} />
      <Box p={[0, h - 0.02, s * 1.90]} s={[w + 0.86, 0.11, 0.11]} c={INK} />
      {[1, -1].map((sx) => <Rod key={sx} a={[sx * (w / 2 + 0.42), h - 0.02, s * 1.90]}
        b={[sx * (w / 2 + 0.42), h + 0.92, 0]} r={0.045} c={INK} />)}
    </group>)}
    <Box p={[0, h + 0.94, 0]} s={[w + 0.88, 0.12, 0.18]} c={INK} />
    {[1, -1].map((s) => <mesh key={'g' + s} position={[s * (w / 2 - 0.01), h, 0]} rotation={[0, s * Math.PI / 2, 0]} castShadow receiveShadow>
      <shapeGeometry args={[(() => { const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, 0.86); sh.closePath(); return sh; })()]} />
      <M c="#ecd9b4" side={THREE.DoubleSide} /></mesh>)}
    <Box p={[-w * 0.24, 1.00, d / 2 + 0.04]} s={[0.94, 2.04, 0.08]} c={INK} />
    <Box p={[-w * 0.24, 1.00, d / 2 + 0.07]} s={[0.80, 1.92, 0.06]} c="#4c3524" map={kayuTex()} />
    <Box p={[w * 0.26, 1.55, d / 2 + 0.04]} s={[0.86, 0.86, 0.08]} c={INK} />
    <Box p={[w * 0.26, 1.55, d / 2 + 0.08]} s={[0.70, 0.70, 0.05]} c="#2c4258" />
    <Box p={[w * 0.26, 1.55, d / 2 + 0.11]} s={[0.07, 0.70, 0.03]} c={INK} />
    <Box p={[w * 0.26, 1.55, d / 2 + 0.11]} s={[0.70, 0.07, 0.03]} c={INK} />
    {/* detail terpilih ronde perbaikan: cerobong, daun jendela hijau, kilau kaca, ambang, jendela kecil */}
    <Box p={[w * 0.30, h + 0.95, -0.35]} s={[0.34, 0.85, 0.34]} map={bataTex()} />
    <Box p={[w * 0.30, h + 1.40, -0.35]} s={[0.46, 0.10, 0.46]} c={INK} />
    {[1, -1].map((sx) => <group key={'sh' + sx}>
      <Box p={[w * 0.26 + sx * 0.62, 1.55, d / 2 + 0.05]} s={[0.30, 0.90, 0.06]} c="#3f5a44" />
      <Box p={[w * 0.26 + sx * 0.62, 1.55, d / 2 + 0.09]} s={[0.05, 0.82, 0.03]} c={INK} />
    </group>)}
    <Box p={[w * 0.26 - 0.14, 1.69, d / 2 + 0.115]} s={[0.10, 0.52, 0.02]} c="#9fc2e0" r={[0, 0, 0.5]} />
    <Box p={[w * 0.26, 1.07, d / 2 + 0.09]} s={[1.0, 0.08, 0.16]} c="#a8906c" />
    <Box p={[-w * 0.24, 0.05, d / 2 + 0.22]} s={[0.95, 0.10, 0.42]} c="#b49a74" />
    <Box p={[w * 0.02, 2.55, d / 2 + 0.04]} s={[0.52, 0.52, 0.08]} c={INK} />
    <Box p={[w * 0.02, 2.55, d / 2 + 0.08]} s={[0.40, 0.40, 0.05]} c="#2c4258" />
    <Box p={[w * 0.02, 2.55, d / 2 + 0.11]} s={[0.06, 0.40, 0.03]} c={INK} />
    {[-0.34, 0.30].map((fx) => <group key={'u'+fx}>
      <Box p={[w * fx, h - 0.72, d / 2 + 0.04]} s={[0.72, 0.86, 0.08]} c={INK} />
      <Box p={[w * fx, h - 0.72, d / 2 + 0.08]} s={[0.58, 0.72, 0.05]} c="#23405c" />
      <Box p={[w * fx, h - 0.72, d / 2 + 0.11]} s={[0.06, 0.72, 0.03]} c={INK} />
    </group>)}
    <Box p={[-w * 0.24, 2.22, d / 2 + 0.30]} s={[1.35, 0.07, 0.72]} c="#a8321c" r={[0.42, 0, 0]} />
    <Box p={[0, 0.16, d / 2 + 0.03]} s={[w, 0.32, 0.06]} c="#8a6f4c" />
  </group>;
};
const Tree: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.95, 0]} rt={0.10} rb={0.18} h={1.9} map={kayuTex()} seg={10} />
    <Rod a={[0, 1.6, 0]} b={[0.6, 2.25, 0.1]} r={0.055} c="#5a4028" />
    <Rod a={[0, 1.75, 0]} b={[-0.55, 2.4, -0.1]} r={0.05} c="#5a4028" />
    <InkBall p={[0, 2.9, 0]} r={1.12} c="#5c7a38" />
    <InkBall p={[0.82, 2.48, 0.15]} r={0.76} c="#688644" />
    <InkBall p={[-0.85, 2.58, -0.1]} r={0.82} c="#546f34" />
    <InkBall p={[0.1, 3.55, -0.15]} r={0.74} c="#637f3e" />
  </group>);
const Bendera: React.FC<{p: V3; t: number; c?: string; angin?: number}> = ({p, t, c = '#e8b81f', angin = 1}) => (
  <group position={p}>
    <Cyl p={[0, 2.3, 0]} rt={0.035} rb={0.05} h={4.6} c="#39424c" seg={10} />
    <mesh position={[0, 4.68, 0]} castShadow><sphereGeometry args={[0.09, 12, 10]} /><M c="#d8b040" /></mesh>
    <group position={[0.04, 4.28, 0]} rotation={[0, Math.sin(t * 1.7 + p[0]) * 0.22, Math.sin(t * 2.6 + p[0]) * 0.07]}>
      <mesh position={[angin * 0.55, 0, 0]} castShadow>
        <boxGeometry args={[1.12, 0.58, 0.035]} /><M c={c} /></mesh>
      <Box p={[angin * 0.55, 0.30, 0]} s={[1.16, 0.055, 0.05]} c={INK} />
      <Box p={[angin * 0.55, -0.30, 0]} s={[1.16, 0.055, 0.05]} c={INK} />
      <Box p={[angin * 1.12, 0, 0]} s={[0.055, 0.62, 0.05]} c={INK} />
      <mesh position={[angin * 0.55, 0, 0.03]}><circleGeometry args={[0.17, 20]} /><M c="#b9180d" /></mesh>
    </group>
  </group>);
// pagar tali penonton
const Pagar: React.FC<{a: V3; b: V3}> = ({a, b}) => {
  const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.6));
  const pts = Array.from({length: n + 1}, (_, i) => l3(a, b, i / n));
  return <group>
    {pts.map((p, i) => <group key={i}>
      <Cyl p={[p[0], 0.42, p[2]]} rt={0.03} h={0.84} c="#39424c" seg={8} />
      <mesh position={[p[0], 0.88, p[2]]} castShadow><sphereGeometry args={[0.06, 10, 8]} /><M c="#d8b040" /></mesh>
    </group>)}
    {pts.slice(0, -1).map((p, i) => {
      const q = pts[i + 1], mid: V3 = [(p[0] + q[0]) / 2, 0.70, (p[2] + q[2]) / 2];
      return <group key={'t' + i}>
        <Rod a={[p[0], 0.84, p[2]]} b={mid} r={0.022} c="#8c1a12" />
        <Rod a={mid} b={[q[0], 0.84, q[2]]} r={0.022} c="#8c1a12" />
      </group>;
    })}
  </group>;
};
// ---------- V2: dunia tanah satu peta (lapangan, jalan, petak, sungai) ----------
// Peta digambar sekali di kanvas 2048: dekat terbaca jaluran/jejak/nat, dari ketinggian
// terbaca petak-jalan-sungai. Bidang 180x130 berpusat z=-12.
const tanahTex = () => makeTex('tanah-v2', 2048, 1480, (g) => {
  const X = (x: number) => (x + 90) / 180 * 2048, Z = (z: number) => (z + 77) / 130 * 1480, S = 2048 / 180;
  g.fillStyle = '#7d8f4a'; g.fillRect(0, 0, 2048, 1480);
  // petak ladang jauh
  const petak = ['#6d8140', '#93a355', '#c9a45e', '#5f7539', '#a8ad62', '#b98f4e', '#7d8f4a'];
  for (let i = 0; i < 90; i++) {
    const x = -90 + rnd(i * 3) * 180, z = -77 + rnd(i * 7) * 130;
    if (Math.abs(x) < 24 && z > -30 && z < 18) continue;
    g.save(); g.translate(X(x), Z(z)); g.rotate((rnd(i) - 0.5) * 0.5);
    g.fillStyle = petak[i % petak.length];
    const w = (9 + rnd(i * 11) * 18) * S, d = (6 + rnd(i * 13) * 11) * S;
    g.fillRect(-w / 2, -d / 2, w, d);
    g.strokeStyle = 'rgba(52,64,32,0.55)'; g.lineWidth = 4; g.strokeRect(-w / 2, -d / 2, w, d);
    g.strokeStyle = 'rgba(0,0,0,0.13)'; g.lineWidth = 3;
    for (let k = -d / 2; k < d / 2; k += 14) { g.beginPath(); g.moveTo(-w / 2, k); g.lineTo(w / 2, k); g.stroke(); }
    g.restore();
  }
  // sungai melengkung jauh di belakang + tepi pasir
  const sungai = (w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath();
    g.moveTo(X(-92), Z(-44)); g.bezierCurveTo(X(-45), Z(-58), X(-12), Z(-38), X(18), Z(-50));
    g.bezierCurveTo(X(48), Z(-62), X(70), Z(-46), X(92), Z(-54)); g.stroke(); };
  sungai(5.4 * S, '#cbb07a'); sungai(4.2 * S, '#2e6ea8'); sungai(1.2 * S, '#5d97c4');
  // jalan desa melintasi belakang lapangan + cabang ke gerbang
  const jalan = (pts: number[][], w: number) => {
    for (const [ww, c] of [[w + 0.35, '#5d554a'], [w, '#8d8578']] as [number, string][]) {
      g.strokeStyle = c; g.lineWidth = ww * S; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
      pts.forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))); g.stroke(); }
    g.strokeStyle = '#e8dfc8'; g.lineWidth = 0.13 * S; g.setLineDash([16, 20]); g.beginPath();
    pts.forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))); g.stroke(); g.setLineDash([]);
  };
  jalan([[-92, -24], [-46, -20], [-16, -23], [14, -21], [48, -26], [92, -22]], 3.4);
  jalan([[14, -21], [11, -8], [13, 6], [18, 30], [24, 54]], 2.6);
  jalan([[-16, -23], [-20, -38], [-14, -52]], 2.2);
  // lapangan festival: rumput jenuh berjalur pangkas + apron tanah krem tengah
  g.save(); g.beginPath(); g.ellipse(X(0), Z(-4), 25 * S, 19 * S, 0, 0, 7); g.clip();
  for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#71863f' : '#7f9448';
    g.fillRect(X(-26 + i * 3), Z(-26), 3 * S, 42 * S); }
  g.restore();
  g.beginPath(); g.ellipse(X(0), Z(-1), 13.5 * S, 10.5 * S, 0, 0, 7);
  g.fillStyle = '#e8ca92'; g.fill();
  g.strokeStyle = 'rgba(120,90,50,0.65)'; g.lineWidth = 6; g.stroke();
  g.save(); g.beginPath(); g.ellipse(X(0), Z(-1), 13.5 * S, 10.5 * S, 0, 0, 7); g.clip();
  // jaluran tanah, jejak roda, noda
  for (let i = 0; i < 260; i++) {
    const x = (rnd(i * 3) - 0.5) * 27, z = -1 + (rnd(i * 7) - 0.5) * 21;
    g.fillStyle = i % 3 ? 'rgba(160,120,66,0.20)' : 'rgba(240,214,160,0.25)';
    g.beginPath(); g.ellipse(X(x), Z(z), (0.4 + rnd(i) * 1.6) * S, (0.14 + rnd(i * 5) * 0.4) * S, rnd(i * 9) * 3, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(130,98,56,0.5)'; g.lineWidth = 0.16 * S;
  for (const o of [-0.55, 0.55]) { g.beginPath(); g.moveTo(X(12), Z(7 + o));
    g.bezierCurveTo(X(6), Z(4 + o), X(3), Z(1 + o), X(1.2), Z(-0.5 + o)); g.stroke(); }
  for (let i = 0; i < 700; i++) { // kerikil/rumput kering dekat
    const x = (rnd(i * 13) - 0.5) * 28, z = -1 + (rnd(i * 17) - 0.5) * 22;
    g.fillStyle = i % 4 ? 'rgba(120,90,50,0.5)' : 'rgba(105,125,60,0.7)';
    g.fillRect(X(x), Z(z), 3 + rnd(i) * 6, 2.5); }
  g.restore();
  // garis kapur: lingkaran balon, sumbu kain, kotak penonton
  g.strokeStyle = 'rgba(252,246,226,0.95)'; g.lineWidth = 0.17 * S;
  g.beginPath(); g.ellipse(X(0), Z(0), 3.6 * S, 3.6 * S, 0, 0, 7); g.stroke();
  g.lineWidth = 0.11 * S; g.beginPath(); g.moveTo(X(1.6), Z(2.2)); g.lineTo(X(-3.4), Z(-6.2)); g.stroke();
  g.strokeRect(X(-8.5), Z(-7.6), 17 * S, 3.2 * S);
});
const Tenda: React.FC<{p: V3; ry?: number; c?: string}> = ({p, ry = 0, c = '#b91408'}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 1.05, 0]} rt={1.55} h={2.1} c="#f0e0c0" seg={14} />
    <mesh position={[0, 2.85, 0]} castShadow receiveShadow><coneGeometry args={[1.95, 1.6, 14]} /><M c={c} flat /></mesh>
    <mesh position={[0, 2.12, 0]}><torusGeometry args={[1.86, 0.045, 6, 28]} /><M c={INK} /></mesh>
    <Cyl p={[0, 3.85, 0]} rt={0.025} h={0.6} c="#39424c" seg={8} />
    <Box p={[0.28, 4.02, 0]} s={[0.56, 0.30, 0.03]} c="#f2b01e" />
    <Box p={[0, 0.95, 1.52]} s={[0.86, 1.9, 0.08]} c="#3a2c22" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * 6.28;
      return <Rod key={i} a={[Math.cos(a) * 1.8, 2.1, Math.sin(a) * 1.8]} b={[Math.cos(a) * 2.5, 0.02, Math.sin(a) * 2.5]} r={0.014} c="#4a3a28" />; })}
  </group>);
const Truk: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[-0.7, 1.45, 0]} s={[3.4, 1.9, 1.7]} c="#e8ddc4" />
    <Box p={[-0.7, 2.44, 0]} s={[3.5, 0.10, 1.8]} c={INK} />
    <Box p={[-0.7, 1.62, 0.87]} s={[3.0, 0.62, 0.04]} c="#b91408" />
    <Box p={[1.75, 1.05, 0]} s={[1.35, 1.35, 1.6]} c="#2e5a74" />
    <Box p={[2.28, 1.38, 0]} s={[0.34, 0.62, 1.35]} c="#9fc2e0" r={[0, 0, -0.18]} />
    <Box p={[1.75, 0.42, 0]} s={[1.45, 0.22, 1.7]} c={INK} />
    {[-1.7, 0.2, 1.85].map((x) => [0.82, -0.82].map((z) => <group key={x + ',' + z}>
      <Cyl p={[x, 0.42, z]} rt={0.42} h={0.18} c="#22282f" r={[Math.PI / 2, 0, 0]} seg={18} />
      <Cyl p={[x, 0.42, z * 1.06]} rt={0.18} h={0.20} c="#aab4be" r={[Math.PI / 2, 0, 0]} seg={12} />
    </group>))}
    {/* tabung gas cadangan di bak terbuka belakang */}
    {[-0.5, 0, 0.5].map((z) => <Cyl key={z} p={[-2.75, 0.75, z]} rt={0.17} h={1.1} c="#7d8a96" r={[0, 0, Math.PI / 2]} seg={12} />)}
  </group>);
const MiniRumah: React.FC<{p: V3; ry: number; i: number}> = ({p, ry, i}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 1.5, 0]} s={[4.2, 3.0, 3.2]} c={['#e6cf9f', '#dcc39a', '#ecd9b4', '#d8b98c'][i % 4]} />
    {[1, -1].map((s) => <Box key={s} p={[0, 3.55, s * 0.85]} s={[4.9, 0.12, 2.1]} c={['#8a4a34', '#6e564a', '#96523a'][i % 3]} r={[s * 0.62, 0, 0]} />)}
    <Box p={[0, 4.15, 0]} s={[4.95, 0.14, 0.2]} c={INK} />
    <Box p={[-1, 1.0, 1.63]} s={[0.8, 2.0, 0.08]} c="#4c3524" />
    <Box p={[1, 1.7, 1.63]} s={[0.8, 0.9, 0.08]} c="#23405c" />
  </group>);
const Peti: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.30, 0]} s={[0.95, 0.60, 0.70]} map={kayuTex()} />
    <Box p={[0.12, 0.83, 0.05]} s={[0.74, 0.46, 0.58]} map={kayuTex()} r={[0, 0.3, 0]} />
    <Cyl p={[-0.72, 0.42, 0.2]} rt={0.17} h={0.84} c="#7d8a96" seg={14} />
    <Cyl p={[-0.72, 0.90, 0.2]} rt={0.05} h={0.12} c="#39424c" seg={8} />
  </group>);
// umbul-umbul festival di tiang, berkibar
const Umbul: React.FC<{a: V3; b: V3; t: number}> = ({a, b, t}) => {
  const pts: V3[] = Array.from({length: 17}, (_, i) => {
    const u = i / 16, p = l3(a, b, u); return [p[0], p[1] - Math.sin(u * Math.PI) * 0.55, p[2]]; });
  const warna = ['#b91408', '#f2b01e', '#2f7f78', '#2e5a9e', '#e86a1e'];
  return <group>
    {[a, b].map((p, i) => <Cyl key={i} p={[p[0], p[1] / 2, p[2]]} rt={0.035} rb={0.05} h={p[1]} c="#39424c" seg={8} />)}
    {pts.slice(0, -1).map((p, i) => <Rod key={'r' + i} a={p} b={pts[i + 1]} r={0.012} c="#2c2620" />)}
    {pts.slice(1, -1).map((p, i) => (
      <mesh key={i} position={[p[0], p[1] - 0.20, p[2]]}
        rotation={[Math.sin(t * 5 + i * 1.3) * 0.35, Math.sin(t * 3.4 + i) * 0.5, Math.sin(t * 6 + i * 2) * 0.16]} castShadow>
        <shapeGeometry args={[(() => { const sh = new THREE.Shape(); sh.moveTo(-0.17, 0.20); sh.lineTo(0.17, 0.20); sh.lineTo(0, -0.22); sh.closePath(); return sh; })()]} />
        <M c={warna[i % 5]} side={THREE.DoubleSide} /></mesh>))}
  </group>;
};
const Lapangan: React.FC<{t: number; angin?: number}> = ({t, angin = 1}) => <group>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -12]} receiveShadow>
    <planeGeometry args={[180, 130]} /><meshStandardMaterial map={tanahTex()} roughness={1} /></mesh>
  {/* deret bangunan skala nyata: 3 tipe + menara air */}
  <House p={[-8.5, 0, -16]} ry={0.20} w={5.2} hh={3.6} />
  <House p={[8.8, 0, -17]} ry={-0.16} w={4.6} hh={3.2} wall="#e2c491" />
  <House p={[0.4, 0, -20.5]} ry={0.04} w={6.2} hh={3.8} />
  <House p={[-17.5, 0, -19]} ry={0.42} w={4.4} hh={3.3} wall="#d9bd8a" />
  <House p={[18, 0, -20]} ry={-0.36} w={4.8} hh={3.5} />
  <group position={[-24, 0, -26]}>
    {[1, -1].map((sx) => [1, -1].map((sz) => <Rod key={sx + ',' + sz} a={[sx * 1.6, 0, sz * 1.6]} b={[sx * 1.1, 7.4, sz * 1.1]} r={0.09} c="#5a4a38" />))}
    <Cyl p={[0, 8.8, 0]} rt={2.1} h={2.9} c="#9a6a44" map={kayuTex()} seg={16} />
    <mesh position={[0, 10.9, 0]} castShadow><coneGeometry args={[2.5, 1.4, 16]} /><M c="#6e564a" flat /></mesh>
  </group>
  {/* desa jauh untuk aerial/ketinggian */}
  {Array.from({length: 26}).map((_, i) => {
    const x = -52 + (i % 9) * 12 + rnd(i) * 5, z = -34 - Math.floor(i / 9) * 9 - rnd(i * 3) * 4;
    return <MiniRumah key={i} p={[x, 0, z]} ry={(rnd(i * 7) - 0.5) * 0.9} i={i} />; })}
  {Array.from({length: 22}).map((_, i) => (
    <Tree key={'j' + i} p={[-58 + rnd(i * 11) * 116, 0, -30 - rnd(i * 13) * 26]} s={1.1 + rnd(i) * 0.7} />))}
  <Tree p={[-6.2, 0, -11]} s={1.35} /><Tree p={[11.5, 0, -11.5]} s={1.25} />
  <Tree p={[-13, 0, -8.5]} s={1.15} /><Tree p={[4.6, 0, -14]} s={1.05} />
  <Tree p={[-19, 0, -4]} s={1.4} /><Tree p={[20, 0, -6]} s={1.3} />
  {/* festival: tenda, truk, peti, bendera, pagar, umbul-umbul */}
  <Tenda p={[-10.5, 0, -5.5]} ry={0.4} />
  <Tenda p={[12.5, 0, -7.5]} ry={-0.3} c="#2f7f78" />
  <Tenda p={[-15.5, 0, 1.5]} ry={0.9} c="#2e5a9e" />
  <Truk p={[11.5, 0, -1.5]} ry={-0.55} />
  <Peti p={[-4.6, 0, 2.6]} ry={0.4} /><Peti p={[6.4, 0, -4.6]} ry={-0.3} />
  <Bendera p={[-5.2, 0, -4.2]} t={t} angin={angin} />
  <Bendera p={[5.8, 0, -5.0]} t={t} c="#2f7f78" angin={angin} />
  <Pagar a={[-8.5, 0, -4.6]} b={[-2.4, 0, -5.6]} />
  <Pagar a={[2.8, 0, -5.6]} b={[8.8, 0, -4.6]} />
  <Pagar a={[-8.5, 0, -4.6]} b={[-9.5, 0, 2.5]} />
  <Umbul a={[-8.5, 4.4, -4.6]} b={[-2.4, 4.4, -5.6]} t={t} />
  <Umbul a={[2.8, 4.4, -5.6]} b={[8.8, 4.4, -4.6]} t={t + 2} />
  {/* awan bervariasi, yang dekat lewat saat di ketinggian */}
  <Cloud p={[-24, 18, -60]} s={2.4} /><Cloud p={[19, 21, -66]} s={2.8} />
  <Cloud p={[-3, 27, -80]} s={3.2} /><Cloud p={[36, 15, -42]} s={1.8} />
  <Cloud p={[-38, 14, -38]} s={1.6} /><Cloud p={[8, 24, -55]} s={2.0} />
  <Cloud p={[-14 + ((t * 0.55) % 34), 11.5, -26]} s={1.15} />
  <Cloud p={[20 - ((t * 0.4) % 38), 15, -34]} s={1.35} />
</group>;
const CROWD_WHO = ['woman', 'youngman', 'teacher', 'shopper', 'kid', 'youngwoman', 'oldman', 'shopper2', 'grandma', 'baker'] as const;
// kerumunan berlapis: depan besar di sisi, tengah di pagar, belakang; semua hidup
function kerumunan(t: number, heboh = 0): PersonP[] {
  const out: PersonP[] = [];
  const acts = ['wave', 'talk', 'point', 'bounce', 'cheer', 'lookSide'] as const;
  const push = (i: number, p: V3) => {
    const act = heboh > 0.5 ? (i % 3 === 0 ? 'wave' : 'cheer') : acts[(i + Math.floor(t / 3.2 + i * 0.37)) % acts.length];
    out.push({who: CROWD_WHO[i % CROWD_WHO.length],
      p: [p[0], p[1] + (act === 'cheer' || act === 'bounce' ? Math.abs(Math.sin(t * 6.4 + i * 1.7)) * (0.05 + heboh * 0.09) : 0), p[2]],
      act, expr: heboh > 0.5 || i % 3 ? 'happy' : 'surprised', view: 'front', seed: i * 3.7 + 2,
      gaze: [0, 3.4, 0]});
  };
  for (let i = 0; i < 16; i++) { const side = i < 8 ? -1 : 1, j = i % 8;
    push(i, [side * (2.9 + j * 0.74 + rnd(i) * 0.18), 0, -6.3 - (j % 2) * 0.7 - rnd(i * 3) * 0.35]); }
  for (let i = 0; i < 8; i++) push(20 + i, [-7.5 + i * 2.05 + rnd(i * 5), 0, -8.6 - (i % 2) * 0.9]);
  // lapisan depan besar (sisi frame, tidak menutup balon)
  push(31, [-5.6, 0, 2.2]); push(32, [-6.5, 0, 1.2]); push(33, [6.2, 0, 2.6]);
  push(34, [7.1, 0, 1.4]); push(35, [-8.8, 0, -1.5]); push(36, [9.2, 0, -3.2]);
  return out;
}

const Debu: React.FC<{p: V3; k: number}> = ({p, k}) => (k < 0 || k > 1) ? null : <group>
  {Array.from({length: 30}).map((_, i) => {
    const a = rnd(i * 7) * Math.PI * 2, r = 0.7 + k * (1.4 + rnd(i) * 1.6);
    return <mesh key={i} position={[p[0] + Math.cos(a) * r, 0.10 + k * 0.22 * rnd(i * 3), p[2] + Math.sin(a) * r * 0.7]}
      scale={[1, 0.55, 1]} renderOrder={6}>
      <sphereGeometry args={[0.06 + k * 0.08, 10, 8]} />
      <meshBasicMaterial color="#e0c69c" transparent opacity={0.34 * (1 - k)} depthWrite={false} /></mesh>;
  })}
</group>;

// ---------- V2: satu dunia menerus + 14 take (rombak 14 Des 2026) ----------
// Bukan 20 shot yang saling teleport: keadaan balon/orang/alat adalah fungsi menerus
// dari waktu; yang berganti hanya take kamera. 13 dissolve 4 frame, kedua take
// dievaluasi pada t yang sama (dua-duanya bergerak), 0 hard cut. ASL 65,163/14 = 4,65 dtk.
type Shot = {cam: V3; look: V3; fov?: number; people: PersonP[]; node?: React.ReactNode; angin?: number};
const DIR: V3 = [-0.82, 0, -0.57];
const MULUT_REBAH: V3 = [1.25, 0.72, 1.7];
const mouthOf = (b: V3): V3 => [b[0], b[1] + 2.90, b[2]];
// kurva kunci menerus (halus antar kunci, datar di luar)
function seg(t: number, ks: [number, number][]): number {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0])
    return lerp(ks[i - 1][1], ks[i][1], sm((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
}
function pts(t: number, ks: [number, V3][]): V3 {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0])
    return l3(ks[i - 1][1], ks[i][1], sm((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
}
const denyut = (t: number, a: number, b: number, r = 0.18) =>
  sm(cl((t - a) / r)) * (1 - sm(cl((t - b) / r)));
const TAKES = [0, 3.12, 5.4, 10.7, 13.44, 16.46, 20.4, 24.28, 28.82, 32.94, 39.36, 44.74, 51.54, 57.28, 65.163];

function balonPos(t: number, hook: boolean): V3 {
  if (hook) return [0, 0, 0];
  return [
    seg(t, [[42.2, 0], [51.54, 0.3], [53.6, 1.7], [57.28, 0.1], [61.5, 0], [65.2, 0]]),
    seg(t, [[36.5, 0], [39.36, 0.13], [42.2, 0.20], [44.74, 3.5], [46.6, 3.15], [51.54, 2.55],
      [53.8, 2.6], [56.2, 5.3], [57.28, 5.1], [61.56, 1.7], [62.62, 0], [62.95, 0.07], [63.4, 0]]),
    seg(t, [[42.2, 0], [51.54, -0.6], [57.28, -1.4], [61.5, -0.2], [65.2, 0]]),
  ];
}
function dunia(t: number, hook: boolean) {
  const B = balonPos(t, hook);
  const inflate = hook ? 1 : seg(t, [[5.4, 0.03], [8.08, 0.07], [10.7, 0.52], [13.44, 0.86], [16.46, 0.94],
    [20.4, 1], [44.74, 1], [46.6, 0.955], [51.54, 0.94], [56, 1], [61.5, 0.98], [65.2, 0.92]]);
  const upright = hook ? 1 : seg(t, [[10.7, 0], [13.44, 0.60], [16.46, 0.80], [18.6, 0.93], [20.4, 1]]);
  const mouth = hook ? mouthOf(B)
    : l3(MULUT_REBAH, mouthOf(B), seg(t, [[10.7, 0], [13.44, 1]]));
  // api SELALU sesudah roda diputar (jendela putar di bawah mendahului tiap semburan)
  const flame = hook ? 0 : Math.max(
    denyut(t, 14.72, 19.9, 0.16) * (0.86 + 0.14 * Math.sin(t * 2.6)),
    denyut(t, 38.05, 38.75, 0.12), denyut(t, 40.97, 43.05, 0.14),
    denyut(t, 53.92, 55.35, 0.14), denyut(t, 59.32, 60.25, 0.12));
  const roda = hook ? 0.4 : seg(t, [[13.9, 2.9], [14.7, 1.4], [19.9, 1.4], [20.35, 2.2], [37.65, 2.2],
    [38.02, 1.5], [39.6, 0.15], [40.15, 0.15], [40.95, 1.65], [43.05, 1.65], [43.45, 0.8],
    [53.2, 0.8], [53.9, 2.0], [58.95, 2.0], [59.3, 1.2]]);
  const tarik = hook ? 0 : seg(t, [[47.0, 0], [47.8, 0.55], [48.7, 1], [50.4, 1], [51.2, 0.15]]);
  const valve = hook ? 0 : seg(t, [[48.1, 0], [49.3, 1], [50.5, 1], [51.4, 0]]);
  const sway = Math.sin(t * 0.8) * 0.07 + (hook ? 0 : seg(t, [[16.46, -0.30], [20.4, 0], [51.54, 0.16], [57.28, -0.13], [62.6, 0.08], [65.2, 0]]));
  const tilt = hook ? 0 : Math.sin(t * 0.9) * 0.012 + seg(t, [[42.2, 0], [42.7, 0.045], [43.6, 0], [62.62, 0.05], [63.4, 0]]);
  return {B, inflate, upright, mouth, flame, roda, tarik, valve, sway, tilt};
}
type Dunia = ReturnType<typeof dunia>;
// titik kenop roda (tinju mengikuti roda yang sungguhan berputar 86-89 derajat)
const kenop = (D: Dunia): V3 => { const c = valveAt(D.B);
  return [c[0] + Math.cos(D.roda) * 0.19, c[1] + Math.sin(D.roda) * 0.176, c[2] + Math.sin(D.roda) * 0.070 + 0.05]; };
const tepiK = (b: V3, x: number): V3 => [b[0] + x, b[1] + 0.99, b[2] + 0.72];
// UJI GERAK V2: gagang lama di x+0,80/z+0,90 di luar jangkauan dua tangan Raka
// (tinju terlihat di bawah gagang). Didekatkan ke badannya; tarikan tetap 0,42.
const taliHand = (D: Dunia): V3 => [D.B[0] + 0.68, D.B[1] + 1.58 - D.tarik * 0.42, D.B[2] + 0.82];
const kipasP = (t: number): V3 => pts(t, [[13.5, [1.95, 0, 2.65]], [15.4, [5.1, 0, 1.9]]]);
const kipasRy = (t: number) => seg(t, [[13.5, 2.62], [15.4, 1.2]]);

// neraca raksasa dalam dunia: kubus kaca 3D berpartikel, balok bergerak + berosilasi
const labelTex = (atas: string, bawah: string, c: string) => makeTex('label' + atas + bawah, 512, 320, (g) => {
  g.fillStyle = '#f7ecd2'; g.beginPath(); g.roundRect(6, 6, 500, 308, 26); g.fill();
  g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(10, 10, 492, 300, 22); g.stroke();
  g.textAlign = 'center'; g.fillStyle = c;
  g.font = '900 96px "Archivo Black", sans-serif'; g.fillText(atas, 256, 128);
  g.fillStyle = INK; g.font = '900 72px "Archivo Black", sans-serif'; g.fillText(bawah, 256, 244);
});
const KubusUdara: React.FC<{p: V3; panas: boolean; t: number; jatuh: number}> = ({p, panas, t, jatuh}) => {
  const s = 1.06, h = s / 2;
  const pantul = jatuh > 0 && jatuh < 1 ? Math.abs(Math.sin(jatuh * Math.PI * 2.2)) * 0.10 * (1 - jatuh) : 0;
  return <group position={[p[0], p[1] + (1 - sm(cl(jatuh * 1.6))) * 1.5 + pantul, p[2]]}>
    <mesh castShadow><boxGeometry args={[s, s, s]} />
      <meshStandardMaterial color={panas ? '#e05a10' : '#3d6ea8'} transparent opacity={0.34} roughness={0.25} /></mesh>
    {[1, -1].map((sx) => [1, -1].map((sy) => <group key={sx + ',' + sy}>
      <Rod a={[sx * h, sy * h, -h]} b={[sx * h, sy * h, h]} r={0.026} c={INK} />
      <Rod a={[sx * h, -h, sy * h]} b={[sx * h, h, sy * h]} r={0.026} c={INK} />
      <Rod a={[-h, sx * h, sy * h]} b={[h, sx * h, sy * h]} r={0.026} c={INK} />
    </group>))}
    {Array.from({length: panas ? 13 : 27}).map((_, i) => {
      const v = panas ? 0.55 : 0.13, u = (a: number) => (((rnd(i * 7 + a) + t * v * (0.6 + rnd(i + a))) % 1) - 0.5) * 0.92;
      return <mesh key={i} position={[u(1), u(2), u(3) * 0.8]}>
        <sphereGeometry args={[panas ? 0.055 : 0.046, 10, 8]} />
        <meshBasicMaterial color={panas ? (i % 3 ? '#ffb02e' : '#ff6a12') : '#cfe4f7'} /></mesh>; })}
    <mesh position={[0, -0.06, h + 0.03]}><planeGeometry args={[1.02, 0.64]} />
      <meshStandardMaterial map={panas ? labelTex('±22,5 kg', '28 m³ PANAS', '#b9180d') : labelTex('±34 kg', '28 m³ BIASA', '#2e4a74')} roughness={0.85} /></mesh>
  </group>;
};
const Neraca: React.FC<{t: number; hook: boolean}> = ({t, hook}) => {
  const adaPanas = !hook && t > 25.0, adaBiasa = !hook && t > 29.5;
  const osil = (a: number, amp: number) => t > a ? Math.sin((t - a) * 7.5) * amp * Math.exp(-(t - a) * 1.5) : 0;
  const tilt = hook ? 0 : seg(t, [[25.6, 0], [26.3, 0.075], [30.1, 0.075], [30.9, -0.145], [65, -0.145]])
    + osil(26.0, 0.05) + osil(30.3, 0.07);
  const pan = (sx: number, isi: React.ReactNode) => (
    <group position={[sx * 1.36, 0, 0]} rotation={[0, 0, -tilt]}>
      {[-0.55, 0, 0.55].map((x) => <Rod key={x} a={[0, 0, 0]} b={[x, -0.92, x === 0 ? 0.5 : 0]} r={0.016} c="#39424c" />)}
      <Cyl p={[0, -0.98, 0]} rt={0.78} rb={0.55} h={0.12} c="#8a6a34" seg={20} />
      <mesh position={[0, -0.92, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.78, 0.035, 6, 26]} /><M c={INK} /></mesh>
      {isi}
    </group>);
  return <group position={[4.7, 0, -3.1]} rotation={[0, -0.28, 0]}>
    <Box p={[0, 0.14, 0]} s={[1.5, 0.28, 1.1]} c="#6b5a44" />
    <Cyl p={[0, 1.55, 0]} rt={0.11} rb={0.17} h={2.9} c="#39424c" seg={14} />
    <Box p={[0, 0.55, 0.42]} s={[0.72, 0.5, 0.08]} c={INK} />
    <mesh position={[0, 0.55, 0.47]}><planeGeometry args={[0.64, 0.42]} />
      <meshStandardMaterial map={labelTex('SATU', 'CONTOH', '#22365e')} roughness={0.85} /></mesh>
    <group position={[0, 3.02, 0]} rotation={[0, 0, tilt]}>
      <Box p={[0, 0, 0]} s={[3.15, 0.13, 0.13]} map={kayuTex()} />
      <Box p={[0, 0.09, 0]} s={[3.15, 0.045, 0.15]} c={INK} />
      <mesh castShadow><sphereGeometry args={[0.17, 16, 12]} /><M c="#c9a23a" /></mesh>
      <Rod a={[0, 0, 0]} b={[0, -0.62, 0]} r={0.022} c="#b91408" />
      <mesh position={[0, -0.72, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.09, 0.22, 10]} /><M c="#b91408" /></mesh>
      {pan(-1, adaPanas ? <KubusUdara p={[0, -0.30, 0]} panas t={t} jatuh={cl((t - 25.0) / 0.9)} /> : null)}
      {pan(1, adaBiasa ? <KubusUdara p={[0, -0.30, 0]} panas={false} t={t} jatuh={cl((t - 29.5) / 0.9)} /> : null)}
    </group>
  </group>;
};
// FULL V2: strip full membuktikan tangga lama meluncur sendiri ke tanah
// 38,2-39,2 (besar di foreground, tanpa tangan) lalu tegak sendiri 61-62,3.
// Sekarang tangga tetap bersandar sampai keranjang terangkat, lalu JATUH
// karena sandarannya pergi (42,35-43,1); kru kanan jalan mengambilnya dan
// menegakkannya dengan dua tangan di rel (61,0-62,2, lihat orang()).
function tanggaGeom(t: number, B: V3): {a: V3; b: V3} {
  const geser = seg(t, [[42.35, 0], [43.1, 1]]) * (1 - seg(t, [[61.0, 0], [62.2, 1]]));
  const a = l3([1.28, 0.02, 0.72], [1.35, 0.02, 0.85], geser);
  const b = l3([0.80, Math.min(B[1], 0.15) + 1.02, 0.58], [2.05, 0.10, 1.70], geser);
  return {a, b: [b[0], b[1] + Math.sin(geser * Math.PI) * 0.12, b[2]]};
}
const Tangga: React.FC<{t: number; B: V3}> = ({t, B}) => {
  const {a, b} = tanggaGeom(t, B);
  return <group>
    {[-0.24, 0.24].map((o) => <Rod key={o} a={[a[0] + o, a[1], a[2]]} b={[b[0] + o, b[1], b[2]]} r={0.032} c="#7a5230" />)}
    {[0.14, 0.32, 0.5, 0.68, 0.86].map((u) => { const m = l3(a, b, u); return (
      <Rod key={u} a={[m[0] - 0.24, m[1], m[2]]} b={[m[0] + 0.24, m[1], m[2]]} r={0.026} c="#9a6f42" />); })}
  </group>;
};
// aliran udara kipas: garis debu bergerak masuk mulut
const Aliran: React.FC<{t: number; mouth: V3}> = ({t, mouth}) => {
  const k = denyut(t, 8.35, 12.7, 0.3); if (k <= 0.02) return null;
  const f = kipasP(t), a: V3 = [f[0] - 0.3, 0.85, f[2] - 0.45];
  return <group>{Array.from({length: 42}).map((_, i) => {
    const u = (t * (0.85 + rnd(i) * 0.6) + rnd(i * 3)) % 1;
    const p = l3(a, mouth, u), r = (1 - u) * 0.52 + 0.06, th = rnd(i * 7) * 6.28 + t * 3;
    return <mesh key={i} position={[p[0] + Math.cos(th) * r * rnd(i * 5), p[1] + Math.sin(th) * r * 0.8, p[2] + Math.sin(th + 1) * r * 0.5]}
      scale={[2.6, 0.6, 0.6]} rotation={[0, 0.7, 0]} renderOrder={6}>
      <sphereGeometry args={[0.035, 8, 6]} />
      <meshBasicMaterial color="#f3e2bc" transparent opacity={0.75 * k} depthWrite={false} /></mesh>; })}</group>;
};
// lapisan angin: garis putih tipis berlawanan arah di dua ketinggian
const LapisanAngin: React.FC<{t: number}> = ({t}) => {
  const k = denyut(t, 51.0, 61.6, 0.8); if (k <= 0.02) return null;
  return <group>{[0, 1].map((lap) => Array.from({length: 16}).map((_, i) => {
    const arah = lap ? -1 : 1, y = lap ? 8.6 + rnd(i) * 2.2 : 4.6 + rnd(i * 3) * 1.6;
    const x = ((rnd(i * 7 + lap) * 36 + arah * t * (2.2 + rnd(i))) % 36 + 36) % 36 - 18;
    return <mesh key={lap + '-' + i} position={[x, y, -3 - rnd(i * 11) * 9]} scale={[7, 0.55, 0.55]} renderOrder={4}>
      <sphereGeometry args={[0.09, 8, 6]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.5 * k} depthWrite={false} /></mesh>; }))}</group>;
};
const TaliTahan: React.FC<{D: Dunia; t: number; hands: V3[]}> = ({D, t, hands}) => {
  const lepas = cl((t - 42.2) / 0.8);
  if (t > 44.5 || t < 14.5) return null;
  return <group>{hands.map((h, i) => {
    const ikat: V3 = [D.B[0] + Math.sign(h[0] - D.B[0]) * 0.80, D.B[1] + 1.0, D.B[2] + 0.35];
    const ujung = l3(ikat, [h[0] * 0.72, 0.06, h[2] * 0.8], sm(lepas));
    const mid: V3 = [(h[0] + ujung[0]) / 2, (h[1] + ujung[1]) / 2 - 0.06 - lepas * 0.3, (h[2] + ujung[2]) / 2];
    return <group key={i}><Rod a={h} b={mid} r={0.020} c="#4a3a28" /><Rod a={mid} b={ujung} r={0.020} c="#4a3a28" /></group>;
  })}</group>;
};

// UJI GERAK V2: bidang tokoh ada di BELAKANG roda/gagang, jadi tinju rig selalu
// tertutup properti yang dipegangnya. Tinju bola sewarna lidi (#3a2a2c, r sama
// handTex) digambar di titik genggam itu sendiri, di depan properti.
const Tinju: React.FC<{p: V3}> = ({p}) => (
  <mesh position={p} castShadow><sphereGeometry args={[0.048, 14, 10]} /><M c="#3a2a2c" /></mesh>);

function orang(t: number, hook: boolean, D: Dunia): PersonP[] {
  const B = D.B, heboh = hook ? 0.3 : Math.max(denyut(t, 20.2, 24.3, 0.6) * 0.75, denyut(t, 42.0, 47, 0.5), denyut(t, 62.4, 66, 0.4) * 0.85);
  const ker = kerumunan(t, heboh);
  if (hook) return [
    {who: 'rakaBalon', p: [1.85, 0, 0.75], act: t < 3.12 ? 'point' : t < 4.2 ? 'think' : 'eureka',
      lf: Math.round((t < 3.12 ? t : t < 4.2 ? t - 3.12 : t - 4.2) * 30), // bukan frame global: gestur masuk, bukan pop
      expr: t < 4.2 ? 'surprised' : 'grin', view: 'front', seed: 3, pointUp: t >= 4.2,
      gripPts: t < 3.12 ? {l: [1.30, 1.08, 0.65]} : undefined, gaze: t < 3.12 ? [0, 1.2, 0.4] : 'cam'},
    {who: 'pilot', p: [-1.8, 0, 0.8], act: 'cross', expr: 'proud', view: 'front', seed: 7},
    {who: 'kru', p: [-2.8, 0, 1.3], act: 'pull', expr: 'neutral', view: 'front', seed: 5, gripPts: {l: [-2.45, 0.92, 1.05], r: [-2.3, 0.84, 1.15]}},
    ...ker];
  // RAKA: mahkota -> lapangan -> neraca -> tangga -> keranjang -> gag
  let raka: PersonP;
  const jalanR = pts(t, [[5.4, [-0.2, 0, 2.2]], [8.0, [-4.7, 0, -1.1]], [13.6, [-4.7, 0, -1.1]],
    [15.2, [-3.9, 0, 1.6]], [17.8, [2.2, 0, 1.1]], [21.5, [2.3, 0, 1.2]], [24.0, [1.85, 0, 0.4]],
    [32.94, [1.85, 0, 0.4]], [34.6, [1.28, 0, 0.95]]]);
  if (t < 34.6) {
    const crown = kainAxis(1, {mouth: D.mouth, inflate: D.inflate, upright: D.upright, dir: DIR});
    const hand: V3 = [jalanR[0] + 0.38, 0.95 + Math.sin(t * 3) * 0.03, jalanR[2] - 0.08];
    const diMahkota = t > 7.8 && t < 13.7, diNeraca = t > 23.8;
    raka = {who: 'rakaBalon', p: jalanR, seed: 3, view: 'front',
      act: diMahkota ? 'pull' : diNeraca ? (t < 29.5 ? 'present' : 'point') : (t < 8.0 || (t > 13.6 && t < 17.8) || (t > 21.5 && t < 24.0) || t > 32.94) ? 'walk' : 'cheer',
      expr: diMahkota ? (t < 12.5 ? 'angry' : 'surprised') : diNeraca ? (t < 30.3 ? 'surprised' : 'grin') : t > 17.8 ? 'surprised' : 'neutral',
      pace: 1.25, gaze: diNeraca ? [4.9, 2.2, -3.1] : diMahkota ? crown : [0, 3.5, 0],
      gripPts: diMahkota ? {l: hand, r: [hand[0] - 0.12, hand[1] - 0.15, hand[2] + 0.06]}
        : diNeraca ? {r: [2.45, 1.35 + Math.sin(t * 1.4) * 0.12, -0.2]} : undefined};
  } else if (t < 38.1) { // memanjat tangga sungguhan: kaki naik bertahap, tangan di rel lalu bibir
    const u = cl((t - 34.6) / 2.6), langkah = sm(u) + Math.sin(u * Math.PI * 5) * 0.018;
    const p = t < 37.2 ? l3([1.28, 0, 0.95], [0.98, 0.62, 0.70], langkah)
      : l3([0.98, 0.62, 0.70], [B[0] + 0.46, B[1] + 0.28, B[2] + 0.12], sm(cl((t - 37.2) / 0.9)));
    // UJI GERAK V2: pose climb (kaki berganti+lutut), tangan di dua rel tangga
    // berganti tinggi mengikuti langkah, baru memegang bibir saat sudah dekat
    // (lama: tangan kanan ditargetkan ke bibir 0,71 unit, jangkauan 0,51).
    // ronde 2 strip: grip rel setinggi kepala terbaca tinju melayang di samping
    // kepala (tangga pendek, rel di belakang badan). Tangan ke bibir keranjang.
    raka = {who: 'rakaBalon', p, act: 'climb', pace: 0.96, expr: t < 37.2 ? 'angry' : 'grin', view: 'front', seed: 3,
      gripPts: {l: tepiK(B, 0.55), r: tepiK(B, 0.85)},
      gaze: [0, 2.6, 0]};
  } else if (t < 62.7) {
    const diRoda = t > 39.7 && t < 43.5, diTali = t > 46.5 && t < 51.6;
    raka = {who: 'rakaBalon', p: [B[0] + 0.46, B[1] + 0.28, B[2] + 0.12], seed: 3, view: 'front',
      act: diRoda || diTali ? 'pull' : t > 54.5 && t < 57.3 ? 'point' : t > 43.5 && t < 44.8 ? 'cheer' : 'talk',
      expr: t < 40.15 ? 'worried' : t < 42.2 ? 'surprised' : t < 44.8 ? 'shock' : diTali ? 'worried' : t > 59 ? 'happy' : 'grin',
      gaze: diRoda ? valveAt(B) : diTali ? [B[0], B[1] + 7, B[2]] : [B[0] + 7, B[1] + 1.2, B[2]],
      gripPts: diRoda ? {l: kenop(D), r: tepiK(B, 0.70)}
        : diTali ? {l: [taliHand(D)[0] - 0.09, taliHand(D)[1], taliHand(D)[2]], r: [taliHand(D)[0] + 0.11, taliHand(D)[1] - 0.02, taliHand(D)[2]]}
        : {l: tepiK(B, 0.16), r: tepiK(B, 0.70)}};
  } else { // turun tangga sisi lalu gag besar menghadap kamera
    const p = pts(t, [[62.7, [B[0] + 0.46, B[1] + 0.28, B[2] + 0.12]], [63.15, [1.02, 0.58, 0.78]], [63.8, [1.5, 0, 1.3]]]);
    // UJI GERAK V2: turun tangga yang sudah ditegakkan lagi (pose climb, tangan
    // bibir lalu rel). lf shrug dihitung dari awal gag: lama lf=frame global,
    // shrug muncul seketika penuh di 64,3 lalu runtuh di frame terakhir.
    raka = {who: 'rakaBalon', p, seed: 3, view: 'front', pace: 1.1,
      lf: Math.max(0, Math.round((t - 64.3) * 30)),
      act: t < 63.8 ? 'climb' : t < 64.3 ? 'lookSide' : 'shrug',
      expr: t < 64.3 ? 'surprised' : 'grin', gaze: t < 64.3 ? [0, 1.1, 0.5] : 'cam',
      gripPts: t < 63.6 ? {l: tepiK(B, 0.55), r: tepiK(B, 0.85)} : undefined};
  }
  // PILOT: mengarahkan -> naik keranjang -> roda/arahtangan
  // UJI GERAK V2: pilot lama meluncur tanpa kaki jalan (point/talk sambil pindah)
  // lalu melayang bersedekap masuk keranjang. Sekarang jalan sungguhan antar
  // perhentian, lalu memanjat tangga yang sama dan melangkah ke sisi kiri.
  const pilot: PersonP = t < 12.2
    ? {who: 'pilot', p: pts(t, [[5.4, [3.0, 0, -1.4]], [7.2, [3.0, 0, -1.4]], [9.4, [2.6, 0, 0.2]], [10.8, [2.6, 0, 0.2]], [12.2, [1.5, 0, 1.1]]]),
        act: (t > 7.2 && t < 9.4) || t > 10.8 ? 'walk' : t < 7.2 ? 'point' : 'talk',
        pace: 1.15, expr: 'proud', view: 'front', seed: 7, gaze: [0, 1.2, 0]}
    : {who: 'pilot',
        p: t < 13.7 ? pts(t, [[12.2, [1.5, 0, 1.1]], [12.9, [1.0, 0.58, 0.75]], [13.35, [0.25, B[1] + 0.34, 0.30]], [13.7, [B[0] - 0.46, B[1] + 0.28, B[2] + 0.10]]])
          : [B[0] - 0.46, B[1] + 0.28, B[2] + 0.10],
        seed: 7, view: 'front', pace: 1.2,
        act: t < 13.35 ? 'climb' : t < 13.7 ? 'walk'
          : (t > 13.8 && t < 20.5) || (t > 52.8 && t < 55.6) || (t > 58.7 && t < 60.4) || (t > 37.4 && t < 39.65) ? 'pull'
          : t >= 39.65 && t < 40.2 ? 'point' : t > 44.7 && t < 46.6 ? 'point' : 'cross',
        expr: t > 42.2 && t < 44.8 ? 'grin' : t > 46.6 && t < 51.6 ? 'neutral' : 'proud',
        gaze: t > 39.3 && t < 43 ? valveAt(B) : [B[0], B[1] + 5, B[2]],
        gripPts: t < 12.9 ? {l: tepiK(B, 0.55), r: tepiK(B, 0.85)}
          : t < 13.7 ? {l: tepiK(B, 0.30), r: tepiK(B, 0.78)}
          : (t > 13.8 && t < 20.5) || (t > 52.8 && t < 55.6) || (t > 58.7 && t < 60.4) || (t > 37.4 && t < 39.65)
          ? {r: kenop(D), l: tepiK(B, -0.70)} : {l: tepiK(B, -0.70)}};
  // KRU: kipas/mulut -> tali penahan -> melambai -> menyambut
  const tg = tanggaGeom(t, B), tegak = t >= 61.0 && t < 62.2;
  const kruP: V3 = tegak ? [tg.b[0] + 0.45, 0, tg.b[2] + 0.48]
    : pts(t, [[5.4, [2.9, 0, 3.0]], [13.5, [2.9, 0, 3.0]], [15.4, [5.6, 0, 2.4]], [17.5, [3.0, 0, -1.3]],
      [59.6, [3.0, 0, -1.3]], [60.9, [2.5, 0, 2.18]], [61.0, [2.5, 0, 2.18]],
      [62.2, [1.25, 0, 1.06]], [62.9, [2.35, 0, 1.55]], [65.2, [2.35, 0, 1.55]]]);
  const kru2P = pts(t, [[5.4, [0.1, 0, 2.7]], [13.5, [0.1, 0, 2.7]], [15.5, [-2.9, 0, 1.4]],
    [60.5, [-2.9, 0, 1.4]], [62.0, [-2.4, 0, 1.1]], [65.2, [-2.4, 0, 1.1]]]);
  const menahan = t > 15.5 && t < 42.2;
  const rel = (u: number, o: number): V3 => { const m = l3(tg.a, tg.b, u); return [m[0] + o, m[1], m[2] + 0.05]; };
  const kru: PersonP = {who: 'kru', p: kruP, seed: 5, view: 'front',
    act: t < 13.5 ? 'pull' : t < 17.5 || (t > 59.6 && t < 62.9) ? 'walk' : menahan ? 'pull' : 'wave',
    expr: menahan ? 'angry' : t > 42.2 ? 'happy' : 'neutral', pace: 1.2,
    gripPts: t < 13.5 ? {l: [2.45, 0.98, 2.45], r: [2.65, 0.92, 2.75]}
      : t < 15.4 ? {l: [kipasP(t)[0] + 0.55, 0.95, kipasP(t)[2] + 0.35], r: [kipasP(t)[0] + 0.72, 0.88, kipasP(t)[2] + 0.55]}
      : tegak ? {l: rel(0.85, -0.18), r: rel(0.68, 0.18)}
      : menahan ? {l: [kruP[0] - 0.38, 0.92, kruP[2] + 0.15], r: [kruP[0] - 0.22, 0.84, kruP[2] + 0.22]} : undefined};
  const kru2: PersonP = {who: 'kru2', p: kru2P, seed: 9, view: 'front',
    act: t < 13.5 ? 'pull' : t < 15.5 || (t > 60.5 && t < 62.0) ? 'walk' : menahan ? 'pull' : 'cheer',
    expr: menahan ? 'angry' : t > 42.2 ? 'happy' : 'neutral', pace: 1.2,
    gripPts: t < 13.5 ? {l: [0.55, 0.98, 2.0], r: [0.80, 1.08, 1.8]}
      : menahan ? {l: [kru2P[0] + 0.38, 0.92, kru2P[2] - 0.12], r: [kru2P[0] + 0.22, 0.84, kru2P[2] - 0.05]} : undefined};
  return [raka, pilot, kru, kru2, ...ker];
}

// kamera: kunci [t, posisi, lihat, fov]; creep-hold-push ditulis sebagai kunci rapat,
// gerak besar 0,6-1,3 dtk mendarat di kata; ekstrapolasi kecil supaya dissolve bergerak.
type Kunci = [number, V3, V3, number?];
function lacak(t: number, ks: Kunci[]): {cam: V3; look: V3; fov?: number} {
  const ez = (u: number) => { u = cl(u); return u * u * (3 - 2 * u) * (1 - 0.12 * u) + 0.12 * u * u * u; };
  if (t < ks[0][0] || t > ks[ks.length - 1][0]) {
    const awal = t < ks[0][0], a = awal ? ks[1] : ks[ks.length - 2], b = awal ? ks[0] : ks[ks.length - 1];
    const dt = (t - b[0]) / Math.max(0.2, Math.abs(b[0] - a[0])) * 0.35;
    const geser = (x: V3, y: V3): V3 => [x[0] + (x[0] - y[0]) * dt, x[1] + (x[1] - y[1]) * dt, x[2] + (x[2] - y[2]) * dt];
    return {cam: geser(b[1], a[1]), look: geser(b[2], a[2]), fov: b[3]};
  }
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const u = ez((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]));
    return {cam: l3(ks[i - 1][1], ks[i][1], u), look: l3(ks[i - 1][2], ks[i][2], u),
      fov: lerp(ks[i - 1][3] ?? 42, ks[i][3] ?? 42, u)};
  }
  const l = ks[ks.length - 1]; return {cam: l[1], look: l[2], fov: l[3]};
}
function kamera(take: number, t: number): {cam: V3; look: V3; fov?: number} {
  const B = (tt: number) => balonPos(tt, take < 2);
  const r = (tt: number, x: number, y: number, z: number): V3 => [B(tt)[0] + x, B(tt)[1] + y, B(tt)[2] + z];
  const K: Kunci[][] = [
    // 1 hook: ECU keranjang tanpa setir -> creep -> pull-back ungkap raksasa -> push pelan
    [[0, [1.75, 2.0, 4.7], [0.05, 1.65, 0.2], 46], [0.85, [1.60, 1.92, 4.35], [0.05, 1.62, 0.2], 46],
     [2.05, [3.6, 3.4, 14.2], [0, 3.8, 0], 40], [3.12, [3.1, 3.1, 12.8], [0.2, 3.6, 0], 40]],
    // 2 CU Raka
    [[3.12, [3.1, 1.7, 5.2], [1.8, 1.05, 0.75], 44], [4.15, [2.22, 1.28, 2.7], [1.83, 1.10, 0.75], 46],
     [4.6, [2.16, 1.26, 2.6], [1.83, 1.10, 0.75], 46], [5.4, [1.65, 1.20, 2.45], [1.85, 1.08, 0.75], 46]],
    // 3 kain lemas aerial -> crane turun -> punch ke kipas -> track mulut
    [[5.4, [6.8, 7.2, 12.8], [-0.9, 0.2, -0.6], 40], [7.3, [4.6, 2.9, 9.0], [-0.8, 0.5, -0.3], 42],
     [7.9, [5.0, 3.1, 9.6], [-0.4, 0.5, -0.2], 41], [8.9, [5.4, 2.0, 8.4], [0.7, 0.85, 0.9], 44],
     [10.7, [3.2, 1.9, 7.8], [-0.2, 0.9, 0.2], 43]],
    // 4 tracking kain menggembung ke Raka di tali mahkota
    [[10.7, [4.8, 2.3, 8.6], [0.2, 1.0, 0.2], 42], [11.9, [1.6, 3.4, 9.2], [-1.2, 1.6, -0.6], 41],
     [12.6, [0.6, 3.2, 11.0], [-1.5, 1.8, -0.8], 41], [13.44, [0.2, 2.8, 10.4], [-1.9, 1.7, -0.9], 41]],
    // 5 ECU roda pilot (roda +-1/3 lebar) -> api -> tilt naik
    [[13.44, [3.8, 2.1, 7.2], [0, 1.7, 0], 43], [14.15, [1.18, 1.72, 3.15], [0.02, 1.32, 0.55], 47],
     [14.95, [1.08, 1.68, 2.98], [0.02, 1.38, 0.5], 47], [15.7, [1.7, 2.3, 4.4], [0, 2.3, 0.1], 45],
     [16.46, [2.6, 2.9, 6.2], [0, 2.9, 0], 43]],
    // 6 bukan roket: push mulut+api -> pull-back kain berdiri
    [[16.46, [4.8, 2.6, 9.0], [0, 3.0, 0], 42], [18.0, [2.5, 3.4, 5.6], [0, 3.1, 0], 45],
     [18.7, [2.35, 3.45, 5.3], [0, 3.2, 0], 45], [20.4, [5.6, 4.8, 13.2], [0, 3.9, 0], 39]],
    // 7 skala + kerumunan depan besar -> dolly ke neraca
    [[20.4, [-6.4, 1.5, 9.0], [0.2, 3.8, -0.3], 41], [22.2, [-4.2, 2.4, 12.6], [0.2, 3.7, -0.3], 39],
     [23.2, [-1.5, 2.2, 11.5], [1.2, 3.0, -0.8], 40], [24.28, [1.2, 2.1, 7.6], [3.4, 1.9, -2.4], 43]],
    // 8 kubus panas jatuh ke neraca, partikel renggang cepat
    [[24.28, [5.6, 2.5, 5.4], [4.5, 1.9, -2.9], 43], [25.7, [4.2, 2.15, 3.0], [3.7, 1.95, -3.0], 45],
     [26.6, [4.0, 2.1, 2.7], [3.7, 1.95, -3.0], 45], [28.82, [2.6, 2.4, 4.6], [4.4, 2.0, -3.0], 42]],
    // 9 kubus biasa, balok miring -> pull-back kain raksasa tetap di cerita
    [[28.82, [3.4, 2.4, 4.4], [4.9, 2.0, -3.0], 42], [30.4, [5.2, 2.25, 3.4], [5.2, 1.9, -3.1], 44],
     [31.1, [5.9, 2.9, 7.4], [4.4, 2.0, -3.0], 40], [32.94, [6.6, 4.8, 14.5], [0.7, 3.5, -0.8], 38]],
    // 10 selisih mengalahkan beban: wide -> tangga -> Raka memanjat -> tali menegang
    [[32.94, [6.0, 4.6, 13.8], [0, 3.8, 0], 39], [34.8, [4.2, 2.2, 8.0], [0.6, 1.3, 0.2], 43],
     [36.4, [3.0, 1.9, 5.6], [0.8, 1.15, 0.4], 45], [37.8, [2.7, 2.0, 5.2], [0.3, 1.5, 0.2], 45],
     [39.36, [3.4, 2.4, 7.6], [0, 1.8, 0], 42]],
    // 11 ECU roda Raka -> api -> punch-out lepas tanah, kerumunan menyusut
    [[39.36, [2.8, 2.0, 6.0], r(39.36, 0, 1.5, 0), 44], [40.25, [1.12, 1.85, 3.1], r(40.25, 0.02, 1.38, 0.55), 47],
     [41.3, [1.02, 1.82, 2.95], r(41.3, 0.02, 1.50, 0.45), 47], [42.35, [1.8, 2.4, 4.6], r(42.35, 0.2, 1.5, 0.1), 45],
     [43.4, [5.2, 4.2, 9.5], r(43.4, 0, 1.8, 0), 41], [44.74, [8.0, 8.6, 15.0], [0.2, 3.4, -0.8], 38]],
    // 12 mendingin -> ECU tali ditarik 0,43 -> naik ke katup puncak dalam take sama
    [[44.74, r(44.74, 4.6, 2.0, 7.0), r(44.74, 0, 1.6, 0), 43], [46.2, r(46.2, -3.4, 1.8, 6.4), r(46.2, 0, 1.7, 0), 43],
     [47.05, r(47.05, 1.55, 1.95, 3.9), r(47.05, 0.22, 1.42, 0.5), 47],
     [48.55, r(48.55, 1.42, 1.90, 3.7), r(48.55, 0.22, 1.30, 0.5), 47],
     [49.7, r(49.7, 3.2, 8.9, 6.4), r(49.7, 0, 7.6, 0), 44], [51.54, r(51.54, -2.6, 9.3, 7.0), r(51.54, 0, 7.4, 0), 42]],
    // 13 angin berlapis: aerial petak/sungai -> push api -> pull-back lapisan
    [[51.54, [9.5, 8.0, 15.5], r(51.54, 0, 3.2, 0), 38], [53.4, [7.0, 6.4, 11.5], r(53.4, 0, 2.6, 0), 40],
     [54.6, r(54.6, 3.4, 2.4, 6.4), r(54.6, 0, 1.9, 0), 44], [55.6, r(55.6, 5.0, 3.2, 9.5), r(55.6, 0, 2.8, 0), 41],
     [57.28, [9.5, 15.0, 18.0], r(57.28, 0, 2.2, 0), 37]],
    // 14 panas-ketinggian-angin -> turun -> mendarat berbobot -> CU gag setir kosong
    [[57.28, [-8.5, 8.5, 14.0], r(57.28, 0, 3.2, 0), 38], [59.4, r(59.4, -3.6, 2.6, 7.2), r(59.4, 0, 2.2, 0), 43],
     [60.6, [6.4, 5.6, 12.5], r(60.6, 0, 3.0, 0), 39], [62.3, [5.6, 3.4, 12.0], r(62.3, 0, 2.8, 0), 39],
     [63.2, [3.8, 2.1, 7.4], [0.7, 1.4, 0.4], 42], [64.2, [2.35, 1.45, 4.35], [1.15, 1.05, 0.9], 46],
     [65.163, [2.18, 1.40, 4.05], [1.22, 1.02, 0.95], 46]],
  ];
  return lacak(t, K[take]);
}

function sceneAt(t: number, take: number): Shot {
  const hook = take < 2, D = dunia(t, hook), B = D.B;
  const crown = kainAxis(1, {mouth: D.mouth, inflate: D.inflate, upright: D.upright, dir: DIR});
  const top: V3 = [D.mouth[0], D.mouth[1] + H_KAIN, D.mouth[2]];
  const people = orang(t, hook, D);
  const kruTangan: V3[] = hook ? [] : [[3.0 - 0.38, 0.92, -1.15], [-2.9 + 0.38, 0.92, 1.28]];
  return {...kamera(take, t), people, angin: t > 53.8 && t < 61 ? -1 : 1,
    node: <group>
      <Kain mouth={D.mouth} inflate={D.inflate} upright={D.upright} dir={DIR} sway={D.sway} valve={D.valve} t={t} />
      {D.upright > 0.35 && <TaliBeban b={B} mouth={D.mouth} />}
      {!hook && t > 46.4 && t < 52.2 && <TaliKatup mouth={D.mouth} hand={taliHand(D)} sway={D.sway} />}
      <Keranjang b={B} flame={D.flame} t={t} mouth={D.mouth} tilt={D.tilt} roda={D.roda} />
      {!hook && ((t > 13.8 && t < 20.5) || (t > 37.4 && t < 43.5) || (t > 52.8 && t < 55.6) || (t > 58.7 && t < 60.4))
        && <Tinju p={[kenop(D)[0], kenop(D)[1], kenop(D)[2] + 0.06]} />}
      {!hook && t > 46.5 && t < 51.6 && <>
        <Tinju p={[taliHand(D)[0] - 0.09, taliHand(D)[1], taliHand(D)[2] + 0.05]} />
        <Tinju p={[taliHand(D)[0] + 0.11, taliHand(D)[1] - 0.02, taliHand(D)[2] + 0.05]} />
      </>}
      {D.flame > 0.05 && <Riak p={[D.mouth[0], D.mouth[1] + 0.15, D.mouth[2]]} k={D.flame * 0.8} t={t} />}
      {D.valve > 0.03 && <Riak p={[top[0] + 0.18, top[1] + 0.12, top[2]]} k={D.valve} t={t} />}
      {!hook && t < 20.5 && <Kipas p={kipasP(t)} ry={kipasRy(t)} spin={denyut(t, 8.3, 12.9, 0.6)} t={t} />}
      {!hook && t >= 20.5 && <Kipas p={[5.1, 0, 1.9]} ry={1.2} spin={0} t={t} />}
      {!hook && <Aliran t={t} mouth={D.mouth} />}
      {!hook && t > 7.6 && t < 13.8 && <Rod a={crown} b={[-4.32, 0.95, -1.18]} r={0.024} c="#4a3a28" />}
      <Neraca t={t} hook={hook} />
      {!hook && <Tangga t={t} B={B} />}
      {!hook && <TaliTahan D={D} t={t} hands={kruTangan} />}
      {!hook && <LapisanAngin t={t} />}
      {!hook && <Debu p={[0, 0, 0]} k={t > 42.1 && t < 43.6 ? cl((t - 42.1) / 1.1) : t > 62.5 && t < 64 ? cl((t - 62.5) / 1.1) : -1} />}
    </group>};
}

const CamRig: React.FC<{s: Shot}> = ({s}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...s.cam); c.fov = s.fov ?? 42; c.lookAt(...s.look); c.updateProjectionMatrix();
  return null;
};
const Scene: React.FC<{t: number; f: number; take: number}> = ({t, f, take}) => {
  const s = sceneAt(t, take);
  const cam = new THREE.Vector3(...s.cam);
  return <>
    <Sky />
    <fog attach="fog" args={['#8fa8c8', 34, 105]} />
    <CamRig s={s} />
    <hemisphereLight args={['#7fa8e0', '#cbb28a', 0.92]} />
    <directionalLight position={[9, 12, -10]} intensity={3.65} color="#fff0d2" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18}
      shadow-camera-bottom={-18} shadow-camera-near={1} shadow-camera-far={60} shadow-bias={-0.0003} shadow-normalBias={0.02} />
    <directionalLight position={[-7, 2.5, 11]} intensity={1.02} color="#dfe9f5" />
    <Lapangan t={t} angin={s.angin ?? 1} />
    {s.node}
    {s.people.map((p, i) => <Character key={i} c={p} f={f} cam={cam} />)}
  </>;
};

// 13 dissolve 4 frame; take lama dan baru sama-sama dievaluasi pada t berjalan
export const Video: React.FC = () => {
  const f = useCurrentFrame(), {width, height} = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { document.fonts.load('400 80px "Archivo Black"').then(() => document.fonts.ready).then(() => { setReady(true); continueRender(h); }); }, [h]);
  if (!ready) return null;
  const t = f / 30;
  let take = TAKES.findIndex((a, i) => i < 14 && t >= a && t < TAKES[i + 1]);
  if (take < 0) take = 13;
  const batas = TAKES[take], dis = take > 0 && t < batas + 4 / 30;
  const cap = CAPS.find(([, a, bb]) => t >= a && t < bb) ?? CAPS.find(([, a, bb]) => t >= a && t <= bb + 0.10);
  const k = width / 1080;
  const canvas = (tk: number) => (
    <ThreeCanvas width={width} height={height} shadows="soft"
      gl={{antialias: true, toneMapping: THREE.NoToneMapping}} camera={{fov: 42, near: 0.05, far: 400}}>
      <Scene t={t} f={f} take={tk} />
    </ThreeCanvas>);
  return <AbsoluteFill style={{backgroundColor: '#2c5ca8'}}>
    <Audio src={staticFile('audio.wav')} />
    {dis && <div style={{position: 'absolute', inset: 0}}>{canvas(take - 1)}</div>}
    <div style={{position: 'absolute', inset: 0, opacity: dis ? cl((t - batas) / (4 / 30)) : 1}}>{canvas(take)}</div>
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: 'radial-gradient(ellipse 80% 68% at 50% 42%, rgba(255,240,210,0.05) 0%, rgba(0,0,0,0) 58%, rgba(20,20,54,0.20) 100%)'}} />
    {cap && <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.708, transform: 'translateY(-50%)', textAlign: 'center',
      fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: Math.min(70, 1020 / (cap[0].length * 0.66)) * k, whiteSpace: 'nowrap', lineHeight: 1.1, color: '#fff', letterSpacing: 0.5 * k,
      WebkitTextStroke: `${11 * k}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${4 * k}px 0 rgba(0,0,0,.5)`, padding: `0 ${46 * k}px`}}>
      {cap[0].toLowerCase()}</div>}
  </AbsoluteFill>;
};
