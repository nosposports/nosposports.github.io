import { useEffect, useState } from 'react';
import { RECENT_ROUND, fetchAllMatches } from '../../src/lib/api';
import type { Match } from '../../src/lib/types';
import { LEAGUE_PAGES } from '../leaguePages';
import { Link } from '../Link';
import { leagueSlug, matchPath, teamName } from '../matchPages';
import { STORIES } from '../stories';

const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const md = (d: string) => `${Number(d.slice(5, 7))}.${Number(d.slice(8))}`;
const kstDay = (ago: number) => new Date(Date.now() + 9 * 3600e3 - ago * 864e5).toISOString().slice(0, 10);
const dayLabel = (d: string) => (d === kstDay(0) ? '오늘' : d === kstDay(1) ? '어제' : `${DAYS[new Date(`${d}T00:00:00+09:00`).getDay()]}`);

/** 토너먼트는 대진만 보여도 앞 단계 결과가 드러난다 → 첫 화면에는 단계 이름만 쓴다 */
const hidesPairing = (m: Match) => /결승|\d강|녹아웃|스위스|플레이인|시리즈|플레이오프|와일드카드/.test(m.league);

interface Row {
  key: string;
  date: string;
  to: string;
  slug: string;
  league: string;
  teams: [string, string] | null;
}

/** 최근 순. 같은 경기가 데이터에 두 번 있거나 대진을 가린 단계는 한 줄로 합친다 */
function toRows(all: Match[]): Row[] {
  const seen = new Set<string>();
  const rows: Row[] = [];
  for (const m of [...all].filter((x) => x.ready).sort((a, b) => b.date.localeCompare(a.date))) {
    const hide = hidesPairing(m);
    const key = hide ? m.league : matchPath(m);
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({
      key,
      date: m.date,
      to: hide ? `/?r=${encodeURIComponent(m.league)}` : matchPath(m),
      slug: leagueSlug(m.leagueId ?? 'lol'),
      league: m.league,
      teams: hide ? null : [m.teamA, m.teamB],
    });
  }
  return rows;
}

function Pair({ r }: { r: Row }) {
  if (!r.teams) return <span className="pt-pair">{r.league}</span>;
  return (
    <span className="pt-pair">
      <span>{teamName(r.teams[0])}</span>
      <em>vs</em>
      <span>{teamName(r.teams[1])}</span>
    </span>
  );
}

/** 사이트 첫 화면: 최근 경기 · 읽을거리 · 리그별 경기를 한눈에 */
export function Home() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    fetchAllMatches().then((all) => setRows(toRows(all))).catch(() => setError(true));
  }, []);

  const latest = (rows ?? []).slice(0, 8);
  const days = [...new Set(latest.map((r) => r.date))];
  const [lead, ...rest] = STORIES;
  // 요즘 경기가 있는 리그부터 (rows가 최근 순이라 처음 나온 순서가 곧 최근 순)
  const leagues = [...new Set((rows ?? []).map((r) => r.slug))].filter((s) => LEAGUE_PAGES[s]);

  return (
    <div className="page portal">
      <div className="pt-top">
        <h1>결과 없이 보는 스포츠 하이라이트</h1>
      </div>

      <section className="pt-sec">
        <div className="pt-h">
          <h2>최근 경기</h2>
          <Link to={`/?r=${RECENT_ROUND}`}>어제·오늘 전체</Link>
        </div>
        {error && <p className="pt-msg">경기 목록을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.</p>}
        {!error && !rows && <p className="pt-msg">불러오는 중</p>}
        {days.map((d) => (
          <div key={d} className="pt-day">
            <h3>
              <b>{md(d)}</b> {dayLabel(d)}
            </h3>
            <ul>
              {latest.filter((r) => r.date === d).map((r) => (
                <li key={r.key}>
                  <Link to={r.to} className="pt-row">
                    <Pair r={r} />
                    <small>{r.teams ? r.league : '대진 가림'}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="pt-sec">
        <div className="pt-h">
          <h2>읽을거리</h2>
          <Link to="/stories">전체 보기</Link>
        </div>
        <div className="pt-news">
          <Link to={`/stories/${lead.slug}`} className="pt-lead">
            <small>{lead.tag}</small>
            <b>{lead.title}</b>
            <span>{lead.desc}</span>
          </Link>
          <ul>
            {rest.slice(0, 6).map((s) => (
              <li key={s.slug}>
                <Link to={`/stories/${s.slug}`}>{s.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {rows && (
        <div className="pt-leagues">
          {leagues.map((slug) => {
            const list = rows.filter((r) => r.slug === slug).slice(0, 4);
            return (
              <section key={slug} className="pt-sec">
                <div className="pt-h">
                  <h2>{LEAGUE_PAGES[slug].name}</h2>
                  <Link to={`/${slug}`}>더보기</Link>
                </div>
                <ul>
                  {list.map((r) => (
                    <li key={r.key}>
                      <Link to={r.to} className="pt-row">
                        <Pair r={r} />
                        <small>{md(r.date)}</small>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
