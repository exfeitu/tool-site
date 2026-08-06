// 生成全站 favicon：favicon.svg / favicon.ico / apple-touch-icon.png
// 零依赖：手写 SVG path 解析 + 贝塞尔细分栅格化 + Node 内置 zlib 编码 PNG/ICO
// 设计：靛蓝→紫渐变圆角方块 + 白色扳手（Material Design "build" 图标，与导航 🛠️ 品牌一致）
// 用法：node scripts/generate-favicon.cjs
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// ---- 品牌色（与站点 Tailwind 令牌一致）----
const C_INDIGO = [79, 70, 229];   // indigo-600 #4f46e5
const C_VIOLET = [124, 58, 237];  // violet-600 #7c3aed
const C_WHITE  = [255, 255, 255];

// Material Design "build"（扳手）24px 规范路径
const WRENCH_PATH =
  'M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7' +
  'C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z';

// ---- SVG path 解析（支持 M/m/L/l/C/c/Z/z）----
function parsePath(d) {
  const toks = d.match(/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?|[a-zA-Z]/g) || [];
  const contours = [];
  let current = null;
  let cmd = null;
  let cx = 0, cy = 0, sx = 0, sy = 0;
  const args = [];

  for (const t of toks) {
    if (/[a-zA-Z]/.test(t)) { cmd = t; continue; }
    args.push(parseFloat(t));

    // 尽力消费参数（支持命令隐式重复）
    while (true) {
      const c = cmd ? cmd.toUpperCase() : '';
      let need = 0;
      if (c === 'M' || c === 'L') need = 2;
      else if (c === 'C') need = 6;
      else if (c === 'Z') need = 0;
      if (need === 0) {
        if (c === 'Z' && current && current.length) {
          // 闭合：回到起点画一条线
          current.push(['L', sx, sy]);
        }
        break;
      }
      if (args.length < need) break;
      const a = args.splice(0, need);
      if (need === 2) {
        const abs = cmd === cmd.toUpperCase();
        const x = abs ? a[0] : cx + a[0];
        const y = abs ? a[1] : cy + a[1];
        if (c === 'M') {
          if (current) contours.push(current);
          current = [['M', x, y]];
          sx = x; sy = y;
          if (abs) cmd = 'L'; else cmd = 'l'; // M 后隐式线段
        } else {
          current.push(['L', x, y]);
        }
        cx = x; cy = y;
      } else { // need === 6：三次贝塞尔
        const abs = cmd === cmd.toUpperCase();
        current.push(['C',
          abs ? a[0] : cx + a[0], abs ? a[1] : cy + a[1],
          abs ? a[2] : cx + a[2], abs ? a[3] : cy + a[3],
          abs ? a[4] : cx + a[4], abs ? a[5] : cy + a[5]]);
        cx = abs ? a[4] : cx + a[4];
        cy = abs ? a[5] : cy + a[5];
      }
    }
  }
  if (current) contours.push(current);
  return contours;
}

// ---- 贝塞尔细分到折线 ----
function flattenContour(cont) {
  const pts = [];
  for (const seg of cont) {
    if (seg[0] === 'M') { pts.push([seg[1], seg[2]]); continue; }
    if (seg[0] === 'L') { pts.push([seg[1], seg[2]]); continue; }
    // 'C'
    const prev = pts.length ? pts[pts.length - 1] : [seg[1], seg[2]];
    sampleCubic(
      prev, [seg[1], seg[2]], [seg[3], seg[4]], [seg[5], seg[6]], pts, 0
    );
  }
  // 闭合：首尾点重合，无需补点（path 以 z 结尾会 L 回起点）
  return pts;
}

