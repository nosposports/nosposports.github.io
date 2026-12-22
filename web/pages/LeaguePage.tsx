import { useEffect, useState } from 'react';
import { leagueById, leagueToken, splitSelection } from '../../src/data/catalog';
import { fetchAllMatches } from '../../src/lib/api';
import { KEYS, loadJSON, saveJSON } from '../../src/lib/storage';
import { TeamMark } from '../../src/components/MatchThumb';
import { TEAMS as LOL_TEAMS } from '../../src/data/teams';
import { LEAGUE_PAGES, LIVE_PAGES } from '../leaguePages';
import { INFO } from './Leagues';
import { Link } from '../Link';
import { navigate } from '../nav';
import { teamInfo, teamName } from '../matchPages';
import { type Row, toRows } from '../rows';
import { Snap, readSnap } from '../snapshot';

const fmt = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일`;

/** 리그별 소개 페이지: 검색으로 들어온 사람이 바로 그 리그 하이라이트로 갈 수 있게 */
export function LeaguePage({ slug }: { slug: string }) {
  const page = LEAGUE_PAGES[slug];
  const league = leagueById(page.leagueId);
  const info = INFO[page.leagueId];
  const [data, setData] = useState<{ rows: Row[]; teams: string[] } | null>(() => readSnap(`league-${slug}`));
  const recent = data?.rows ?? [];
  const teams = data?.teams ?? [];
  useEffect(() => {
    fetchAllMatches()
      .then((all) => {
        const mine = all.filter((m) => (m.leagueId ?? 'lol') === page.leagueId && m.ready);
        // 팀 목록이 정해진 리그는 그대로, 축구는 이번 시즌 경기에 나온 팀만
        const ids =
          page.leagueId === 'lol'
            ? LOL_TEAMS.filter((t) => t.region === 'LCK').map((t) => t.id)
            : league?.teams?.map((t) => t.id) ??
              [...new Set(mine.flatMap((m) => [m.teamA, m.teamB]))].sort((a, b) => teamName(a).localeCompare(teamName(b), 'ko'));
        setData({ rows: toRows(mine).slice(0, 6), teams: ids.filter((id) => teamInfo(id)) });
      })
      .catch(() => undefined);
  }, [page.leagueId]);

  // 이 리그를 내 선택에 더하고 하이라이트 목록으로
  const go = async () => {
    const fav = await loadJSON<string[]>(KEYS.favorites, []);
    const { leagues } = splitSelection(fav);
    const next = leagues.includes(page.leagueId) ? fav : [...fav, leagueToken(page.leagueId)];
    await saveJSON(KEYS.favorites, next);
    navigate('/?my=1');
  };

  return (
    <div className="page article">
      {data && <Snap id={`league-${slug}`} value={data} />}
      <section className="hero lp-hero">
        <h1>{page.h1}</h1>
        <p>{page.desc}</p>
        <button className="lp-cta" onClick={go}>
          {page.name} 하이라이트 바로 보기 ›
        </button>
      </section>

      {recent.length > 0 && (
        <section className="art-section">
          <h2>최근 올라온 {page.name} 하이라이트</h2>
          <ul className="lp-recent">
            {recent.map((r) => (
              <li key={r.key}>
                <Link to={r.to} className="mp-link">
                  {r.teams && (
                    <span className="pair">
                      <TeamMark teamId={r.teams[0]} size={30} />
                      <TeamMark teamId={r.teams[1]} size={30} />
                    </span>
                  )}
                  <span className="lp-tx">
                    <b>{r.teams ? `${teamName(r.teams[0])} vs ${teamName(r.teams[1])}` : r.league}</b>
                    <small>
                      {fmt(r.date)}
                      {r.teams ? ` · ${r.league}` : ' · 대진은 경기를 고를 때 보여요'}
                    </small>
                  </span>
                  <span className="go">›</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="hint small">결과·점수는 표시하지 않아요. 토너먼트는 대진만 봐도 앞 경기 결과를 알 수 있어서 단계 이름만 적었어요.</p>
        </section>
      )}

      {info && (
        <section className="art-section">
          <h2>{league?.name ?? page.name}는 어떤 리그인가요?</h2>
          <p>{info.what}</p>
          <p><b>경기 방식</b> {info.format}</p>
          <p><b>노스포 요령</b> {info.tip}</p>
        </section>
      )}

      {teams.length > 0 && (
        <section className="art-section">
          <h2>팀 소개</h2>
          <dl className="lp-teams">
            {teams.map((id) => (
              <div key={id}>
                <dt>{teamName(id)}</dt>
                <dd>{teamInfo(id)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="art-section">
        <h2>노스포스포츠에서 보는 법</h2>
        <ol>
          <li>위의 "하이라이트 바로 보기"를 누르면 {page.name} 경기 목록이 나와요.</li>
          <li>목록에는 날짜와 팀 이름만 있어요. 점수·승패·썸네일은 보여주지 않아요.</li>
          <li>경기를 열고 세트(차전) 버튼을 누르면 공식 하이라이트가 바로 재생돼요.</li>
        </ol>
      </section>

      <section className="art-section">
        <h2>다른 리그도 결과 모르고 보기</h2>
        <div className="lp-links">
          {LIVE_PAGES
            .filter(([s]) => s !== slug)
            .map(([s, p]) => (
              <Link key={s} to={`/${s}`} className="lp-link">
                {p.name}
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
