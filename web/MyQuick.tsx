import { useEffect, useState } from 'react';
import { leagueById } from '../src/data/catalog';
import { fetchAllMatches } from '../src/lib/api';
import { KEYS } from '../src/lib/storage';
import { LEAGUE_PAGES, LIVE_PAGES } from './leaguePages';
import { Link } from './Link';
import { teamName } from './matchPages';
import { leagueIcon } from './pages/Home';
import { type Row, toRows } from './rows';

const slugOf = (leagueId: string) => Object.keys(LEAGUE_PAGES).find((s) => LEAGUE_PAGES[s].leagueId === leagueId) ?? '';
const md = (d: string) => `${Number(d.slice(5, 7))}.${Number(d.slice(8))}`;
const read = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEYS.favorites) ?? '[]');
  } catch {
    return [];
  }
};
/** 'L:lol' → 리그 전체, 'kbo-kia' → 팀 */
const chipName = (tok: string) => (tok.startsWith('L:') ? LEAGUE_PAGES[slugOf(tok.slice(2))]?.name ?? leagueById(tok.slice(2))?.name ?? tok : teamName(tok));
const chipIcon = (tok: string) => leagueIcon(slugOf(tok.startsWith('L:') ? tok.slice(2) : tok.split(/[-:]/)[0]));

/** 이 줄이 고른 팀·리그의 경기인가.
 *  팀으로 고른 경우 토너먼트는 넣지 않는다: '내 팀 경기가 결승에 있다'는 것만으로 결과가 드러난다 */
function matches(r: Row, tok: string) {
  if (tok.startsWith('L:')) return r.slug === slugOf(tok.slice(2));
  return !!r.teams?.includes(tok);
}

/** 첫 화면 오른쪽: 내 팀 경기를 바로 보여준다. 팀을 안 골랐으면 고르라고 안내 */
export function MyQuick() {
  const [fav, setFav] = useState<string[] | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [pick, setPick] = useState('all');
  useEffect(() => {
    const f = read();
    setFav(f);
    if (f.length) fetchAllMatches().then((all) => setRows(toRows(all))).catch(() => undefined);
  }, []);

  // 리그를 누르면 그 리그를 내 팀으로 바로 저장하고 경기 목록으로 바뀐다
  const pickLeague = (leagueId: string) => {
    const next = [`L:${leagueId}`];
    localStorage.setItem(KEYS.favorites, JSON.stringify(next));
    setFav(next);
    fetchAllMatches().then((all) => setRows(toRows(all))).catch(() => undefined);
  };

  if (!fav?.length) {
    return (
      <div className="side-card my-quick mq-empty">
        <div className="mq-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.6a4.3 4.3 0 017.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" /></svg>
        </div>
        <strong>내 팀 경기만 모아 보기</strong>
        <p>응원하는 리그를 누르면 그 리그 경기가 올라오는 대로 여기에 모여요.</p>
        <div className="mq-leagues">
          {LIVE_PAGES.map(([slug, p]) => (
            <button key={slug} onClick={() => pickLeague(p.leagueId)}>
              <span aria-hidden="true">{leagueIcon(slug)}</span>
              {p.short ?? p.name}
            </button>
          ))}
        </div>
        <Link className="mq-team" to="/?my=1">팀까지 골라서 보기 ›</Link>
      </div>
    );
  }
  // 리그와 그 리그의 팀을 함께 골랐으면 그 팀 경기만 ('내 팀 경기' 화면과 같은 규칙). 리그 칩은 뺀다
  const teamOf = (lid: string) => (leagueById(lid)?.teams ?? []).map((t) => t.id);
  const mine = fav.filter((t) => !t.startsWith('L:') || !teamOf(t.slice(2)).some((id) => fav.includes(id)));
  const list = rows.filter((r) => (pick === 'all' ? mine.some((t) => matches(r, t)) : matches(r, pick))).slice(0, 4);
  return (
    <div className="side-card my-quick">
      <div className="mq-h">
        <strong>내 팀 경기</strong>
        <Link to="/?my=1">편집</Link>
      </div>
      {mine.length > 1 && (
        <div className="mq-chips" role="tablist" aria-label="내 팀">
          {['all', ...mine].map((t) => (
            <button key={t} role="tab" aria-selected={pick === t} className={pick === t ? 'on' : ''} onClick={() => setPick(t)}>
              {t === 'all' ? '전체' : <><span aria-hidden="true">{chipIcon(t)}</span> {chipName(t)}</>}
            </button>
          ))}
        </div>
      )}
      <ul className="mq-list">
        {list.map((r) => (
          <li key={r.key}>
            <Link to={r.to}>
              <span>
                <small>{r.teams ? `${r.league} · ${md(r.date)}` : `${md(r.date)} · 대진은 고를 때 보여요`}</small>
                <b>{r.teams ? `${teamName(r.teams[0])} vs ${teamName(r.teams[1])}` : r.league}</b>
              </span>
              <i aria-hidden="true" />
            </Link>
          </li>
        ))}
        {mine.length > 0 && rows.length > 0 && !list.length && <li className="mq-none">아직 올라온 경기가 없어요</li>}
      </ul>
      <Link className="mq-all" to="/?my=1">내 팀 경기 모두 보기 ›</Link>
    </div>
  );
}
