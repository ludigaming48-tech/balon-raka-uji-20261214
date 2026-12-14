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
import {CAPS, SHOTS, TOTAL} from './timing';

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
    g.fillStyle = i % 2 ? '#f6dcb0' : '#c9251b'; g.fillRect(i * s, 0, s, 1024);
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
      vec3 top = vec3(0.184,0.353,0.659); vec3 mid = vec3(0.282,0.451,0.761);
      vec3 hor = vec3(0.380,0.545,0.820); vec3 haze = vec3(0.608,0.643,0.714);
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
        <meshBasicMaterial color="#eef0ea" fog={false} /></mesh>))}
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
    pts.push([mouth[0] + 0.06 + sway * Math.sin(u * Math.PI * 0.62), mouth[1] + H_KAIN * u,
      mouth[2] + Math.sqrt(Math.max(0.02, r * r - 0.004)) + 0.045]);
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
export const valveAt = (b: V3): V3 => [b[0] + 0.02, b[1] + 1.22, b[2] + 0.82];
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
    <FlameLayer r={0.220 * w} len={len} c1="#d94a12" c2="#f07a18" o={0.50} t={t} ph={0} ro={8} />
    <FlameLayer r={0.150 * w} len={len * 0.86} c1="#f59a1f" c2="#ffc93a" o={0.78} t={t} ph={2.1} ro={9} />
    <FlameLayer r={0.100 * w} len={len * 0.64} c1="#ffd968" c2="#fff3c0" o={0.98} t={t} ph={4.2} ro={10} />
    <FlameLayer r={0.095 * w} len={len * 0.24} c1="#2f6fd4" c2="#6fb7ff" o={0.92} t={t} ph={1.3} ro={11} />
    <pointLight position={[0, len * 0.4, 0]} intensity={5 * k} distance={6} color="#ff9a3a" />
  </group>;
};
// riak udara panas tipis (puncak/mulut), selektif dan kausal
const Riak: React.FC<{p: V3; k: number; t: number}> = ({p, k, t}) => k <= 0.02 ? null : <group>
  {[0, 1, 2].map((i) => {
    const u = ((t * 0.55 + i / 3) % 1);
    return <mesh key={i} position={[p[0] + Math.sin(t * 3 + i * 2.1) * 0.10, p[1] + u * 1.15, p[2]]}
      scale={[1, 0.45, 1]} renderOrder={6}>
      <sphereGeometry args={[0.20 + u * 0.30, 14, 10]} />
      <meshBasicMaterial color="#fff3da" transparent opacity={0.34 * k * (1 - u)} depthWrite={false} /></mesh>;
  })}
