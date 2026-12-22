import { useCallback, useEffect, useRef, useState } from 'react';
import { closeView, graniteEvent } from '@apps-in-toss/web-framework';
import type { Match } from './lib/types';
import { RECENT_ROUND, fetchAllMatches, fetchMatches, withinDays } from './lib/api';
import { splitSelection } from './data/catalog';
import { KEYS, loadJSON, saveJSON } from './lib/storage';
import { runBackHandler } from './lib/back';
import { isAdReady, preloadAd } from './lib/ads';
import { initAdFree } from './lib/adfree';
import { IS_WEB } from './lib/env';
import { Onboarding } from './screens/Onboarding';
import { MatchList } from './screens/MatchList';
import { MatchDetail } from './screens/MatchDetail';
import { Home } from '../web/pages/Home';
import { navigate, onRoute } from '../web/nav';

export type WatchedMap = Record<string, { sets: number[]; done: boolean }>;

type Screen = { name: 'loading' } | { name: 'home' } | { name: 'onboarding'; fromList?: boolean } | { name: 'list' } | { name: 'detail'; match: Match };

/** 주소의 ?r=대회·라운드 (예: 프리미어리그 10R) — 그 라운드 전체 경기만 보기 */
const getRound = () => {
  try {
    return new URLSearchParams(window.location.search).get('r');
  } catch {
    return null;
  }
};

/** 웹사이트: /?my=1 = 내 팀 경기 목록, /?r= = 라운드 보기, 그냥 / = 포털 첫 화면 */
const isMine = () => new URLSearchParams(window.location.search).has('my');

