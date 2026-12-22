import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { teamById } from '../src/data/catalog';
import { fetchAllMatches } from '../src/lib/api';
import { LIVE_PAGES } from './leaguePages';
import { navigate } from './nav';
import { teamName } from './matchPages';
import { type Row, toRows } from './rows';

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '');
const md = (d: string) => `${Number(d.slice(5, 7))}.${Number(d.slice(8))}`;

/** 머리글 검색: 리그와 경기(팀 이름·대회 이름). 토너먼트는 팀 이름으로 찾아지지 않는다 — 찾아지면 누가 올라갔는지 드러난다 */
export function Search() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  const load = () => {
    if (!rows) fetchAllMatches().then((m) => setRows(toRows(m)), () => setRows([]));
  };
  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const k = norm(q);
  const results = useMemo(() => {
    if (!k) return [];
    const out: { to: string; title: string; sub: string }[] = [];
    for (const [slug, p] of LIVE_PAGES) if (norm(p.name + slug).includes(k)) out.push({ to: `/${slug}`, title: `${p.name} 하이라이트`, sub: '리그 페이지' });
    for (const r of rows ?? []) {
      if (out.length >= 8) break;
      const byTeam = r.teams?.some((id) => norm(teamName(id) + teamById(id).short).includes(k));
      if (!byTeam && !norm(r.league).includes(k)) continue;
      out.push({
        to: r.to,
        title: r.teams ? `${teamName(r.teams[0])} vs ${teamName(r.teams[1])}` : r.league,
        sub: `${md(r.date)} · ${r.teams ? r.league : '대진은 경기를 고를 때 보여요'}`,
      });
    }
    return out;
  }, [k, rows]);

  const go = (to: string) => {
    setOpen(false);
    setQ('');
    navigate(to);
    window.scrollTo(0, 0);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') setSel((s) => Math.min(s + 1, results.length - 1));
    else if (e.key === 'ArrowUp') setSel((s) => Math.max(s - 1, 0));
    else if (e.key === 'Enter' && results[sel]) go(results[sel].to);
    else if (e.key === 'Escape') setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <div className="search" ref={box} role="search">
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4 4" /></svg>
      <input
        type="search"
        value={q}
        placeholder="경기, 팀 검색"
        aria-label="경기, 팀 검색"
        onFocus={() => { load(); setOpen(true); }}
        onChange={(e) => { setQ(e.target.value); setSel(0); setOpen(true); }}
        onKeyDown={onKey}
      />
      {open && k && (
        <ul className="search-results">
          {results.map((r, i) => (
            <li key={r.to + i}>
              <a href={r.to} className={i === sel ? 'sel' : ''} onMouseEnter={() => setSel(i)} onClick={(e) => { e.preventDefault(); go(r.to); }}>
                {r.title}
                <small>{r.sub}</small>
              </a>
            </li>
          ))}
          {!results.length && <li className="search-empty">{rows ? '찾는 경기가 없어요. 토너먼트 경기는 결과가 드러나지 않게 팀 이름으로는 찾지 않아요.' : '불러오는 중'}</li>}
        </ul>
      )}
    </div>
  );
}