</group>;
const Keranjang: React.FC<{b: V3; flame?: number; t: number; mouth?: V3; tilt?: number}> = ({b, flame = 0, t, mouth, tilt = 0}) => {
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
    <group position={[v[0] - b[0], v[1] - b[1], v[2] - b[2]]} rotation={[0.38, 0, 0]}>
      <mesh castShadow><torusGeometry args={[0.145, 0.034, 10, 26]} /><M c="#c01e10" /></mesh>
      {[0, Math.PI / 3, 2 * Math.PI / 3].map((a) => (
        <Box key={a} p={[0, 0, 0]} s={[0.29, 0.038, 0.038]} c="#8c1a12" r={[0, 0, a]} />))}
      <Cyl p={[0, 0, 0]} rt={0.050} h={0.10} c="#22282f" r={[Math.PI / 2, 0, 0]} seg={12} />
    </group>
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
    <group position={[0, 0.82, 0]} rotation={[0, 0, spin * t * 22 + (1 - spin) * 0.7]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[0, 0, i * Math.PI * 2 / 3]} castShadow>
          <group position={[0.32, 0, 0]} rotation={[0.6, 0, 0.25]}>
            <mesh scale={[1, 0.62, 0.10]}><sphereGeometry args={[0.30, 16, 10]} /><M c="#39424c" /></mesh>
          </group>
        </mesh>))}
    </group>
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
const House: React.FC<{p: V3; ry?: number; w?: number; wall?: string}> = ({p, ry = 0, w = 3.6, wall}) => {
  const h = 1.9, d = 2.5;
  return <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, h / 2, 0]} s={[w, h, d]} map={wall ? undefined : bataTex()} c={wall} />
    <Box p={[0, 0.09, 0]} s={[w + 0.14, 0.18, d + 0.14]} c="#a8906c" />
    {/* ink tepi tegas: sudut, lis atap, bubungan — yang gagal terbaca di v1 */}
    {[1, -1].map((sx) => [1, -1].map((sz) => (
      <Box key={sx + ',' + sz} p={[sx * w / 2, h / 2, sz * d / 2]} s={[0.075, h, 0.075]} c={INK} />)))}
    {[1, -1].map((s) => <group key={s}>
      <Box p={[0, h + 0.44, s * 0.72]} s={[w + 0.8, 0.10, 1.85]} map={atapTex()} r={[s * 0.60, 0, 0]} />
      <Box p={[0, h - 0.02, s * 1.52]} s={[w + 0.86, 0.11, 0.11]} c={INK} />
      {[1, -1].map((sx) => <Rod key={sx} a={[sx * (w / 2 + 0.42), h - 0.02, s * 1.52]}
        b={[sx * (w / 2 + 0.42), h + 0.92, 0]} r={0.045} c={INK} />)}
    </group>)}
    <Box p={[0, h + 0.94, 0]} s={[w + 0.88, 0.12, 0.18]} c={INK} />
    {[1, -1].map((s) => <mesh key={'g' + s} position={[s * (w / 2 - 0.01), h, 0]} rotation={[0, s * Math.PI / 2, 0]} castShadow receiveShadow>
      <shapeGeometry args={[(() => { const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, 0.86); sh.closePath(); return sh; })()]} />
      <M c="#ecd9b4" side={THREE.DoubleSide} /></mesh>)}
    <Box p={[-w * 0.24, 0.74, d / 2 + 0.04]} s={[0.70, 1.52, 0.08]} c={INK} />
    <Box p={[-w * 0.24, 0.74, d / 2 + 0.07]} s={[0.58, 1.40, 0.06]} c="#4c3524" map={kayuTex()} />
    <Box p={[w * 0.26, 1.16, d / 2 + 0.04]} s={[0.86, 0.86, 0.08]} c={INK} />
    <Box p={[w * 0.26, 1.16, d / 2 + 0.08]} s={[0.70, 0.70, 0.05]} c="#2c4258" />
    <Box p={[w * 0.26, 1.16, d / 2 + 0.11]} s={[0.07, 0.70, 0.03]} c={INK} />
    <Box p={[w * 0.26, 1.16, d / 2 + 0.11]} s={[0.70, 0.07, 0.03]} c={INK} />
    {/* detail terpilih ronde perbaikan: cerobong, daun jendela hijau, kilau kaca, ambang, jendela kecil */}
    <Box p={[w * 0.30, h + 0.95, -0.35]} s={[0.34, 0.85, 0.34]} map={bataTex()} />
    <Box p={[w * 0.30, h + 1.40, -0.35]} s={[0.46, 0.10, 0.46]} c={INK} />
    {[1, -1].map((sx) => <group key={'sh' + sx}>
      <Box p={[w * 0.26 + sx * 0.62, 1.16, d / 2 + 0.05]} s={[0.30, 0.90, 0.06]} c="#3f5a44" />
      <Box p={[w * 0.26 + sx * 0.62, 1.16, d / 2 + 0.09]} s={[0.05, 0.82, 0.03]} c={INK} />
    </group>)}
    <Box p={[w * 0.26 - 0.14, 1.30, d / 2 + 0.115]} s={[0.10, 0.52, 0.02]} c="#9fc2e0" r={[0, 0, 0.5]} />
    <Box p={[w * 0.26, 0.68, d / 2 + 0.09]} s={[1.0, 0.08, 0.16]} c="#a8906c" />
    <Box p={[-w * 0.24, 0.05, d / 2 + 0.22]} s={[0.95, 0.10, 0.42]} c="#b49a74" />
    <Box p={[w * 0.02, 1.30, d / 2 + 0.04]} s={[0.52, 0.52, 0.08]} c={INK} />
    <Box p={[w * 0.02, 1.30, d / 2 + 0.08]} s={[0.40, 0.40, 0.05]} c="#2c4258" />
    <Box p={[w * 0.02, 1.30, d / 2 + 0.11]} s={[0.06, 0.40, 0.03]} c={INK} />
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
const Lapangan: React.FC<{t: number; papan?: number; angin?: number}> = ({t, papan = 0, angin = 1}) => <group>
  {/* tanah kering krem besar, petak rumput pudar jauh, garis kapur */}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -10]} receiveShadow>
    <planeGeometry args={[220, 160]} /><M c="#fceed0" /></mesh>
  {[[-16, -22, 26, 12, '#93a463'], [14, -26, 30, 14, '#8a9a5c'], [-20, -6, 16, 10, '#9cab6c'],
    [19, -8, 18, 11, '#93a463'], [0, -38, 44, 12, '#7f9154'], [-14, 12, 20, 9, '#a3b174'],
    [16, 13, 22, 10, '#93a463']].map(([x, z, w, d, c], i) => (
    <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x as number, -0.02 + i * 0.001, z as number]} receiveShadow>
      <planeGeometry args={[w as number, d as number]} /><M c={c as string} /></mesh>))}
  {/* lingkaran kapur area balon + garis sumbu */}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
    <ringGeometry args={[3.35, 3.58, 56]} /><M c="#fbf4e2" /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0.55]} position={[-1.2, 0.003, -1.6]} receiveShadow>
    <planeGeometry args={[0.16, 11]} /><M c="#f2e6cc" /></mesh>
  {/* deret bangunan rendah jauh + pohon, tiga lapis */}
  <House p={[-6.4, 0, -13.5]} ry={0.24} w={4.0} />
  <House p={[6.8, 0, -14.5]} ry={-0.18} w={3.6} wall="#e4d0aa" />
  <House p={[0.6, 0, -17.5]} ry={0.04} w={3.4} />
  <House p={[-13.5, 0, -17]} ry={0.4} w={3.2} wall="#dcc7a0" />
  <House p={[14, 0, -18]} ry={-0.35} w={3.4} />
  <Tree p={[-4.6, 0, -9.5]} s={1.05} />
  <Tree p={[9.5, 0, -10]} s={1.0} />
  <Tree p={[-10.5, 0, -8]} s={0.92} />
  <Tree p={[3.4, 0, -12.5]} s={0.88} />
  <Bendera p={[-4.4, 0, -3.6]} t={t} angin={angin} />
  <Bendera p={[4.8, 0, -4.2]} t={t} c="#2f7f78" angin={angin} />
  <Pagar a={[-6.5, 0, -4.6]} b={[-2.2, 0, -5.4]} />
  <Pagar a={[2.6, 0, -5.4]} b={[7.0, 0, -4.6]} />
  <Papan p={[3.15, 0, -2.7]} st={papan} />
  <Cloud p={[-22, 17, -58]} s={2.2} />
  <Cloud p={[18, 20, -64]} s={2.6} />
  <Cloud p={[-3, 26, -78]} s={3.0} />
  <Cloud p={[34, 14, -40]} s={1.7} />
