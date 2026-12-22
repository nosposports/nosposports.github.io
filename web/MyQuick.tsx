import { useEffect, useState } from 'react';
import { leagueById } from '../src/data/catalog';
import { KEYS } from '../src/lib/storage';
import { LEAGUE_PAGES } from './leaguePages';
import { Link } from './Link';
import { teamName } from './matchPages';
import { leagueIcon } from './pages/Home';

const slugOf = (leagueId: string) => Object.keys(LEAGUE_PAGES).find((s) => LEAGUE_PAGES[s].leagueId === leagueId) ?? '';
const read = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEYS.favorites) ?? '[]');
  } catch {
    return [];
  }
};

/** 첫 화면 오른쪽: 고른 팀·리그. 체크를 끄면 '내 팀' 목록에서 빠지고, 다시 켜면 돌아온다 (새로고침 전까지 줄은 남겨 둔다) */
export function MyQuick() {
  const [items, setItems] = useState<string[]>([]);
  const [on, setOn] = useState<Set<string>>(new Set());
  useEffect(() => {
    const f = read();
    setItems(f);
    setOn(new Set(f));
  }, []);
  const label = (tok: string) => {
    if (tok.startsWith('L:')) {
      const id = tok.slice(2);
      return { name: `${leagueById(id)?.name ?? id} 전체`, icon: leagueIcon(slugOf(id)) };
    }
    return { name: teamName(tok), icon: leagueIcon(slugOf(tok.split('-')[0])) };
  };
  const toggle = (tok: string) => {
    const next = new Set(on);
    if (next.has(tok)) next.delete(tok);
    else next.add(tok);
    setOn(next);
    localStorage.setItem(KEYS.favorites, JSON.stringify(items.filter((t) => next.has(t))));
  };
  return (
    <div className="side-card my-quick">
      <strong>내 팀 빠른 필터</strong>
      {items.length ? (
        <ul>
          {items.map((t) => {
            const { name, icon } = label(t);
            return (
              <li key={t}>
                <label>
                  <input type="checkbox" checked={on.has(t)} onChange={() => toggle(t)} />
                  <span aria-hidden="true">{icon}</span> {name}
                </label>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>응원 팀을 고르면 그 팀 경기만 모아서 보여드려요.</p>
      )}
      <Link className="mq-edit" to="/?my=1">{items.length ? '+ 팀 추가 / 편집' : '+ 팀 고르기'}</Link>
    </div>
  );
}
