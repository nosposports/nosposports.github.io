/**
 * 2027 LCK 주전 로스터 (2026-12-22 기준, 각 팀 공식 발표).
 * 확인한 곳: jjang.gg/stove-league, lol-stove.ps-esports.kr (둘 다 공식 발표만 반영, 출처 Leaguepedia).
 * 경기 결과·순위·우승 기록은 넣지 않는다 (스포일러).
 * 시즌 중 로스터가 바뀌면 여기만 고치면 리그 페이지·팀 소개가 같이 바뀐다.
 */
export const ROSTER_UPDATED = '2026년 12월 22일';
export const POSITIONS = ['탑', '정글', '미드', '원딜', '서포터'] as const;

export interface Roster {
  id: string; // src/data/teams.ts 의 팀 id
  name: string; // 2027 시즌 팀 이름
  coach: string;
  players: [string, string, string, string, string]; // 탑·정글·미드·원딜·서포터
}

export const LCK_2027: Roster[] = [
  { id: 't1', name: 'T1', coach: 'Roach', players: ['Zeus', 'Oner', 'Faker', 'Peyz', 'Keria'] },
  { id: 'gen', name: '젠지', coach: 'Ryu', players: ['Siwoo', 'Sharvel', 'Chovy', 'Ruler', 'Cloud'] },
  { id: 'hle', name: '한화생명e스포츠', coach: 'Mowgli', players: ['Kiin', 'Canyon', 'Zeka', 'Gumayusi', 'Career'] },
  { id: 'dk', name: '디플러스 기아', coach: 'cvMax', players: ['Doran', 'Kanavi', 'ShowMaker', 'Smash', 'Delight'] },
  { id: 'kt', name: 'KT 롤스터', coach: 'Score', players: ['PerfecT', 'Raptor', 'Bdd', 'Taeyoon', 'Kellin'] },
  { id: 'ns', name: '농심 레드포스', coach: 'DanDy', players: ['Kingen', 'Pyosik', 'Calix', 'Deft', 'Andil'] },
  { id: 'drx', name: '키움 DRX', coach: 'Helper', players: ['Haetae', 'Lucid', 'Scout', 'Viper', 'Duro'] },
  { id: 'dnf', name: 'DN 수퍼스', coach: 'Ggoong', players: ['DuDu', 'Cuzz', 'Ucal', 'deokdam', 'Bluffing'] },
  { id: 'bfx', name: 'BNK 피어엑스', coach: 'Rather', players: ['Thanatos', 'Vincenzo', 'VicLa', 'Noah', 'Quantum'] },
  { id: 'bro', name: '한진 브리온', coach: 'Ssong', players: ['Casting', 'GIDEON', 'Roamer', 'Teddy', 'Namgung'] },
];
export const rosterOf = (id: string) => LCK_2027.find((r) => r.id === id);