</group>;
const CROWD_WHO = ['woman', 'youngman', 'teacher', 'shopper', 'kid', 'youngwoman', 'oldman', 'shopper2', 'grandma', 'baker'] as const;
function kerumunan(t: number, act: 'idle' | 'cheer' | 'wave' = 'idle'): PersonP[] {
  const out: PersonP[] = [];
  for (let i = 0; i < 14; i++) {
    const side = i < 7 ? -1 : 1, j = i % 7;
    out.push({who: CROWD_WHO[i % CROWD_WHO.length],
      p: [side * (2.7 + j * 0.68 + rnd(i) * 0.2), act === 'cheer' ? Math.abs(Math.sin(t * 6 + i * 1.7)) * 0.05 : 0, -5.9 - (j % 2) * 0.55 - rnd(i * 3) * 0.3],
      act: i % 3 === 0 ? act : 'idle', expr: act === 'idle' ? 'neutral' : 'happy', view: 'front', seed: i * 3.7 + 2});
  }
  return out;
}
const Debu: React.FC<{p: V3; k: number}> = ({p, k}) => (k < 0 || k > 1) ? null : <group>
  {Array.from({length: 16}).map((_, i) => {
    const a = rnd(i * 7) * Math.PI * 2, r = 0.7 + k * (0.8 + rnd(i) * 0.9);
    return <mesh key={i} position={[p[0] + Math.cos(a) * r, 0.10 + k * 0.22 * rnd(i * 3), p[2] + Math.sin(a) * r * 0.7]}
      scale={[1, 0.55, 1]} renderOrder={6}>
      <sphereGeometry args={[0.10 + k * 0.14, 10, 8]} />
      <meshBasicMaterial color="#e0c69c" transparent opacity={0.5 * (1 - k)} depthWrite={false} /></mesh>;
  })}
</group>;

// ---------- 20 shot (shot list nomor 4, timing suara nyata) ----------
type Shot = {cam: V3; look: V3; fov?: number; people: PersonP[]; node?: React.ReactNode; papan?: number; angin?: number};
const DIR: V3 = [-0.52, 0, -0.86]; // sumbu kain rebah: mulut depan-kanan, mahkota jauh-kiri
const MULUT_REBAH: V3 = [1.15, 0.72, 1.35];
const mouthOf = (b: V3): V3 => [b[0], b[1] + 2.90, b[2]];
function balon(b: V3, t: number, o: {inflate?: number; upright?: number; flame?: number; valve?: number;
  sway?: number; mouth?: V3; taliKatup?: V3; tilt?: number} = {}) {
  const mouth = o.mouth ?? mouthOf(b);
  return <group>
    <Kain mouth={mouth} inflate={o.inflate ?? 1} upright={o.upright ?? 1} dir={DIR}
      sway={o.sway ?? Math.sin(t * 0.7) * 0.06} valve={o.valve ?? 0} t={t} />
    {(o.upright ?? 1) > 0.45 && <TaliBeban b={b} mouth={mouth} />}
    {o.taliKatup && <TaliKatup mouth={mouth} hand={o.taliKatup} sway={o.sway ?? Math.sin(t * 0.7) * 0.06} />}
    <Keranjang b={b} flame={o.flame ?? 0} t={t} mouth={mouth} tilt={o.tilt ?? 0} />
  </group>;
}
const rakaB = (b: V3, x: Partial<PersonP> = {}): PersonP =>
  ({who: 'rakaBalon', p: [b[0] + 0.46, b[1] + 0.28, b[2] + 0.10], view: 'front', seed: 3, ...x});
const pilotB = (b: V3, x: Partial<PersonP> = {}): PersonP =>
  ({who: 'pilot', p: [b[0] - 0.46, b[1] + 0.28, b[2] + 0.08], view: 'front', seed: 7, ...x});
const tepiK = (b: V3, x: number): V3 => [b[0] + x, b[1] + 0.99, b[2] + 0.72]; // tangan di bibir keranjang
// tali penahan kru ke keranjang
const TaliTahan: React.FC<{b: V3; hands: V3[]}> = ({b, hands}) => <group>
  {hands.map((h, i) => <Rod key={i} a={h} b={[b[0] + Math.sign(h[0] - b[0]) * 0.62, b[1] + 1.0, b[2] + 0.3]} r={0.018} c="#4a3a28" />)}
</group>;

