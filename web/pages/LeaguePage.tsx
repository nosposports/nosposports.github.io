import { useEffect, useState } from 'react';
import { leagueById } from '../../src/data/catalog';
import { fetchAllMatches } from '../../src/lib/api';
import { TeamMark } from '../../src/components/MatchThumb';
import { TEAMS as LOL_TEAMS } from '../../src/data/teams';
import { LEAGUE_PAGES, LIVE_PAGES } from '../leaguePages';
import { INFO } from './Leagues';
import { Link } from '../Link';
import { teamInfo, teamName } from '../matchPages';
import { type Row, toRows } from '../rows';
import { Snap, readSnap } from '../snapshot';
import { LCK_2027, POSITIONS, ROSTER_UPDATED } from '../rosters';

const fmt = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일`;

/** 리그별 소개 페이지: 검색으로 들어온 사람이 바로 그 리그 하이라이트로 갈 수 있게 */
export function LeaguePage({ slug }: { slug: string }) {
  const page = LEAGUE_PAGES[slug];
  const league = leagueById(page.leagueId);
  const info = INFO[page.leagueId];
  const [data, setData] = useState<{ rows: Row[]; teams: string[] } | null>(() => readSnap(`league-${slug}`));
  const [count, setCount] = useState(6);
  const all = data?.rows ?? [];
  const recent = all.slice(0, count);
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
        setData({ rows: toRows(mine), teams: ids.filter((id) => teamInfo(id)) });
      })
      .catch(() => undefined);
  }, [page.leagueId]);

  return (
    <div className="page article">
      {data && <Snap id={`league-${slug}`} value={{ ...data, rows: data.rows.slice(0, 6) }} />}
      <section className="hero lp-hero">
        <h1>{page.h1}</h1>
        <p>{page.desc}</p>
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
          {all.length > count && (
            <button className="lp-morebtn" onClick={() => setCount((c) => c + 10)}>
              더 보기
            </button>
          )}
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

      {slug === 'lck' && (
        <section className="art-section">
          <h2>2027 시즌 팀별 로스터</h2>
          <p>
            스토브리그가 끝나고 10개 팀 주전이 모두 정해졌어요. 누가 어디로 옮겼는지는{' '}
            <Link to="/stories/lck-2027-stove">2027 스토브리그 정리</Link>에 따로 모아 뒀어요.
          </p>
          <div className="roster-wrap">
            <table className="roster">
              <thead>
                <tr>
                  <th>팀</th>
                  {POSITIONS.map((p) => <th key={p}>{p}</th>)}
                  <th>감독</th>
                </tr>
              </thead>
              <tbody>
                {LCK_2027.map((r) => (
                  <tr key={r.id}>
                    <th>{r.name}</th>
                    {r.players.map((n, i) => <td key={i}>{n}</td>)}
                    <td className="coach">{r.coach}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint small">{ROSTER_UPDATED} 기준, 각 팀 공식 발표를 모은 주전 명단이에요. 시즌 중에 바뀔 수 있어요.</p>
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
