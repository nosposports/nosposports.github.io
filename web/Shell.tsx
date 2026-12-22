import { useEffect, useState } from 'react';
import App from '../src/App';
import { AdSlot } from './AdSlot';
import { InstallBar } from './InstallBar';
import { SideInfo } from './SideInfo';
import { Link } from './Link';
import { Search } from './Search';
import { type Theme, getTheme, setTheme } from './theme';
import { currentPath, migrateHash, onRoute, siteUrl } from './nav';
import { isStory, setRobots } from './seo';
import { STORIES } from './stories';
import { Guide } from './pages/Guide';
import { Leagues } from './pages/Leagues';
import { Teams } from './pages/Teams';
import { Faq } from './pages/Faq';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Privacy } from './pages/Privacy';
import { LeaguePage } from './pages/LeaguePage';
import { LEAGUE_PAGES, LIVE_PAGES } from './leaguePages';
import { MatchPage } from './pages/MatchPage';
import { Stories, Story } from './pages/Stories';

const NAV = [
  { path: '/', label: '홈' },
  { path: '/?my=1', label: '내 팀' },
  ...LIVE_PAGES.map(([slug, p]) => ({ path: `/${slug}`, label: p.name })),
  { path: '/stories', label: '읽을거리' },
];

export const PAGES: Record<string, { title: string; desc: string }> = {
  '': {
    title: '노스포스포츠 NOSPO — 결과 스포일러 없이 보는 스포츠 하이라이트',
    desc: 'LCK·KBO·KBL·K리그·프리미어리그·라리가 공식 하이라이트를 점수와 승패를 숨긴 채 볼 수 있는 무스포일러 하이라이트 사이트.',
  },
  stories: { title: '읽을거리 · 노스포스포츠', desc: '라이벌 이야기, 처음 보는 사람을 위한 안내, 결과 모르고 보는 요령. 경기 결과 없이 읽는 짧은 글이에요.' },
  leagues: { title: '리그 안내 · 노스포스포츠', desc: '노스포스포츠에서 볼 수 있는 리그와 리그별 경기 방식, 결과 모르고 보는 요령.' },
  teams: { title: '팀 소개 · 노스포스포츠', desc: 'LCK·KBO·KBL 팀과 연고지. 응원 팀을 골라 그 팀 경기만 스포 없이 보세요.' },
  guide: { title: '노스포 가이드 · 노스포스포츠', desc: '경기를 놓쳤을 때 결과를 모른 채 하이라이트를 즐기는 방법.' },
  faq: { title: '자주 묻는 질문 · 노스포스포츠', desc: '노스포스포츠 이용 방법과 하이라이트 업데이트, 광고에 대한 질문과 답.' },
  about: { title: '소개 · 노스포스포츠', desc: '"결과 모르고 보고 싶다"는 마음으로 만든 무스포일러 하이라이트 모음.' },
  contact: { title: '문의 · 노스포스포츠', desc: '오류 제보, 리그 추가 요청, 저작권 관련 요청은 이메일로 보내 주세요.' },
  privacy: { title: '개인정보처리방침 · 노스포스포츠', desc: '노스포스포츠 개인정보처리방침.' },
  ...Object.fromEntries(STORIES.map((s) => [`stories/${s.slug}`, { title: `${s.title} · 노스포스포츠`, desc: s.desc }])),
  ...Object.fromEntries(Object.entries(LEAGUE_PAGES).map(([k, v]) => [k, { title: v.title, desc: v.desc }])),
};