export default function App() {
  // 웹사이트 첫 화면은 저장된 선택과 상관없으므로 바로 그린다 (미리 그린 화면이 '불러오는 중'으로 깜빡이지 않게)
  const [screen, setScreen] = useState<Screen>(() =>
    IS_WEB && window.location.pathname === '/' && !getRound() && !isMine() ? { name: 'home' } : { name: 'loading' },
  );
  const [round, setRound] = useState<string | null>(getRound);
  useEffect(() => {
    const f = () => setRound(getRound());
    // 오른쪽 '방금 올라온 하이라이트' 등에서 대회·라운드를 고르면, 경기 화면에 있더라도 그 목록으로 이동
    const pick = () => {
      setRound(getRound());
      setScreen({ name: 'list' });
    };
    window.addEventListener('popstate', f);
    window.addEventListener('nospo-round', pick);
    return () => {
      window.removeEventListener('popstate', f);
      window.removeEventListener('nospo-round', pick);
    };
  }, []);
  useEffect(() => {
    if (round) setScreen((s) => (s.name === 'loading' || s.name === 'home' || s.name === 'onboarding' ? { name: 'list' } : s));
  }, [round]);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [watched, setWatched] = useState<WatchedMap>({});
  const [positions, setPositions] = useState<Record<string, number>>({});
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [error, setError] = useState(false);

  // 저장된 상태 불러오기
  useEffect(() => {
    (async () => {
      const [fav, w, pos] = await Promise.all([
        loadJSON<string[]>(KEYS.favorites, []),
        loadJSON<WatchedMap>(KEYS.watched, {}),
        loadJSON<Record<string, number>>(KEYS.positions, {}),
      ]);
      setFavorites(fav);
      setWatched(w);
      setPositions(pos);
      setScreen(!IS_WEB ? { name: 'onboarding' } : getRound() || (isMine() && fav.length) ? { name: 'list' } : isMine() ? { name: 'onboarding' } : { name: 'home' });
    })();
  }, []);

  const load = useCallback(async (teams: string[], r: string | null) => {
    setError(false);
    setMatches(null);
    try {
      if (r) {
        const all = await fetchAllMatches();
        setMatches(
          all
            .filter((m) => (r === RECENT_ROUND ? withinDays(m.date, 2) : m.league === r))
            .sort((a, b) => b.date.localeCompare(a.date)),
        );
      } else setMatches(await fetchMatches(teams));
    } catch (e) {
      console.error('[nospo] fetchMatches', e);
      setError(true);
    }
  }, []);

  useEffect(() => {
    if (screen.name === 'list') load(favorites, round);
  }, [screen.name, favorites, round, load]);

  const markWatched = (matchId: string, setNo: number, matchDone: boolean) => {
    setWatched((prev) => {
      const cur = prev[matchId] ?? { sets: [], done: false };
      const next: WatchedMap = {
        ...prev,
        [matchId]: {
          sets: cur.sets.includes(setNo) ? cur.sets : [...cur.sets, setNo],
          done: cur.done || matchDone,
        },
      };
      saveJSON(KEYS.watched, next);
      return next;
    });
  };

  // 위치 저장은 자주 일어나므로 메모리에 두고 묶어서 저장
  const posRef = useRef(positions);
  posRef.current = positions;
  const savePosition = (key: string, seconds: number) => {
    const next = { ...posRef.current };
    if (seconds > 3) next[key] = Math.floor(seconds);
    else delete next[key];
    posRef.current = next;
    setPositions(next);
    saveJSON(KEYS.positions, next);
  };

  // 인앱 광고: 앱 시작 때 미리 불러오고, 경기마다 첫 재생에 한 번만
  const [adReady, setAdReady] = useState(false);
  const [adShownFor, setAdShownFor] = useState<string[]>([]);
  useEffect(() => {
    initAdFree();
    preloadAd();
    const t = window.setInterval(() => setAdReady(isAdReady()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const adFor = (matchId: string) => adReady && !adShownFor.includes(matchId);

  // 체크리스트 6·14·28: 토스 상단 뒤로가기·안드로이드 백버튼
  // 상세 → 목록, 팀 편집(목록에서 진입) → 목록, 첫 화면 → 미니앱 종료
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const hasFavRef = useRef(favorites.length > 0);
  hasFavRef.current = favorites.length > 0;
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = graniteEvent.addEventListener('backEvent', {
        onEvent: () => {
          if (runBackHandler()) return; // 전체화면 등 화면 안 상태를 먼저 닫기
          const cur = screenRef.current.name;
          const s = screenRef.current;
          if (cur === 'detail' || (s.name === 'onboarding' && s.fromList)) {
            setScreen({ name: 'list' });
          } else {
            closeView().catch(() => undefined);
          }
        },
        onError: (e) => console.warn('[nospo] backEvent', e),
      });
    } catch {
      /* 토스 앱 밖(로컬 브라우저)에서는 지원되지 않음 */
    }
    return () => unsubscribe?.();
  }, []);

  // 웹사이트: 주소가 바뀌면 화면을 맞춘다. 위 backEvent보다 나중에 등록해야 첫 화면으로 돌아갈 때 이 결과가 남는다
  useEffect(() => {
    if (!IS_WEB) return;
    return onRoute((pop) => {
      if (window.location.pathname !== '/') return;
      const s = screenRef.current;
      const r = getRound();
      if (!r && !isMine()) setScreen({ name: 'home' });
      // 경기·편집 화면에서 뒤로 가기는 backEvent가 목록으로 돌린다. 메뉴의 '내 팀'을 누른 경우는 여기서 목록으로
      else if (pop && (s.name === 'detail' || (s.name === 'onboarding' && s.fromList))) return;
      else setScreen(r || hasFavRef.current ? { name: 'list' } : { name: 'onboarding' });
      setRound(r);
    });
  }, []);

  // 웹사이트: 상세·편집 화면에 들어갈 때 브라우저 기록을 하나 쌓아 브라우저 뒤로가기로 목록에 돌아오게 한다
  const canBack = screen.name === 'detail' || (screen.name === 'onboarding' && !!screen.fromList);
  useEffect(() => {
    if (!IS_WEB) return;
    window.scrollTo(0, 0);
    if (canBack) window.history.pushState({ nospo: 1 }, '', window.location.href);
  }, [screen, canBack]);
  const webBack = IS_WEB && canBack && (
    <div className="web-back">
      <button className="text-btn back" onClick={() => window.history.back()}>
        ‹ 목록으로
      </button>
    </div>
  );

  if (screen.name === 'loading') return <div className="page empty">불러오는 중…</div>;

  if (screen.name === 'home') return <Home />;

  if (screen.name === 'onboarding')
    return (
      <>
      {webBack}
      <Onboarding
        initial={favorites}
        onDone={(teams) => {
          setFavorites(teams);
          saveJSON(KEYS.favorites, teams);
          if (IS_WEB && screen.fromList) window.history.back();
          else setScreen({ name: 'list' });
        }}
      />
      </>
    );

  if (screen.name === 'detail')
    return (
      <>
      {webBack}
      <MatchDetail
        match={screen.match}
        watched={watched}
        positions={positions}
        autoStart
        adAvailable={adFor(screen.match.matchId)}
        onAdShown={() => setAdShownFor((p) => [...p, screen.match.matchId])}
        onBack={() => setScreen({ name: 'list' })}
        onSetWatched={markWatched}
        onPosition={savePosition}
      />
      </>
    );

  return (
    <MatchList
      matches={matches}
      error={error}
      watched={watched}
      adFor={adFor}
      onOpen={(m) => setScreen({ name: 'detail', match: m })}
      leagues={splitSelection(favorites).leagues}
      onEditTeams={() => setScreen({ name: 'onboarding', fromList: true })}
      onRetry={() => load(favorites, round)}
      round={round}
      onClearRound={() => {
        navigate('/?my=1'); // 아직 리그를 안 고른 사람은 선택 화면이 나온다
      }}
    />
  );
}
