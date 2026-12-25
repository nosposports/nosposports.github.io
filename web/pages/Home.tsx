import { useEffect, useState } from 'react';
import { RECENT_ROUND, fetchAllMatches } from '../../src/lib/api';
import { LEAGUE_PAGES } from '../leaguePages';
import { Link } from '../Link';
import { MyQuick } from '../MyQuick';
import { teamName } from '../matchPages';
import { type Row, toRows } from '../rows';
import { newSinceLastVisit, watchedIds } from '../visits';
import { Snap, readSnap } from '../snapshot';
import { STORIES } from '../stories';

const md = (d: string) => `${Number(d.slice(5, 7))}.${Number(d.slice(8))}`;

/** 리그 → 종목 (첫 화면 탭과 리그 제목 옆 아이콘) */
export const SPORT_OF: Record<string, keyof typeof SPORT_TABS> = {
  lck: 'esports', kbo: 'baseball', kbl: 'basketball', kleague: 'soccer', epl: 'soccer', laliga: 'soccer', seriea: 'soccer', ucl: 'soccer', wkbl: 'basketball',
};
export const SPORT_TABS = {
  soccer: { label: '축구', icon: '⚽' },
  basketball: { label: '농구', icon: '🏀' },
  baseball: { label: '야구', icon: '⚾' },
  esports: { label: 'E스포츠', icon: '🎮' },
} as const;
/** 국기는 이모지 대신 그림으로: 윈도우에서는 국기 이모지가 'GB'·'ES' 글자로 보인다 */
const FLAGS: Record<string, JSX.Element> = {
  epl: (
    <svg className="flag" viewBox="0 0 18 12" aria-label="잉글랜드">
      <rect width="18" height="12" fill="#fff" />
      <rect x="7.6" width="2.8" height="12" fill="#ce1124" />
      <rect y="4.6" width="18" height="2.8" fill="#ce1124" />
    </svg>
  ),
  seriea: (
    <svg className="flag" viewBox="0 0 18 12" aria-label="이탈리아">
      <rect width="6" height="12" fill="#009246" />
      <rect x="6" width="6" height="12" fill="#fff" />
      <rect x="12" width="6" height="12" fill="#ce2b37" />
    </svg>
  ),
  laliga: (
    <svg className="flag" viewBox="0 0 18 12" aria-label="스페인">
      <rect width="18" height="12" fill="#c60b1e" />
      <rect y="3" width="18" height="6" fill="#ffc400" />
    </svg>
  ),
};
export const leagueIcon = (slug: string) => FLAGS[slug] ?? (SPORT_OF[slug] ? SPORT_TABS[SPORT_OF[slug]].icon : '');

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
  const [fetched, setFetched] = useState(false); // 미리 그린 화면이 아니라 방금 받은 목록인지
  useEffect(() => {
    fetchAllMatches()
      .then((all) => {
        setRows(toRows(all));
        setFetched(true);
      })
      .catch(() => setError(true));
  }, []);

  // 새 경기·본 경기 표시는 브라우저에서만 (미리 그린 화면에는 없음)
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const live = fetched && !error;
  useEffect(() => {
    // 미리 그린 화면(빌드 때 목록)으로 비교하면 빌드 뒤에 올라온 경기가 처음 온 사람에게도 NEW로 보인다
    if (!rows || !fetched) return;
    setFresh(newSinceLastVisit(rows));
    setSeen(watchedIds());
  }, [rows, fetched]);
  const tag = (r: Row) =>
    r.id && seen.has(r.id) ? <i className="pt-tag seen">봤어요</i> : fresh.has(r.key) ? <i className="pt-tag new">NEW</i> : null;

  const all = rows ?? [];
  const picks = all.slice(0, 6);
  // 요즘 경기가 있는 리그부터 (rows가 최근 순이라 처음 나온 순서가 곧 최근 순)
  // 리그 카드에는 위 픽에 이미 나온 경기를 다시 넣지 않는다
  const picked = new Set(picks.map((r) => r.key));
  const rest = all.filter((r) => !picked.has(r.key));
  const leagues = [...new Set(rest.map((r) => r.slug))].filter((s) => LEAGUE_PAGES[s]);

  return (
    <div className="page portal">
      {rows && <Snap id="home" value={keep(rows)} />}
      <h1 className="pt-title">결과 없이 보는 스포츠 하이라이트</h1>
      {live && fresh.size > 0 && (
        <p className="pt-fresh">
          지난번에 들어온 뒤로 새 하이라이트 <b>{fresh.size}개</b>가 올라왔어요. <i className="pt-tag new">NEW</i> 표시를 확인해 보세요.
        </p>
      )}

      <div className="pt-top">
        <section className="pt-card pt-pick">
          <div className="pt-card-h">
            <h2>오늘의 무스포일러 픽</h2>
            <p>점수·승패·썸네일 없이, 최근 올라온 경기부터</p>
          </div>
          {error && <p className="pt-msg">경기 목록을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.</p>}
          {!error && !rows && <p className="pt-msg">불러오는 중</p>}
          <ul className="pt-picks">
            {picks.map((r) => (
              <li key={r.key} className={`sp-${SPORT_OF[r.slug] ?? 'etc'}`}>
                <Link to={r.to} className="pt-row">
                  <span className="pt-what">
                    <small>
                      {r.teams ? r.league : `${LEAGUE_PAGES[r.slug]?.name ?? ''} · 대진은 고를 때 보여요`} {tag(r)}
                    </small>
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
                    {tag(r)}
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
          {STORIES.slice(0, 5).map((s) => (
            <li key={s.slug}>
              <Link to={`/stories/${s.slug}`}>{s.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
