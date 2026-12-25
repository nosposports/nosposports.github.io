/**
 * 다시 들어올 이유: 지난번 방문 뒤 새로 올라온 경기(NEW)와 이미 본 경기(봤어요) 표시.
 * 모두 이 브라우저 localStorage에만 저장한다 (서버로 보내지 않음).
 */
import type { Row } from './rows';

const SEEN = 'nospo.seenRows'; // { at: 저장 시각, keys: 그때 화면에 있던 경기 }
const WATCHED = 'nospo.watched'; // 앱이 쓰는 시청 기록 { [matchId]: { sets, done } }
const REFRESH_H = 3; // 3시간 넘게 지나 다시 오면 '지난 방문'을 새로 잡는다

const read = <T,>(k: string, fb: T): T => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? '') as T;
  } catch {
    return fb;
  }
};

/** 지난 방문 뒤 새로 생긴 경기 key 목록. 처음 온 사람은 빈 목록 */
export function newSinceLastVisit(rows: Row[]): Set<string> {
  const prev = read<{ at: number; keys: string[] } | null>(SEEN, null);
  const keys = rows.map((r) => r.key);
  const fresh = prev ? new Set(keys.filter((k) => !prev.keys.includes(k))) : new Set<string>();
  try {
    // 이번 방문(탭) 동안은 새로고침해도 NEW가 남도록 sessionStorage에 같이 둔다
    const kept: string[] = JSON.parse(sessionStorage.getItem('nospo.fresh') ?? '[]');
    for (const k of kept) if (keys.includes(k)) fresh.add(k);
    sessionStorage.setItem('nospo.fresh', JSON.stringify([...fresh]));
    if (!prev || Date.now() - prev.at > REFRESH_H * 3600e3) {
      localStorage.setItem(SEEN, JSON.stringify({ at: Date.now(), keys: keys.slice(0, 300) }));
    }
  } catch {
    /* 저장 실패는 무시 */
  }
  return fresh;
}

/** 한 세트라도 끝까지 본 경기 id */
export function watchedIds(): Set<string> {
  const w = read<Record<string, { sets?: number[]; done?: boolean }>>(WATCHED, {});
  return new Set(Object.entries(w).filter(([, v]) => v?.done || (v?.sets?.length ?? 0) > 0).map(([k]) => k));
}