function setMeta(route: string) {
  const p = PAGES[route] ?? PAGES[''];
  document.title = p.title;
  const set = (sel: string, attr: string, val: string) => {
    let el = document.head.querySelector(sel) as HTMLMetaElement | HTMLLinkElement | null;
    if (!el) {
      const [tag, rest] = sel.split('[');
      el = document.createElement(tag) as HTMLMetaElement;
      const [k, v] = rest.replace(']', '').split('=');
      el.setAttribute(k, v.replace(/"/g, ''));
      document.head.appendChild(el);
    }
    el.setAttribute(attr, val);
  };
  const url = siteUrl(route);
  set('meta[name="description"]', 'content', p.desc);
  set('meta[property="og:title"]', 'content', p.title);
  set('meta[property="og:description"]', 'content', p.desc);
  set('meta[property="og:url"]', 'content', url);
  set('link[rel="canonical"]', 'href', url);
}

/** 흰 바탕 ↔ 어두운 바탕 */
function ThemeButton() {
  const [t, setT] = useState<Theme>('dark');
  useEffect(() => setT(getTheme()), []);
  const next: Theme = t === 'light' ? 'dark' : 'light';
  return (
    <button
      className="theme-btn"
      onClick={() => {
        setTheme(next);
        setT(next);
      }}
      aria-label={next === 'light' ? '흰 화면으로 바꾸기' : '어두운 화면으로 바꾸기'}
      title={next === 'light' ? '흰 화면으로 바꾸기' : '어두운 화면으로 바꾸기'}
    >
      {t === 'light' ? (
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 12.5A7 7 0 017.5 4a7 7 0 108.5 8.5z" /></svg>
      ) : (
        <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.6" /><path d="M10 1.5v2.2M10 16.3v2.2M1.5 10h2.2M16.3 10h2.2M4 4l1.6 1.6M14.4 14.4L16 16M4 16l1.6-1.6M14.4 5.6L16 4" /></svg>
      )}
      <span>{t === 'light' ? '어둡게' : '밝게'}</span>
    </button>
  );
}

export function Shell() {
  const [route, setRoute] = useState(() => {
    migrateHash();
    return currentPath();
  });
  const [mine, setMine] = useState(() => window.location.search.startsWith('?my'));
  useEffect(
    () =>
      onRoute(() => {
        setRoute(currentPath());
        setMine(window.location.search.startsWith('?my'));
      }),
    [],
  );
  useEffect(() => {
    setRobots(route);
    if (!route.includes('/') || isStory(route)) setMeta(route); // 경기별 페이지는 MatchPage가 직접 설정
    if (route) window.scrollTo(0, 0);
  }, [route]);

  // 경기·글 페이지에서는 속한 리그·읽을거리 메뉴를 켠다
  const active = route ? `/${route.split('/')[0]}` : mine ? '/?my=1' : '/';

  // 좁은 화면에서 지금 메뉴가 가려지지 않게 메뉴 줄만 옆으로 민다
  useEffect(() => {
    const on = document.querySelector<HTMLElement>('.site-nav .on');
    if (on?.parentElement) on.parentElement.scrollLeft = on.offsetLeft - 80;
  }, [active]);

  const page =
    route === 'stories' ? <Stories /> :
    isStory(route) ? <Story key={route} route={route} /> :
    route === 'leagues' ? <Leagues /> :
    route === 'teams' ? <Teams /> :
    route === 'guide' ? <Guide /> :
    route === 'faq' ? <Faq /> :
    route === 'about' ? <About /> :
    route === 'contact' ? <Contact /> :
    route === 'privacy' ? <Privacy /> :
    LEAGUE_PAGES[route] ? <LeaguePage key={route} slug={route} /> :
    LEAGUE_PAGES[route.split('/')[0]] && route.includes('/') ? <MatchPage key={route} route={route} /> : <App />;

  return (
    <div className="site">
      <header className="site-head">
        <div className="head-in">
          <Link className="brand" to="/">
            <img src="/logo.png" alt="" width={28} height={28} />
            <span>노스포스포츠</span>
          </Link>
          <nav className="site-nav" aria-label="메뉴">
            {NAV.map((r) => (
              <Link key={r.path} to={r.path} className={r.path === active ? 'on' : ''}>
                {r.label}
              </Link>
            ))}
          </nav>
          <div className="head-tools">
            <Search />
            <ThemeButton />
          </div>
        </div>
      </header>

      <div className="site-body">
        <aside className="side left">
          <AdSlot where="left" />
        </aside>

        <main className="site-main">{page}</main>

        <aside className="side right">
          <AdSlot where="right" />
          <SideInfo key={route} route={route} home={!route && !mine && !new URLSearchParams(window.location.search).has('r')} />
        </aside>
      </div>

      <div className="bottom-ad">
        <AdSlot where="bottom" />
      </div>

      <InstallBar />

      <footer className="site-foot">
        <p>
          노스포스포츠는 각 리그·중계사의 공식 유튜브 하이라이트를 유튜브 플레이어로 그대로 보여주는 비공식 서비스예요.
          영상의 저작권은 각 권리자에게 있어요.
        </p>
        <p className="foot-leagues">
          {LIVE_PAGES.map(([k, v], i) => (
            <span key={k}>
              {i > 0 && ' · '}
              <Link to={`/${k}`}>{v.name} 하이라이트</Link>
            </span>
          ))}
        </p>
        <p>
          <Link to="/leagues">리그 안내</Link> · <Link to="/teams">팀 소개</Link> · <Link to="/guide">노스포 가이드</Link> · <Link to="/faq">자주 묻는 질문</Link>
        </p>
        <p>
          <Link to="/about">소개</Link> · <Link to="/contact">문의</Link> · <Link to="/privacy">개인정보처리방침</Link> ·{' '}
          <a href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube 서비스 약관</a>
        </p>
      </footer>
    </div>
  );
}
