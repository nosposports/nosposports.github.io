import { useEffect, useState } from 'react';

/** 첫 화면에서 고른 종목. 첫 화면 본문과 오른쪽 칸(추천 읽을거리)이 같이 쓴다 */
export type SportKey = 'all' | 'soccer' | 'basketball' | 'baseball' | 'esports';
let current: SportKey = 'all';
const subs = new Set<(s: SportKey) => void>();

export function setSport(s: SportKey) {
  current = s;
  subs.forEach((f) => f(s));
}
export function useSport(): SportKey {
  const [s, set] = useState(current);
  useEffect(() => {
    subs.add(set);
    set(current);
    return () => void subs.delete(set);
  }, []);
  return s;
}
