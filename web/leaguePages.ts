import { leagueById } from '../src/data/catalog';

/** 검색용 리그별 페이지 (nospo.kr/lck 등) */
export const LEAGUE_PAGES: Record<string, { leagueId: string; name: string; title: string; desc: string; h1: string; keywords: string[] }> = {
  lck: {
    leagueId: 'lol', name: 'LCK·월즈',
    title: 'LCK·월즈 하이라이트 스포 없이 보기 · 노스포스포츠',
    desc: 'LCK와 월즈(롤드컵) 공식 세트별 하이라이트를 점수·승패·썸네일 없이 결과 모르고 보세요. 세트 버튼은 항상 5개라 몇 세트까지 갔는지도 알 수 없어요.',
    h1: 'LCK·월즈 하이라이트, 결과 모르고 보기',
    keywords: ['LCK 하이라이트', '롤드컵 하이라이트', '월즈 하이라이트 스포 없이', '롤 하이라이트 결과 모르고'],
  },
  kbo: {
    leagueId: 'kbo', name: 'KBO 프로야구',
    title: 'KBO 프로야구 하이라이트 결과 모르고 보기 · 노스포스포츠',
    desc: 'KBO 정규시즌·포스트시즌·한국시리즈 하이라이트를 점수 없이 차전별로 보세요. 몇 차전에서 끝났는지 알 수 없게 버튼을 넉넉히 열어 둬요.',
    h1: 'KBO 프로야구 하이라이트, 결과 모르고 보기',
    keywords: ['KBO 하이라이트', '한국시리즈 하이라이트', '야구 하이라이트 스포 없이'],
  },
  kbl: {
    leagueId: 'kbl', name: 'KBL 농구',
    title: 'KBL 농구 하이라이트 스포 없이 보기 · 노스포스포츠',
    desc: 'KBL 남자프로농구 경기 하이라이트를 점수와 승패를 숨긴 채 보세요. 응원 팀만 골라 볼 수도 있어요.',
    h1: 'KBL 농구 하이라이트, 결과 모르고 보기',
    keywords: ['KBL 하이라이트', '농구 하이라이트 스포 없이'],
  },
  kleague: {
    leagueId: 'kleague', name: 'K리그1',
    title: 'K리그 하이라이트 스포 없이 보기 · 노스포스포츠',
    desc: 'K리그1 라운드별 하이라이트를 결과 없이 보세요. 가능하면 풀 하이라이트를 골라 영상 길이로도 결과를 짐작할 수 없게 해요.',
    h1: 'K리그1 하이라이트, 결과 모르고 보기',
    keywords: ['K리그 하이라이트', '축구 하이라이트 스포 없이'],
  },
  epl: {
    leagueId: 'epl', name: '프리미어리그',
    title: '프리미어리그(EPL) 하이라이트 스포 없이 보기 · 노스포스포츠',
    desc: '프리미어리그 라운드별 하이라이트를 점수·승패 없이 보세요. 응원 팀 경기만 골라 볼 수도 있어요.',
    h1: '프리미어리그 하이라이트, 결과 모르고 보기',
    keywords: ['EPL 하이라이트', '프리미어리그 하이라이트 스포 없이'],
  },
  laliga: {
    leagueId: 'laliga', name: '라리가',
    title: '라리가 하이라이트 스포 없이 보기 · 노스포스포츠',
    desc: '스페인 라리가 라운드별 하이라이트를 점수·승패 없이 보세요. 레알 마드리드·바르셀로나 경기도 결과 모르고 볼 수 있어요.',
    h1: '라리가 하이라이트, 결과 모르고 보기',
    keywords: ['라리가 하이라이트', '스페인 축구 하이라이트 스포 없이'],
  },
  nba: {
    leagueId: 'nba', name: 'NBA',
    title: 'NBA 하이라이트 스포 없이 보기 · 노스포스포츠',
    desc: 'NBA 하이라이트는 준비 중이에요. 한국에서 재생되는 공식 하이라이트를 찾고 있어요.',
    h1: 'NBA 하이라이트, 결과 모르고 보기',
    keywords: ['NBA 하이라이트', 'NBA 풀게임 하이라이트 스포 없이'],
  },
};

/** 메뉴·링크에 보여줄 리그 (준비 중인 리그 제외) */
export const LIVE_PAGES = Object.entries(LEAGUE_PAGES).filter(([, p]) => leagueById(p.leagueId)?.live);