function sampleCubic(p0, p1, p2, p3, out, depth) {
  const chord = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) || 1;
  const d1 = Math.abs((p1[0] - p3[0]) * (p0[1] - p3[1]) - (p1[1] - p3[1]) * (p0[0] - p3[0])) / chord;
  const d2 = Math.abs((p2[0] - p3[0]) * (p0[1] - p3[1]) - (p2[1] - p3[1]) * (p0[0] - p3[0])) / chord;
  if (depth > 12 || (d1 < 0.05 && d2 < 0.05)) { out.push(p3); return; }
  const p01 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
  const p12 = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
  const p23 = [(p2[0] + p3[0]) / 2, (p2[1] + p3[1]) / 2];
  const p012 = [(p01[0] + p12[0]) / 2, (p01[1] + p12[1]) / 2];
  const p123 = [(p12[0] + p23[0]) / 2, (p12[1] + p23[1]) / 2];
  const p0123 = [(p012[0] + p123[0]) / 2, (p012[1] + p123[1]) / 2];
  sampleCubic(p0, p01, p012, p0123, out, depth + 1);
  sampleCubic(p0123, p123, p23, p3, out, depth + 1);
}

// 非零绕数：返回绕数（SVG fill-rule: nonzero），非 0 即在内部
function winding(pts, x, y) {
  let wn = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if (yi <= y) {
      if (yj > y && ((xj - xi) * (y - yi) - (yj - yi) * (x - xi)) > 0) wn++;
    } else {
      if (yj <= y && ((xj - xi) * (y - yi) - (yj - yi) * (x - xi)) < 0) wn--;
    }
  }
  return wn;
}

// 圆角矩形包含测试（相对整体 NxN 画布）
// 标准做法：把点 clamp 进内切矩形，若到 clamp 点距离 ≤ r 则在内部
function inRoundedRect(x, y, N, r) {
  const x1 = r, y1 = r, x2 = N - r, y2 = N - r;
  const cx = Math.max(x1, Math.min(x2, x));
  const cy = Math.max(y1, Math.min(y2, y));
  return Math.hypot(x - cx, y - cy) <= r;
}

