import { useEffect, useState } from 'react';
import { fetchAllMatches, withinDays } from '../src/lib/api';
import type { Match } from '../src/lib/types';
import { TeamMark } from '../src/components/MatchThumb';
import { Link } from './Link';
import { navigate } from './nav';
import { isStory } from './seo';
import { hidesPairing } from './rows';
import { findByPath } from './matchPages';
import { MyQuick } from './MyQuick';
import { storiesFor } from './pages/Home';
import { useSport } from './sport';
import { LEAGUE_PAGES } from './leaguePages';

/** 오른쪽 칸: 이용 방법 + 방금 올라온 하이라이트(결과 없이 대진만) */
export function SideInfo({ route = '', home = false }: { route?: string; home?: boolean }) {
  // 경기별 페이지에서는 그 경기보다 '먼저' 열린 경기만 — 나중 경기(다음 라운드 대진)가 보이면 결과가 드러난다
  const isMatch = route.includes('/') && !isStory(route);
  const sport = useSport();
  const [before, setBefore] = useState<string | null>(null);
  // 같은 대회·라운드는 한 줄로 묶는다 (최근 순 5개)
  const [recent, setRecent] = useState<{ m: Match; n: number }[]>([]);
  useEffect(() => {
    fetchAllMatches()
      .then((all) => {
        const cut = isMatch ? findByPath(all, route)?.date ?? '0000' : null;
        setBefore(cut);
        const groups = new Map<string, { m: Match; n: number }>();
        for (const m of all.filter((x) => x.ready && (cut === null || x.date < cut)).sort((a, b) => b.date.localeCompare(a.date))) {
          const g = groups.get(m.league);
          if (g) g.n += 1;
          else groups.set(m.league, { m, n: 1 });
        }
        setRecent([...groups.values()].slice(0, 5));
      })
      .catch(() => undefined);
  }, [route]);
  // 첫 화면: 내 팀 + 추천 읽을거리 (이용 방법은 아래로)
  const shortTag = (lg?: string, tag?: string) => (lg && LEAGUE_PAGES[lg] ? lg.toUpperCase().replace('KLEAGUE', 'K리그').replace('LALIGA', '라리가') : tag === '노스포 요령' ? '꿀팁' : '안내');
  const homeTop = home && (
    <>
      <MyQuick />
      <div className="side-card recommend">
        <strong>추천 읽을거리</strong>
        <ul>
          {storiesFor(home ? sport : 'all').slice(1, 5).map((s) => (
            <li key={s.slug}>
              <Link to={`/stories/${s.slug}`}>
                <i>{shortTag(s.league, s.tag)}</i>
                <span>{s.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
  return (
    <>
      {homeTop}
      <div className="side-card">
        <strong>이렇게 봐요</strong>
        <ol className="steps">
          <li><i>1</i>보고 싶은 경기를 골라요</li>
          <li><i>2</i>점수와 썸네일은 보이지 않아요</li>
          <li><i>3</i>세트 버튼을 누르면 바로 재생돼요</li>
        </ol>
        <Link to="/guide">스포 피하는 방법</Link>
      </div>
      {route && recent.length > 0 && (
        <div className="side-card">
          <strong>{before ? '이 경기 전에 올라온 하이라이트' : '방금 올라온 하이라이트'}</strong>
          <ul className="recent">
            {recent.map(({ m, n }) => (
              <li key={m.matchId}>
                <button
                  className="recent-btn"
                  onClick={() => {
                    navigate(`/?r=${encodeURIComponent(m.league)}`);
                    window.dispatchEvent(new Event('nospo-round'));
                    window.scrollTo(0, 0);
                  }}
                  aria-label={`${m.league} 전체 경기 보기`}
                >
                {/* 토너먼트는 팀 배지만 봐도 누가 올라갔는지 보인다 */}
                <span className="pair">
                  {hidesPairing(m) ? <i className="pair-hidden" /> : <><TeamMark teamId={m.teamA} size={28} /><TeamMark teamId={m.teamB} size={28} /></>}
                </span>
                <span className="rl">
                  {m.league}
                  <small>{n}경기</small>
                </span>
                {!before && withinDays(m.date, 2) && <span className="new">NEW</span>}
                <span className="go">›</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="fine">
            {before
              ? '이 경기보다 나중 경기는 보여주지 않아요. 다음 대진만 봐도 결과를 알 수 있으니까요.'
              : '누르면 그 대회·라운드 경기를 모두 볼 수 있어요. 결과는 표시하지 않아요.'}
          </p>
        </div>
      )}
    </>
  );
}
