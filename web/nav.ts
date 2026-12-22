/** 웹사이트 경로 이동 (#/ 없는 실제 주소). 링크·뒤로가기 모두 이 모듈을 거친다 */
/** pop: 브라우저 뒤로·앞으로 가기면 true, 링크·메뉴를 눌렀으면 false */
type Fn = (pop: boolean) => void;
const subs = new Set<Fn>();

export const currentPath = () => {
  const p = window.location.pathname.replace(/\/+$/, '').replace(/^\//, '');
  return p;
};

/** 주소 끝에 /를 붙인다. GitHub Pages가 /lck 를 /lck/ 로 넘기므로, 링크·canonical·sitemap을 모두 /로 끝나게 맞춘다 */
export function withSlash(to: string) {
  const [path, query] = (to.startsWith('/') ? to : `/${to}`).split('?');
  return (path.endsWith('/') ? path : `${path}/`) + (query === undefined ? '' : `?${query}`);
}
/** 검색엔진·공유용 전체 주소 */
export const siteUrl = (to: string) => `https://nospo.kr${encodeURI(withSlash(to))}`;

export function navigate(to: string, extra?: Record<string, unknown>) {
  const url = withSlash(to);
  if (url !== window.location.pathname + window.location.search) window.history.pushState({ route: url, ...extra }, '', url);
  else if (extra) window.history.replaceState({ ...(window.history.state ?? {}), ...extra }, '', url);
  subs.forEach((f) => f(false));
}

export function onRoute(f: Fn) {
  subs.add(f);
  const pop = () => f(true);
  window.addEventListener('popstate', pop);
  return () => {
    subs.delete(f);
    window.removeEventListener('popstate', pop);
  };
}

/** 예전 #/about 형태 주소로 들어오면 /about 으로 바꿔 준다 */
export function migrateHash() {
  const m = window.location.hash.match(/^#\/(\w+)/);
  if (m) window.history.replaceState(null, '', withSlash(m[1]));
}
