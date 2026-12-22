/**
 * 흰 바탕(라이트 모드) 색을 자동으로 만든다: src/index.css·web/web.css에 적힌 어두운 색을 밝은 색으로 바꿔
 * html[data-theme="light"] 규칙으로 web/light.css에 쓴다. npm run build 때마다 다시 만든다.
 * 새로 쓰는 스타일은 web.css의 색 변수(--bg, --card, --text …)를 쓰면 여기와 상관없이 두 색 모두 맞는다.
 */
import { readFile, writeFile } from 'node:fs/promises';

// 글자색
const TEXT = {
  '#f2f4f6': '#191f28', '#dfe3e8': '#333d4b', '#c9cdd2': '#b0b8c1', '#b8c0ca': '#4e5968', '#b0b8c1': '#6b7684',
  '#a0a9b4': '#6b7684', '#6b7684': '#8b95a1', '#8fb0f5': '#1b64da', '#5b86f0': '#1b64da',
};
// 배경·테두리색 (파란 버튼·검은 칩·전체화면은 그대로 둔다)
const BG = {
  '#111214': '#f4f5f7', '#1c1e24': '#ffffff', '#22252b': '#f4f5f7', '#26292f': '#f2f4f6', '#2e3138': '#e5e8eb',
  '#2a2d33': '#e5e8eb', '#3a3e46': '#d1d6db', '#141d30': '#eef4ff', '#172238': '#e8f0fe', '#13291f': '#e6f6ee',
  '#1f3566': '#c9dbff', '#dfe3e8': '#191f28',
};
const COLOR_PROP = /^(color|background(-color|-image)?|border(-(top|right|bottom|left))?(-color)?|box-shadow|outline(-color)?|fill|stroke|accent-color|caret-color)$/;
const norm = (h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h).toLowerCase();
const mapVal = (v, map) =>
  v.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, (h) => map[norm(h)] ?? h).replace(/rgba\(\s*17\s*,\s*18\s*,\s*20\s*,/g, 'rgba(255,255,255,');
const T = 'html[data-theme="light"]';
const sel = (s) =>
  s.split(',').map((x) => x.trim()).filter(Boolean)
    .map((x) => (x.startsWith('html') ? T + x.slice(4) : x.startsWith(':root') ? T + x.slice(5) : `${T} ${x}`)).join(', ');

function proc(css) {
  let out = '';
  let i = 0;
  while (i < css.length) {
    const o = css.indexOf('{', i);
    if (o < 0) break;
    const pre = css.slice(i, o).trim();
    if (pre.startsWith('@')) {
      let d = 1, j = o + 1;
      while (d && j < css.length) { if (css[j] === '{') d++; else if (css[j] === '}') d--; j++; }
      const inner = proc(css.slice(o + 1, j - 1));
      if (inner) out += `${pre} {\n${inner}}\n`;
      i = j;
      continue;
    }
    const c = css.indexOf('}', o);
    const decls = [];
    for (const d of css.slice(o + 1, c).split(';')) {
      const k = d.indexOf(':');
      if (k < 0) continue;
      const prop = d.slice(0, k).trim().toLowerCase();
      if (prop.startsWith('--')) continue;
      const val = d.slice(k + 1).trim();
      const nv = mapVal(val, ['color', 'fill', 'stroke', 'caret-color'].includes(prop) ? TEXT : BG);
      // 바뀌지 않는 색도 같이 적는다: 원래 CSS의 '나중 규칙이 이김' 순서를 흰 바탕에서도 그대로 지키려고
      if (nv !== val || COLOR_PROP.test(prop)) decls.push(`${prop}: ${nv}`);
    }
    if (decls.length) out += `${sel(pre)} { ${decls.join('; ')}; }\n`;
    i = c + 1;
  }
  return out;
}

let out = '/* 자동 생성 파일: scripts-light-css.mjs가 만든다. 직접 고치지 말 것 */\n';
for (const f of ['src/index.css', 'web/web.css']) {
  const css = (await readFile(new URL(`./${f}`, import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  out += `\n/* ${f} */\n` + proc(css);
}
await writeFile(new URL('./web/light.css', import.meta.url), out);
console.log('light.css', out.split('\n').length, 'lines');
