import katex from 'katex';
import refs from '../../research/literature/references.json';
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Build-time KaTeX: HTML for sight plus MathML for screen readers. Bad TeX stops the build. */
export const tex = (t: string, display = false) => katex.renderToString(t, { displayMode: display, throwOnError: true, output: 'htmlAndMathml', strict: 'error' });
const inline = (s: string) => {
  const hold: string[] = []; const keep = (h: string) => `\u0000${hold.push(h) - 1}\u0000`;
  s = s.replace(/\\\$/g, () => keep('$')).replace(/`([^`]+)`/g, (_, c) => keep(`<code>${esc(c)}</code>`)).replace(/\$([^$]+)\$/g, (_, t) => keep(tex(t)));
  s = esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, a, b) => `<a href="${b.startsWith('/') ? import.meta.env.BASE_URL.replace(/\/$/, '') + b : b}">${a}</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => hold[+i]);
};
/** Small Markdown subset: headings, lists, code fences, display math, tables and paragraphs. */
export function md(src: string): string {
  const out: string[] = [], L = src.replace(/\r/g, '').split('\n'); let i = 0;
  while (i < L.length) {
    const l = L[i]; if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) { const c: string[] = []; i++; while (i < L.length && !L[i].startsWith('```')) c.push(L[i++]); i++; out.push(`<pre class="code" tabindex="0"><code>${esc(c.join('\n'))}</code></pre>`); continue; }
    if (l.trim().startsWith('$$')) { let t = l.trim().slice(2); while (!t.includes('$$')) t += '\n' + L[++i]; i++; out.push(`<div class="tex-scroll" tabindex="0">${tex(t.slice(0, t.indexOf('$$')).trim(), true)}</div>`); continue; }
    const h = /^(#{1,4}) (.*)/.exec(l); if (h) { const n = Math.max(2, h[1].length); out.push(`<h${n}>${inline(h[2])}</h${n}>`); i++; continue; }
    if (/^\s*[-*] /.test(l) || /^\s*\d+\. /.test(l)) { const ol = /^\s*\d/.test(l), it: string[] = []; while (i < L.length && (/^\s*([-*]|\d+\.) /.test(L[i]) || (L[i].trim() && /^\s{2,}/.test(L[i])))) { if (/^\s*([-*]|\d+\.) /.test(L[i])) it.push(L[i].replace(/^\s*([-*]|\d+\.) /, '')); else it[it.length - 1] += ' ' + L[i].trim(); i++; } out.push(`<${ol ? 'ol' : 'ul'}>${it.map((x) => `<li>${inline(x)}</li>`).join('')}</${ol ? 'ol' : 'ul'}>`); continue; }
    if (l.startsWith('|')) { const r: string[][] = []; while (i < L.length && L[i].startsWith('|')) r.push(L[i++].split('|').slice(1, -1).map((c) => c.trim())); const b = r.filter((x) => !x.every((c) => /^:?-+:?$/.test(c))); out.push(`<div class="scroll" tabindex="0"><table><thead><tr>${b[0].map((c) => (c ? `<th scope="col">${inline(c)}</th>` : '<td></td>')).join('')}</tr></thead><tbody>${b.slice(1).map((x) => `<tr>${x.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
    const p: string[] = []; while (i < L.length && L[i].trim() && !/^(```|#|\$\$|\||\s*[-*] |\s*\d+\. )/.test(L[i])) p.push(L[i++]); if (!p.length) p.push(L[i++]); out.push(`<p>${inline(p.join(' '))}</p>`);
  }
  return out.join('\n');
}
/** Split "# Title" + "## Section" files into a record. */
export function sections(src: string) { const [head, ...rest] = src.split(/^## /m); const meta: Record<string, string> = {}; head.split('\n').forEach((l) => { const m = /^([a-z]+): (.*)/.exec(l); if (m) meta[m[1]] = m[2]; }); return { meta, sections: rest.map((r) => { const k = r.indexOf('\n'); return { title: r.slice(0, k).trim(), body: r.slice(k + 1).trim() }; }) }; }
export interface Ref { key: string; doi: string; title: string; authors: string[]; container: string; year: number; volume?: string | null; issue?: string | null; page?: string | null; checked: string; }
export const references = refs.references as Ref[];
export const ref = (k: string): Ref => { const r = references.find((x) => x.key === k); if (!r) throw new Error(`Unverified reference: ${k}`); return r; };
export const cite = (r: Ref) => `${esc(r.authors.join(', '))} (${r.year}). ${esc(r.title)}. <em>${esc(r.container)}</em>${r.volume ? `, ${r.volume}` : ''}${r.issue ? `(${r.issue})` : ''}${r.page ? `, ${r.page}` : ''}. <a href="https://doi.org/${r.doi}">doi.org/${r.doi}</a>`;
