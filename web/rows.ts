import type { Match } from '../src/lib/types';
import { leagueSlug, matchPath } from './matchPages';

/** 토너먼트는 대진만 보여도 앞 단계 결과가 드러난다 → 목록에는 단계 이름만 쓴다 */
export const hidesPairing = (m: Pick<Match, 'league'>) =>
  /결승|\d강|녹아웃|스위스|플레이인|플레이-인|시리즈|플레이오프|와일드카드|결정전|파이널/.test(m.league);

export interface Row {
  key: string;
  /** 경기 id (본 경기 표시용). 대진을 가린 줄은 없음 */
  id?: string;
  date: string;
  to: string;
  slug: string;
  league: string;
  teams: [string, string] | null;
}

/** 최근 순. 같은 경기가 데이터에 두 번 있거나 대진을 가린 단계는 한 줄로 합친다 */
export function toRows(all: Match[]): Row[] {
  const seen = new Set<string>();
  const rows: Row[] = [];
  for (const m of [...all].filter((x) => x.ready).sort((a, b) => b.date.localeCompare(a.date))) {
    const hide = hidesPairing(m);
    const key = hide ? m.league : matchPath(m);
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({
      key,
      id: hide ? undefined : m.matchId,
      date: m.date,
      to: hide ? `/?r=${encodeURIComponent(m.league)}` : matchPath(m),
      slug: leagueSlug(m.leagueId ?? 'lol'),
      league: m.league,
      teams: hide ? null : [m.teamA, m.teamB],
    });
  }
  return rows;
}