function shotAt(t: number): Shot {
  let n = SHOTS.findIndex(([a, b]) => t >= a && t < b);
  if (n < 0) n = t < SHOTS[0][0] ? 0 : 19;
  const [a, b] = SHOTS[n], k = cl((t - a) / (b - a)), e = eio(k);
  const S = n + 1;
  if (S === 1) { // hook: balon penuh +-80% frame, Raka kecil menunjuk keranjang tanpa setir
    const B: V3 = [-0.3, 0, -0.4];
    return {cam: l3([2.9, 2.8, 14.6], [2.3, 2.6, 12.6], e), look: [-0.2, 3.55, -0.4], papan: 0,
      people: [{who: 'rakaBalon', p: [1.25, 0, 1.15], act: 'point', expr: 'surprised', view: 'front', seed: 3,
          gripPts: {l: [0.78, 1.02, 0.95]}},
        {who: 'pilot', p: [-1.75, 0, 0.7], act: 'idle', expr: 'proud', view: 'front', seed: 7},
        ...kerumunan(t)],
      node: balon(B, t)};
  }
  if (S === 2) { // close-up kepala >=60% lebar frame
    const B: V3 = [-0.9, 0, -1.6];
    return {cam: l3([1.02, 1.30, 3.15], [0.95, 1.24, 2.82], e), look: [0.95, 1.12, 1.3],
      people: [{who: 'rakaBalon', p: [0.95, 0, 1.3], act: k < 0.52 ? 'think' : 'point', pointUp: k >= 0.52,
        expr: k < 0.52 ? 'surprised' : 'proud', view: 'front', seed: 3, lf: Math.max(0, (k - 0.52) * 70)}],
      node: balon(B, t)};
  }
  if (S === 3) { // kain lemas wide, crane turun
    const walk = l3([-0.6, 0, 0.6], [-2.9, 0, -3.4], sm(k));
    return {cam: l3([4.4, 6.6, 12.5], [3.4, 3.9, 10.2], e), look: [-0.7, 0.5, -1.2],
      people: [{who: 'rakaBalon', p: walk, act: 'walk', expr: 'neutral', view: 'side', dir: -1, pace: 1.2, seed: 3},
        {who: 'kru', p: [1.9, 0, 0.4], act: 'pull', expr: 'neutral', view: 'front', seed: 5, gripPts: {l: [1.45, 0.62, 0.8], r: [1.7, 0.55, 0.9]}},
        {who: 'kru2', p: [-1.5, 0, -0.6], act: 'pull', expr: 'neutral', view: 'front', seed: 9, gripPts: {l: [-1.75, 0.45, -1.0], r: [-1.3, 0.5, -1.1]}},
        {who: 'pilot', p: [2.9, 0, -1.2], act: 'point', expr: 'proud', view: 'front', seed: 7},
        ...kerumunan(t)],
      node: <group>
        <Kain mouth={MULUT_REBAH} inflate={0.03} upright={0} dir={DIR} t={t} />
        <Keranjang b={[2.9, 0, -0.3]} t={t} />
        <Kipas p={[1.95, 0, 2.5]} ry={2.62} spin={0} t={t} />
      </group>};
  }
  if (S === 4) { // kipas menyala, kru besar, Raka jauh di mahkota
    const inf = lerp(0.05, 0.48, sm(k));
    return {cam: l3([5.6, 2.2, 9.2], [4.8, 2.0, 8.2], e), look: [0.7, 0.85, 0.9],
      people: [{who: 'kru', p: [3.05, 0, 2.9], act: 'idle', expr: 'angry', view: 'front', seed: 5,
          gripPts: {l: [2.35, 0.98, 2.35], r: [2.55, 0.92, 2.7]}},
        {who: 'kru2', p: [0.2, 0, 2.5], act: 'pull', expr: 'neutral', view: 'front', seed: 9,
          gripPts: {l: [0.55, 0.95, 1.9], r: [0.8, 1.05, 1.75]}},
        {who: 'rakaBalon', p: [-3.35, 0, -4.6], act: 'pull', expr: 'neutral', view: 'front', seed: 3}],
      node: <group>
        <Kain mouth={MULUT_REBAH} inflate={inf} upright={0} dir={DIR} t={t} />
        <Keranjang b={[3.3, 0, -0.5]} t={t} />
        <Kipas p={[1.85, 0, 2.45]} ry={2.62} spin={1} t={t} />
      </group>};
  }
  if (S === 5) { // tracking menyusuri kain menggembung ke Raka penahan tali mahkota
    const inf = lerp(0.48, 0.84, sm(k));
    const crown = kainAxis(1, {mouth: MULUT_REBAH, inflate: inf, upright: 0, dir: DIR});
    const raka: V3 = [crown[0] + DIR[0] * 0.85 - 0.85, 0, crown[2] + DIR[2] * 0.85 + 0.55];
    const hand: V3 = [raka[0] + 0.34, 0.92 + sm(k) * 0.10, raka[2] - 0.1];
    return {cam: keys3([4.2, 1.9, 7.4], [0.8, 2.3, 5.6], [raka[0] - 1.9, 1.7, raka[2] + 5.6], e),
      look: keys3([0.6, 0.9, 1.0], [-0.8, 1.0, -1.2], [raka[0] + 0.45, 0.95, raka[2] - 0.2], e),
      people: [{who: 'rakaBalon', p: raka, act: 'pull', expr: k < 0.7 ? 'angry' : 'surprised', view: 'front', seed: 3,
          gripPts: {l: hand, r: [hand[0] - 0.10, hand[1] - 0.13, hand[2] + 0.05]}},
        {who: 'kru', p: [2.75, 0, 2.15], act: 'idle', expr: 'neutral', view: 'front', seed: 5}],
      node: <group>
        <Kain mouth={MULUT_REBAH} inflate={inf} upright={0} dir={DIR} t={t} />
        <Rod a={crown} b={hand} r={0.020} c="#4a3a28" />
        <Kipas p={[1.85, 0, 2.45]} ry={2.62} spin={1} t={t} />
        <Keranjang b={[3.3, 0, -0.5]} t={t} />
      </group>};
  }
  if (S === 6) { // pembakar pilot: orang menjauh dari mulut, kipas mati di samping
    const B: V3 = [0, 0, 0];
    const up = lerp(0.60, 0.78, sm(k));
    // mulut dipegang DI ATAS pembakar sejak awal shot (lama: mulut 1,55 menelan pilot di rok kain)
    const mouth = l3([-0.10, 2.78, -0.06], mouthOf(B), sm(k));
    const flame = sm(cl((k - 0.22) / 0.12));
    return {cam: l3([4.8, 2.7, 9.6], [1.2, 2.05, 6.0], e), look: l3([-0.35, 2.25, -0.4], [0, 1.95, 0], e),
      people: [pilotB(B, {act: 'idle', expr: 'proud', gripPts: {r: valveGrip(B, -1)}, gaze: mouth}),
        {who: 'rakaBalon', p: [2.35, 0, 1.15], act: 'idle', expr: k < 0.3 ? 'neutral' : 'surprised', view: 'front', seed: 3, gaze: mouth},
        {who: 'kru', p: [-2.9, 0, 1.4], act: 'pull', expr: 'neutral', view: 'front', seed: 5, gripPts: {l: [-2.55, 0.9, 1.1], r: [-2.4, 0.82, 1.2]}}],
      node: <group>
        {balon(B, t, {inflate: 0.87, upright: up, flame, mouth})}
        <Kipas p={[3.6, 0, -1.6]} ry={0.7} spin={0} t={t} />
        <TaliTahan b={B} hands={[[-2.5, 0.88, 1.15]]} />
      </group>};
  }
  if (S === 7) { // bukan roket: api di mulut, kain terangkat dari mahkota
    const B: V3 = [0, 0, 0];
    const up = lerp(0.78, 0.94, sm(k));
    return {cam: l3([4.2, 2.2, 9.6], [4.2, 3.6, 12.0], e), look: l3([-0.4, 2.4, -0.4], [-0.1, 3.4, -0.2], e),
      people: [pilotB(B, {act: 'idle', expr: 'proud', gripPts: {r: valveGrip(B, -1)}, gaze: mouthOf(B)}),
        {who: 'rakaBalon', p: [2.15, 0, 1.25], act: 'idle', expr: 'surprised', view: 'front', seed: 3, gaze: [0, 5, 0]},
        {who: 'kru', p: [-2.9, 0, 1.4], act: 'pull', expr: 'angry', view: 'front', seed: 5, gripPts: {l: [-2.55, 0.9, 1.1], r: [-2.4, 0.82, 1.2]}},
        {who: 'kru2', p: [2.2, 0, -1.9], act: 'pull', expr: 'neutral', view: 'front', seed: 9, gripPts: {l: [1.9, 0.9, -1.5], r: [2.0, 0.82, -1.4]}}],
      node: <group>
        {balon(B, t, {inflate: lerp(0.87, 1, sm(k)), upright: up, flame: k < 0.86 ? 1 : 1 - sm((k - 0.86) / 0.14),
          sway: Math.sin(k * Math.PI) * -0.35})}
        <Kipas p={[3.6, 0, -1.6]} ry={0.7} spin={0} t={t} />
        <TaliTahan b={B} hands={[[-2.5, 0.88, 1.15], [1.95, 0.88, -1.45]]} />
      </group>};
  }
  if (S === 8) { // berdiri penuh, pull-back ungkap skala + kerumunan + bayangan raksasa
    const B: V3 = [0, 0, 0];
    const up = lerp(0.94, 1, sm(cl(k / 0.35)));
    return {cam: l3([3.2, 2.8, 10.2], [4.2, 4.0, 17.2], e), look: [0, 3.5, -0.3],
      people: [pilotB(B, {act: 'idle', expr: 'proud', gripPts: {l: tepiK(B, -0.62)}}),
        {who: 'rakaBalon', p: [2.5, 0, 1.8], act: 'cheer', expr: 'grin', view: 'front', seed: 3, gaze: [0, 6, 0]},
        {who: 'kru', p: [-2.9, 0, 1.4], act: 'pull', expr: 'angry', view: 'front', seed: 5, gripPts: {l: [-2.55, 0.9, 1.1], r: [-2.4, 0.82, 1.2]}},
        {who: 'kru2', p: [2.2, 0, -1.9], act: 'pull', expr: 'neutral', view: 'front', seed: 9, gripPts: {l: [1.9, 0.9, -1.5], r: [2.0, 0.82, -1.4]}},
        ...kerumunan(t, 'cheer')],
      node: <group>{balon(B, t, {upright: up, sway: Math.sin(t * 0.9) * 0.10 * (1 - k * 0.5)})}
        <TaliTahan b={B} hands={[[-2.5, 0.88, 1.15], [1.95, 0.88, -1.45]]} /></group>};
  }
  if (S === 9 || S === 10) { // papan angka dalam dunia
    const B: V3 = [-0.6, 0, -0.6];
    const st = S === 9 ? (k < 0.30 ? 0 : 1) : (k < 0.35 ? 2 : 3);
    const tunjuk: V3 = S === 9 ? [2.62, 1.28, -2.28] : [3.55, 1.18, -2.42];
    return {cam: S === 9 ? l3([4.6, 2.4, 6.4], [2.75, 1.72, 4.4], e) : l3([2.75, 1.72, 4.4], [3.05, 1.68, 4.1], e),
      look: [2.82, 1.36, -2.5], papan: st,
      people: [{who: 'rakaBalon', p: [2.02, 0, -1.30], act: 'point', expr: S === 9 ? 'surprised' : 'proud',
          view: 'front', seed: 3, gripPts: {r: [2.32, 1.16, -1.85]}, gaze: tunjuk},
        pilotB(B, {act: 'idle', expr: 'proud'})],
      node: balon(B, t)};
  }
  if (S === 11) { // pull-back papan -> kain raksasa -> Raka naik keranjang, tali menegang
    const B: V3 = [0, sm(cl((k - 0.78) / 0.22)) * 0.14, 0];
    const naik = sm(cl((k - 0.45) / 0.35));
    const rakaP = k < 0.45 ? l3([1.95, 0, -1.55], [1.15, 0, 0.75], sm(cl(k / 0.45)))
      : l3([1.15, 0, 0.75], [0.36, 0.12, 0.05], naik);
    rakaP[1] += Math.sin(naik * Math.PI) * 0.55;
    return {cam: keys3([3.9, 1.6, 2.4], [4.4, 3.6, 13.6], [3.2, 2.0, 7.4], e),
      look: keys3([3.18, 1.38, -2.6], [0.2, 3.3, -0.3], [0.1, 1.25, 0], e), papan: 3,
      people: [{who: 'rakaBalon', p: rakaP, act: k < 0.45 ? 'walk' : 'idle', expr: k < 0.8 ? 'surprised' : 'grin',
          view: k < 0.45 ? 'side' : 'front', dir: -1, pace: 1.15, seed: 3,
          gripPts: k >= 0.45 ? {l: tepiK(B, 0.30), r: tepiK(B, 0.66)} : undefined},
        pilotB(B, {act: 'idle', expr: 'proud', gripPts: {r: [0.05, B[1] + 1.05, 0.55]}}),
        {who: 'kru', p: [-2.9, 0, 1.4], act: 'pull', expr: 'angry', view: 'front', seed: 5, gripPts: {l: [-2.55, 0.9, 1.1], r: [-2.4, 0.82, 1.2]}},
        {who: 'kru2', p: [2.4, 0, -1.7], act: 'pull', expr: 'angry', view: 'front', seed: 9, gripPts: {l: [2.1, 0.9, -1.3], r: [2.2, 0.82, -1.2]}},
        ...kerumunan(t)],
      node: <group>{balon(B, t, {flame: k > 0.62 && k < 0.80 ? sm(cl((k - 0.62) / 0.08)) * (1 - sm(cl((k - 0.74) / 0.06))) : 0})}
        <TaliTahan b={B} hands={[[-2.5, 0.88, 1.15], [2.15, 0.88, -1.25]]} /></group>};
  }
  if (S === 12) { // ECU tangan Raka pada katup, api sebentar
    const B: V3 = [0, 0.14, 0];
    const flame = sm(cl((k - 0.34) / 0.10)) * (1 - sm(cl((k - 0.78) / 0.10)));
    return {cam: l3([0.95, 1.95, 5.0], [0.65, 1.88, 4.35], e), look: [0.02, 1.80, 0.1], fov: 46, papan: 3,
      people: [rakaB(B, {act: 'idle', expr: k < 0.34 ? 'worried' : 'surprised', gripPts: {l: valveGrip(B, 1)}, gaze: valveAt(B)}),
        pilotB(B, {act: k < 0.34 ? 'point' : 'idle', expr: 'proud', gripPts: {l: tepiK(B, -0.62)}, gaze: valveAt(B)})],
      node: balon(B, t, {flame})};
  }
  if (S === 13) { // lepas tanah: CU kepala -> pull-back menunduk, kerumunan menyusut
    const lift = sm(cl((k - 0.10) / 0.90)) * 3.6;
    const B: V3 = [0, 0.14 + lift, 0];
    return {cam: l3([0.75, 1.85, 3.1], [5.6, 8.6, 11.5], eio(cl((k - 0.08) / 0.92))),
      look: l3([0.30, 1.62, 0.1], [0, 2.6, -0.8], e), papan: 3,
      people: [rakaB(B, {act: 'idle', expr: k < 0.35 ? 'shock' : 'grin', gripPts: {l: tepiK(B, 0.18), r: tepiK(B, 0.66)}}),
        pilotB(B, {act: 'idle', expr: 'proud', gripPts: {l: tepiK(B, -0.62), r: valveAt(B)}}),
        {who: 'kru', p: [-2.9, 0, 1.4], act: 'wave', expr: 'happy', view: 'front', seed: 5},
        {who: 'kru2', p: [2.4, 0, -1.7], act: 'wave', expr: 'happy', view: 'front', seed: 9},
        ...kerumunan(t, 'cheer')],
      node: <group>{balon(B, t, {flame: k < 0.30 ? 1 - sm(cl((k - 0.16) / 0.14)) : 0})}
        <Debu p={[0, 0, 0]} k={cl((k - 0.10) / 0.45)} /></group>};
  }
  if (S === 14) { // mendingin, orbit kecil sejajar keranjang, api padam
    const B: V3 = [0.4, lerp(5.2, 4.8, sm(k)), -0.5];
    const ang = lerp(0.42, -0.38, e);
    return {cam: [B[0] + Math.sin(ang) * 5.4, B[1] + 1.35, B[2] + Math.cos(ang) * 5.4],
      look: [B[0], B[1] + 1.05, B[2]], papan: 3,
      people: [rakaB(B, {act: 'idle', expr: 'happy', gripPts: {l: tepiK(B, 0.18), r: tepiK(B, 0.66)}}),
        pilotB(B, {act: 'point', expr: 'proud', gripPts: {l: tepiK(B, -0.62)}})],
      node: balon(B, t)};
  }
  if (S === 15) { // ECU tali katup ditarik perlahan, tilt mengikuti tali
    const B: V3 = [0.4, lerp(4.8, 4.55, sm(k)), -0.5];
    const pull = sm(cl((k - 0.25) / 0.55));
    const hand: V3 = [B[0] + 0.31, B[1] + 1.27 - pull * 0.19, B[2] + 0.74];
    return {cam: keys3([B[0] + 1.0, B[1] + 1.95, B[2] + 5.1], [B[0] + 0.7, B[1] + 1.88, B[2] + 4.45],
        [B[0] + 2.4, B[1] + 4.6, B[2] + 9.2], e),
      look: keys3([B[0] + 0.05, B[1] + 1.72, B[2] + 0.1], [B[0] + 0.05, B[1] + 1.68, B[2] + 0.1], [B[0] + 0.2, B[1] + 5.2, B[2]], e), fov: 46, papan: 3,
      people: [rakaB(B, {act: 'idle', expr: 'worried', gripPts: {l: hand, r: tepiK(B, 0.66)}, gaze: hand}),
        pilotB(B, {act: 'idle', expr: 'proud', gripPts: {l: tepiK(B, -0.62)}, gaze: hand})],
      node: balon(B, t, {taliKatup: hand, valve: pull * 0.55})};
  }
  if (S === 16) { // katup puncak membuka sedikit, riak panas, menutup lagi
    const B: V3 = [0.4, lerp(4.55, 4.05, sm(k)), -0.5];
    const valve = sm(cl(k / 0.30)) * (1 - sm(cl((k - 0.72) / 0.28)));
    const top: V3 = [B[0], B[1] + 2.90 + H_KAIN, B[2]];
    const hand: V3 = [B[0] + 0.31, B[1] + 1.08, B[2] + 0.74];
    return {cam: l3([B[0] + 2.6, top[1] + 1.5, B[2] + 5.0], [B[0] + 2.1, top[1] + 1.25, B[2] + 4.2], e),
      look: [top[0], top[1] - 0.05, top[2]], papan: 3,
      people: [rakaB(B, {act: 'idle', expr: 'worried', gripPts: {l: hand}}), pilotB(B, {act: 'idle', expr: 'proud'})],
      node: <group>{balon(B, t, {valve, taliKatup: hand})}<Riak p={[top[0] + 0.15, top[1] + 0.15, top[2]]} k={valve} t={t} /></group>};
  }
  if (S === 17) { // dibawa angin: tracking sejajar, bayangan berjalan di petak
    const B: V3 = [lerp(-2.4, 1.6, sm(k)), 4.4, -1.5];
    return {cam: [B[0] + 5.0, 8.2, 14.5], look: [B[0], 6.2, -1.2], papan: 3, angin: 1,
      people: [rakaB(B, {act: 'idle', expr: 'happy', gripPts: {l: tepiK(B, 0.18), r: tepiK(B, 0.66)}, gaze: [B[0] + 6, B[1] + 1, B[2]]}),
        pilotB(B, {act: 'idle', expr: 'proud', gripPts: {l: tepiK(B, -0.62)}}), ...kerumunan(t)],
      node: balon(B, t, {sway: 0.14})};
  }
  if (S === 18) { // pilot memilih ketinggian: api sebentar, naik, arah tanah berubah sedikit
    const naik = sm(cl((k - 0.38) / 0.62));
    const B: V3 = [lerp(1.2, 2.6, sm(k)), lerp(4.4, 6.6, naik), lerp(-1.5, -3.2, naik)];
    const flame = sm(cl((k - 0.12) / 0.10)) * (1 - sm(cl((k - 0.42) / 0.10)));
    return {cam: keys3([B[0] + 2.4, B[1] + 1.6, B[2] + 5.6], [B[0] + 2.0, B[1] + 1.5, B[2] + 4.8],
        [B[0] + 5.6, B[1] + 2.6, B[2] + 15.0], e),
      look: keys3([B[0], B[1] + 1.1, B[2]], [B[0], B[1] + 1.2, B[2]], [B[0], B[1] + 2.4, B[2]], e), papan: 3,
      people: [rakaB(B, {act: k < 0.5 ? 'idle' : 'point', expr: 'surprised', gripPts: {r: tepiK(B, 0.66)}}),
        pilotB(B, {act: 'idle', expr: 'proud', gripPts: {r: valveGrip(B, -1)}, gaze: mouthOf(B)})],
      node: balon(B, t, {flame, sway: lerp(0.14, -0.10, naik)})};
  }
  if (S === 19) { // kemudinya panas, ketinggian, angin: orbit turun
    const B: V3 = [lerp(2.2, 0.6, sm(k)), lerp(5.6, 3.2, sm(k)), -1.2];
    const ang = lerp(-0.55, 0.45, e);
    return {cam: [B[0] + Math.sin(ang) * 11.5, B[1] + 3.4, B[2] + Math.cos(ang) * 11.5],
      look: [B[0], B[1] + 3.1, B[2]], papan: 3,
      people: [rakaB(B, {act: 'idle', expr: 'happy', gripPts: {l: tepiK(B, 0.18), r: tepiK(B, 0.66)}}),
        pilotB(B, {act: 'idle', expr: 'proud', gripPts: {l: tepiK(B, -0.62)}}), ...kerumunan(t)],
      node: balon(B, t)};
  }
  // 20 mendarat + gag mencari setir
  const turun = sm(cl(k / 0.42));
  const B: V3 = [lerp(0.6, 0, turun), lerp(2.6, 0, turun), lerp(-0.8, 0, turun)];
  const keluar = sm(cl((k - 0.48) / 0.18));
  const rakaP = l3([B[0] + 0.36, B[1] + 0.12, B[2] + 0.05], [1.35, 0, 1.05], keluar);
  rakaP[1] += Math.sin(keluar * Math.PI) * 0.5;
  const gag = k > 0.80;
  return {cam: keys3([4.6, 5.4, 11.0], [3.2, 2.2, 7.4], [2.6, 1.75, 6.6], e),
    look: keys3([0.2, 3.4, -0.4], [0.2, 1.4, 0], [0.55, 1.15, 0.3], e), papan: 3,
    people: [{who: 'rakaBalon', p: rakaP, act: gag ? 'shrug' : keluar > 0.9 ? 'lookSide' : 'idle',
        expr: gag ? 'grin' : 'surprised', view: 'front', seed: 3,
        gripPts: keluar < 0.9 ? {l: tepiK(B, 0.30), r: tepiK(B, 0.66)} : undefined,
        gaze: gag ? 'cam' : [0, 1.0, 0.4]},
      pilotB(B, {act: 'idle', expr: 'proud', gripPts: {l: tepiK(B, -0.62)}}),
      {who: 'kru', p: [-2.2, 0, 1.2], act: 'pull', expr: 'neutral', view: 'front', seed: 5, gripPts: {l: [-1.9, 0.9, 0.9], r: [-1.8, 0.82, 1.0]}},
      {who: 'kru2', p: [2.3, 0, -1.5], act: 'pull', expr: 'neutral', view: 'front', seed: 9, gripPts: {l: [2.0, 0.9, -1.1], r: [2.1, 0.82, -1.0]}},
      ...kerumunan(t, 'cheer')],
    node: <group>{balon(B, t, {inflate: lerp(1, 0.93, sm(cl((k - 0.55) / 0.45))), sway: Math.sin(t * 0.8) * 0.12})}
      {turun > 0.9 && <TaliTahan b={B} hands={[[-1.85, 0.88, 0.95], [2.05, 0.88, -1.05]]} />}
      <Debu p={[0, 0, 0]} k={cl((k - 0.40) / 0.35)} /></group>};
}

