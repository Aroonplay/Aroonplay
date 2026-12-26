// Dibuja la actividad del perfil. Uso: node actividad.mjs datos.json carpeta-salida
import fs from 'node:fs'; import path from 'node:path';
const [, , entrada, salida] = process.argv, { total, days } = JSON.parse(fs.readFileSync(entrada, 'utf8'));
const f1 = (n) => (+n).toFixed(1), MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const maximo = Math.max(1, ...days.map((d) => d.count)), activos = days.filter((d) => d.count).length;
const azar = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9 | 0) >>> 0) / 4294967296; };
const semanas = []; days.forEach((d) => { const w = new Date(d.date + 'T12:00Z').getUTCDay(); if (!w || !semanas.length) semanas.push([]); semanas.at(-1).push({ ...d, w }); });
const mezcla = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const marco = (W, H, defs, css, cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${total} contribuciones en el último año, ${activos} días activos">
<defs><radialGradient id="h" cx=".62" cy=".55" r=".6"><stop offset="0" stop-color="#5eead4" stop-opacity=".13"/><stop offset="1" stop-color="#5eead4" stop-opacity="0"/></radialGradient>${defs}</defs>
<style>text{font-family:ui-monospace,'Cascadia Mono','SFMono-Regular',Menlo,Consolas,monospace}.t{animation:e .8s ease-out backwards}@keyframes e{from{opacity:0}}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect width="${W}" height="${H}" fill="#070b0d"/><rect width="${W}" height="${H}" fill="url(#h)"/>${cuerpo}</svg>`;
const titular = (x, y, k = 1, extra = '') => `<g class="t"><text x="${x}" y="${y}" font-size="${84 * k}" font-weight="700" fill="#d8fff7" letter-spacing="-3">${total}</text><text x="${x}" y="${y + 42 * k}" font-size="${25 * k}" fill="#e6f5f2">contribuciones en un año</text><text x="${x}" y="${y + 78 * k}" font-size="${20 * k}" fill="#7fb3aa">${activos} días activos${extra}</text></g>`;

function ciudad({ W, H, n, u, v, ox, oy, alto, tx, ty, k, extra }) {
  const P = (a, b, z = 0) => `${f1(ox + a * u[0] + b * v[0])} ${f1(oy + a * u[1] + b * v[1] - z)}`, S = semanas.slice(-n); let o = '', meses = '', previo = -1;
  S.forEach((sem, i) => {
    const m = +sem[0].date.slice(5, 7) - 1; if (m !== previo && i < n - 1) { if (i || sem[0].date.slice(8) < '15') meses += `<text transform="matrix(${f1(1)} ${(u[1] / u[0]).toFixed(3)} 0 1 ${P(i, 7.75)})" font-size="${19 * k}" fill="#7fb3aa">${MES[m]}</text>`; previo = m; }
    for (const d of sem) {
      const a = i + .1, b = d.w + .1, A = i + .9, B = d.w + .9;
      o += `<path d="M${P(a, b)}L${P(A, b)}L${P(A, B)}L${P(a, B)}z" fill="#0d1719" stroke="#17302e"/>`; if (!d.count) continue;
      const t = Math.sqrt(d.count / maximo), z = 12 + t * alto, r = azar(d.date), pisos = Math.max(1, Math.floor((z - 6) / 13)); let luz = '';
      const vent = (cara, cols) => { for (let p = 0; p < pisos; p++) for (let c = 0; c < cols; c++) { const q = r(); if (q < .38) continue; const z0 = 6 + p * 13, z1 = z0 + 6.5, c0 = (c + .25) / cols * .8, c1 = (c + .78) / cols * .8, R = cara ? [P(a + c0, B, z0), P(a + c1, B, z0), P(a + c1, B, z1), P(a + c0, B, z1)] : [P(A, B - c0, z0), P(A, B - c1, z0), P(A, B - c1, z1), P(A, B - c0, z1)]; luz += `<path${q > .93 ? ` class="p" style="animation-delay:${f1(3 + r() * 6)}s"` : ''} d="M${R.join('L')}z" fill="${q > .84 ? '#ffd9a0' : cara ? '#b9fff0' : '#5fcfbd'}"/>`; } };
      vent(1, 3); vent(0, 2);
      o += `<g class="ed" style="animation-delay:${f1(.2 + i * .05 + d.w * .03)}s"><path d="M${P(a, B)}L${P(A, B)}L${P(A, B, z)}L${P(a, B, z)}z" fill="${mezcla('#123f3a', '#1f7a6d', t)}"/><path d="M${P(A, b)}L${P(A, B)}L${P(A, B, z)}L${P(A, b, z)}z" fill="${mezcla('#0c2b28', '#114c45', t)}"/>${luz}<path d="M${P(a, b, z)}L${P(A, b, z)}L${P(A, B, z)}L${P(a, B, z)}z" fill="${mezcla('#2f9f8e', '#d8fff7', t)}"/></g>`;
    }
  });
  return marco(W, H, '', `.ed{transform-box:fill-box;transform-origin:50% 100%;animation:s .9s cubic-bezier(.16,1,.3,1) backwards}@keyframes s{from{transform:scaleY(0);opacity:0}}.p{animation:l 7s steps(1) infinite}@keyframes l{0%,60%{opacity:1}61%,88%{opacity:.08}}`, o + `<g class="t">${meses}</g>` + titular(tx, ty, k, extra));
}
const pon = (n, s) => { fs.writeFileSync(path.join(salida, n), s); console.log(n, Math.round(s.length / 1024) + ' KB'); };
pon('actividad.svg', ciudad({ W: 1280, H: 620, n: 26, u: [38, 8.6], v: [-25, 16.5], ox: 232, oy: 132, alto: 170, tx: 64, ty: 490, k: 1, extra: '. En la imagen, los últimos seis meses' }));
pon('actividad-movil.svg', ciudad({ W: 720, H: 760, n: 14, u: [38, 11], v: [-23, 21], ox: 172, oy: 400, alto: 160, tx: 40, ty: 124, k: 1.12, extra: '. Aquí, los últimos tres meses' }));
