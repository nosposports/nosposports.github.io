import { useEffect, useState } from 'react';
import { RECENT_ROUND, fetchAllMatches } from '../../src/lib/api';
import { LEAGUE_PAGES } from '../leaguePages';
import { Link } from '../Link';
import { MyQuick } from '../MyQuick';
import { teamName } from '../matchPages';
import { type Row, toRows } from '../rows';
import { Snap, readSnap } from '../snapshot';
import { type SportKey, setSport, useSport } from '../sport';
import { STORIES } from '../stories';

const md = (d: string) => `${Number(d.slice(5, 7))}.${Number(d.slice(8))}`;

/** 리그 → 종목 (첫 화면 탭과 리그 제목 옆 아이콘) */
export const SPORT_OF: Record<string, keyof typeof SPORT_TABS> = {
  lck: 'esports', kbo: 'baseball', kbl: 'basketball', kleague: 'soccer', epl: 'soccer', laliga: 'soccer',
};
export const SPORT_TABS = {
  soccer: { label: '축구', icon: '⚽' },
  basketball: { label: '농구', icon: '🏀' },
  baseball: { label: '야구', icon: '⚾' },
  esports: { label: 'E스포츠', icon: '🎮' },
} as const;
export const leagueIcon = (slug: string) => (SPORT_OF[slug] ? SPORT_TABS[SPORT_OF[slug]].icon : '');

/** 그 종목 글 먼저, 그다음 종목과 상관없는 글(스포 피하는 요령 등) */
export function storiesFor(sport: SportKey) {
  if (sport === 'all') return STORIES;
  return [...STORIES.filter((x) => SPORT_OF[x.league] === sport), ...STORIES.filter((x) => !x.league)];
}

function Pair({ r }: { r: Row }) {
  if (!r.teams) return <b className="pt-pair">{r.league}</b>;
  return (
    <b className="pt-pair">
      {teamName(r.teams[0])} <em>vs</em> {teamName(r.teams[1])}
    </b>
  );
}

/** 미리 그린 화면에 넣어 둘 줄: 최근 12줄 + 리그마다 4줄 (화면에 쓰는 것만) */
function keep(rows: Row[]) {
  const n: Record<string, number> = {};
  return rows.filter((r, i) => {
    n[r.slug] = (n[r.slug] ?? 0) + 1;
    return i < 12 || n[r.slug] <= 4;
  });
}

/** 사이트 첫 화면: 오늘의 픽 · 읽을거리 한 편 · 리그별 경기 */
export function Home() {
  const [rows, setRows] = useState<Row[] | null>(() => readSnap<Row[]>('home'));
  const [error, setError] = useState(false);
  const tab = useSport();
  // 다른 화면에 다녀오면 다시 전체부터
  useEffect(() => () => setSport('all'), []);
  useEffect(() => {
    fetchAllMatches().then((all) => setRows(toRows(all))).catch(() => setError(true));
  }, []);

  const all = rows ?? [];
  const tabs = (Object.keys(SPORT_TABS) as (keyof typeof SPORT_TABS)[]).filter((k) => all.some((r) => SPORT_OF[r.slug] === k));
  const inTab = (slug: string) => tab === 'all' || SPORT_OF[slug] === tab;
  const picks = all.filter((r) => inTab(r.slug)).slice(0, 5);
  const stories = storiesFor(tab);
  const lead = stories[0];
  const points = lead.body.map((b) => b.h).filter(Boolean).slice(0, 3);
  // 요즘 경기가 있는 리그부터 (rows가 최근 순이라 처음 나온 순서가 곧 최근 순)
  // 리그 카드에는 위 픽에 이미 나온 경기를 다시 넣지 않는다
  const picked = new Set(picks.map((r) => r.key));
  const rest = all.filter((r) => !picked.has(r.key));
  const leagues = [...new Set(rest.map((r) => r.slug))].filter((s) => LEAGUE_PAGES[s] && inTab(s));

  return (
    <div className="page portal">
      {rows && <Snap id="home" value={keep(rows)} />}
      <h1 className="pt-title">결과 없이 보는 스포츠 하이라이트</h1>
      <div className="pt-tabs" role="tablist" aria-label="종목 고르기">
        {[['all', '전체', ''] as const, ...tabs.map((k) => [k, SPORT_TABS[k].label, SPORT_TABS[k].icon] as const)].map(([k, label, icon]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setSport(k)}>
            {label} {icon && <span aria-hidden="true">{icon}</span>}
          </button>
        ))}
      </div>

      <div className="pt-top">
        <section className="pt-card pt-pick">
          <div className="pt-card-h">
            <h2>오늘의 무스포일러 픽</h2>
            <p>점수·승패·썸네일 없이, 최근 올라온 {tab === 'all' ? '' : `${SPORT_TABS[tab].label} `}경기부터</p>
          </div>
          {error && <p className="pt-msg">경기 목록을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.</p>}
          {!error && !rows && <p className="pt-msg">불러오는 중</p>}
          <ul className="pt-picks">
            {picks.map((r) => (
              <li key={r.key} className={`sp-${SPORT_OF[r.slug] ?? 'etc'}`}>
                <Link to={r.to} className="pt-row">
                  <span className="pt-what">
                    <small>{r.teams ? r.league : `${LEAGUE_PAGES[r.slug]?.name ?? ''} · 대진은 고를 때 보여요`}</small>
                    <Pair r={r} />
                  </span>
                  <span className="pt-date">{md(r.date)}</span>
                  <span className="pt-play">하이라이트 보기</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="pt-more" to={`/?r=${RECENT_ROUND}`}>모든 리그 최근 경기 보기 ›</Link>
        </section>

        <section className="pt-card pt-feature">
          <span className="pt-tag">{lead.tag}</span>
          <h2>
            <Link to={`/stories/${lead.slug}`}>{lead.title}</Link>
          </h2>
          <p>{lead.desc}</p>
          <ol>
            {points.map((h, i) => (
              <li key={h}>
                {i + 1}. {h}
              </li>
            ))}
          </ol>
          <Link className="pt-more" to={`/stories/${lead.slug}`}>전체 글 읽기 ›</Link>
        </section>
      </div>

      {/* 좁은 화면에는 오른쪽 칸이 없어서 내 팀 경기를 여기 둔다 */}
      <div className="pt-mine">
        <MyQuick />
      </div>

      <div className="pt-leagues">
        {leagues.map((slug) => (
          <section key={slug} className="pt-card pt-league">
            <div className="pt-h">
              <h2>
                {LEAGUE_PAGES[slug].name} <span aria-hidden="true">{leagueIcon(slug)}</span>
              </h2>
              <Link to={`/${slug}`}>더보기</Link>
            </div>
            <ul>
              {rest.filter((r) => r.slug === slug).slice(0, 4).map((r) => (
                <li key={r.key}>
                  <Link to={r.to} className="pt-row">
                    <Pair r={r} />
                    <span className="pt-date">{md(r.date)}</span>
                    <span className="pt-play small">영상 보기</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* 좁은 화면에는 오른쪽 칸이 없어서 읽을거리를 아래에 둔다 */}
      <section className="pt-card pt-more-stories">
        <div className="pt-h">
          <h2>추천 읽을거리</h2>
          <Link to="/stories">전체 보기</Link>
        </div>
        <ul>
          {stories.slice(1, 6).map((s) => (
            <li key={s.slug}>
              <Link to={`/stories/${s.slug}`}>{s.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