// ---- PNG 编码（RGBA，zlib + CRC32）----
let crcTable = null;
function crc32(buf) {
  if (!crcTable) {
    crcTable = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(W, H, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8bit RGBA
  const stride = W * 4 + 1;
  const raw = Buffer.alloc(stride * H);
  for (let y = 0; y < H; y++) {
    raw[y * stride] = 0; // filter: None
    rgba.copy(raw, y * stride + 1, y * W * 4, (y + 1) * W * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

// ---- ICO 封装（PNG-in-ICO，Vista+ 支持）----
function encodeICO(images) {
  const count = images.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  const entries = Buffer.alloc(16 * count);
  let offset = 6 + 16 * count;
  for (let i = 0; i < count; i++) {
    const e = images[i];
    const o = 16 * i;
    entries[o] = e.size >= 256 ? 0 : e.size;
    entries[o + 1] = e.size >= 256 ? 0 : e.size;
    entries.writeUInt16LE(1, o + 4);   // planes
    entries.writeUInt16LE(32, o + 6);  // bpp
    entries.writeUInt32LE(e.png.length, o + 8);
    entries.writeUInt32LE(offset, o + 12);
    offset += e.png.length;
  }
  return Buffer.concat([header, entries, ...images.map(i => i.png)]);
}

// ---- 渲染主流程 ----
function buildIcon(size, polylines, bbox, opts) {
  const { margin = 0.14, radius = 0.22, SS = 4 } = opts || {};
  const bw = bbox.maxX - bbox.minX;
  const bh = bbox.maxY - bbox.minY;
  const m = size * margin;
  const scale = (size - 2 * m) / Math.max(bw, bh);
  const rgba = Buffer.alloc(size * size * 4);
  const rad = size * radius;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0, hit = 0;
      for (let s1 = 0; s1 < SS; s1++) {
        for (let s2 = 0; s2 < SS; s2++) {
          const sx = px + (s1 + 0.5) / SS;
          const sy = py + (s2 + 0.5) / SS;
          if (!inRoundedRect(sx, sy, size, rad)) continue; // 圆角外：透明
          // 屏幕坐标 → 路径坐标
          const pxPath = bbox.minX + (sx - m) / scale;
          const pyPath = bbox.minY + (sy - m) / scale;
          let inside = false;
          for (const poly of polylines) if (winding(poly, pxPath, pyPath) !== 0) { inside = true; break; }
          const t = (sx + sy) / (2 * size); // 对角线渐变
          let cr, cg, cb;
          if (inside) { cr = C_WHITE[0]; cg = C_WHITE[1]; cb = C_WHITE[2]; }
          else {
            cr = C_INDIGO[0] + (C_VIOLET[0] - C_INDIGO[0]) * t;
            cg = C_INDIGO[1] + (C_VIOLET[1] - C_INDIGO[1]) * t;
            cb = C_INDIGO[2] + (C_VIOLET[2] - C_INDIGO[2]) * t;
          }
          r += cr; g += cg; b += cb; a += 255; hit++;
        }
      }
      const i = (py * size + px) * 4;
      if (hit === 0) { rgba[i] = 0; rgba[i + 1] = 0; rgba[i + 2] = 0; rgba[i + 3] = 0; }
      else {
        rgba[i] = Math.round(r / hit);
        rgba[i + 1] = Math.round(g / hit);
        rgba[i + 2] = Math.round(b / hit);
        rgba[i + 3] = Math.round(a / hit);
      }
    }
  }
  return { rgba, scale, m, bw, bh };
}

function main() {
  const contours = parsePath(WRENCH_PATH);
  const polylines = contours.map(flattenContour);
  // bbox（含各轮廓所有点）
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const poly of polylines) for (const [x, y] of poly) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  const bbox = { minX, minY, maxX, maxY };

  const outDir = path.join(__dirname, '..', 'public');

  // 1) apple-touch-icon.png (180x180)
  const r180 = buildIcon(180, polylines, bbox, { margin: 0.16, radius: 0.20, SS: 3 });
  fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), encodePNG(180, 180, r180.rgba));

  // 2) favicon.ico (16 + 32)
  const imgs = [];
  for (const sz of [16, 32]) {
    const r = buildIcon(sz, polylines, bbox, { margin: 0.14, radius: 0.22, SS: 4 });
    imgs.push({ size: sz, png: encodePNG(sz, sz, r.rgba) });
  }
  fs.writeFileSync(path.join(outDir, 'favicon.ico'), encodeICO(imgs));

  // 3) favicon.svg（与 PNG 同几何，transform 居中缩放）
  const SVG_N = 32;
  const svgMargin = SVG_N * 0.14;
  const svgScale = (SVG_N - 2 * svgMargin) / Math.max(bbox.maxX - bbox.minX, bbox.maxY - bbox.minY);
  const tx = svgMargin - bbox.minX * svgScale;
  const ty = svgMargin - bbox.minY * svgScale;
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
  <defs>
    <linearGradient id="brand" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4f46e5"/>
      <stop offset="1" stop-color="#7c3aed"/>
    </linearGradient>
  </defs>
  <rect width="32" height="32" rx="${Math.round(SVG_N * 0.22)}" fill="url(#brand)"/>
  <g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${svgScale.toFixed(4)})">
    <path d="${WRENCH_PATH}" fill="#ffffff"/>
  </g>
</svg>
`;
  fs.writeFileSync(path.join(outDir, 'favicon.svg'), svg);

  // 输出 transform 信息供校验
  console.log('bbox:', JSON.stringify({ minX: +minX.toFixed(2), minY: +minY.toFixed(2), maxX: +maxX.toFixed(2), maxY: +maxY.toFixed(2) }));
  console.log('svgScale:', svgScale.toFixed(4), 'translate:', tx.toFixed(2), ty.toFixed(2));
  for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png']) {
    const p = path.join(outDir, f);
    console.log('wrote', f, fs.statSync(p).size, 'bytes');
  }
}

main();