const CamRig: React.FC<{s: Shot}> = ({s}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...s.cam); c.fov = s.fov ?? 42; c.lookAt(...s.look); c.updateProjectionMatrix();
  return null;
};
const Scene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const s = shotAt(t);
  const cam = new THREE.Vector3(...s.cam);
  return <>
    <Sky />
    <fog attach="fog" args={['#9db0cc', 30, 95]} />
    <CamRig s={s} />
    {/* satu matahari pagi: bayangan diagonal ke kamera, ambient langit biru (rasio uji 0,44) */}
    <hemisphereLight args={['#7fa8e0', '#cbb28a', 0.80]} />
    <directionalLight position={[9, 12, -10]} intensity={3.4} color="#fff0d2" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16}
      shadow-camera-bottom={-16} shadow-camera-near={1} shadow-camera-far={55} shadow-bias={-0.0003} shadow-normalBias={0.02} />
    <directionalLight position={[-7, 2.5, 11]} intensity={1.15} color="#dfe9f5" />
    <Lapangan t={t} papan={s.papan ?? 0} angin={s.angin ?? 1} />
    {s.node}
    {s.people.map((p, i) => <Character key={i} c={p} f={f} cam={cam} />)}
  </>;
};

// dissolve/morph 0,4 dtk hanya di batas yang ditandai nomor 4; sisanya hard cut
const DISSOLVE = [3, 8, 14, 17, 19].map((s) => SHOTS[s - 1][0]);
export const Video: React.FC = () => {
  const f = useCurrentFrame(), {width, height} = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { document.fonts.load('400 80px "Archivo Black"').then(() => document.fonts.ready).then(() => { setReady(true); continueRender(h); }); }, [h]);
  if (!ready) return null;
  const t = f / 30;
  const bound = DISSOLVE.find((bb) => t >= bb && t < bb + 0.4);
  const cap = CAPS.find(([, a, bb]) => t >= a && t <= bb + 0.10);
  const k = width / 1080;
  const canvas = (tt: number, ff: number) => (
    <ThreeCanvas width={width} height={height} shadows="soft"
      gl={{antialias: true, toneMapping: THREE.NoToneMapping}} camera={{fov: 42, near: 0.05, far: 400}}>
      <Scene t={tt} f={ff} />
    </ThreeCanvas>);
  return <AbsoluteFill style={{backgroundColor: '#4873c2'}}>
    <Audio src={staticFile('audio.wav')} />
    {bound !== undefined && <div style={{position: 'absolute', inset: 0}}>{canvas(bound - 0.02, Math.round((bound - 0.02) * 30))}</div>}
    <div style={{position: 'absolute', inset: 0, opacity: bound !== undefined ? cl((t - bound) / 0.4) : 1}}>{canvas(t, f)}</div>
    {/* grade pagi: pusat lebih terang, sudut turun */}
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: 'radial-gradient(ellipse 78% 66% at 50% 42%, rgba(255,240,210,0.07) 0%, rgba(0,0,0,0) 55%, rgba(24,22,58,0.26) 100%)'}} />
    {cap && <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.708, transform: 'translateY(-50%)', textAlign: 'center',
      fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: Math.min(70, 1020 / (cap[0].length * 0.66)) * k, whiteSpace: 'nowrap', lineHeight: 1.1, color: '#fff', letterSpacing: 0.5 * k,
      WebkitTextStroke: `${11 * k}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${4 * k}px 0 rgba(0,0,0,.5)`, padding: `0 ${46 * k}px`}}>
      {cap[0].toLowerCase()}</div>}
  </AbsoluteFill>;
};
