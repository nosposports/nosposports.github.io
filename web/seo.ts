/** 검색 노출 설정 */

/**
 * 경기별 페이지를 검색에 노출할지. 애드센스 '가치가 별로 없는 콘텐츠' 거절 때문에 승인 전까지 끈다.
 * 바꿀 때 scripts-prerender.mjs의 INDEX_MATCHES도 같이 바꾼다.
 */
export const INDEX_MATCHES = false;
/** 아직 볼 영상이 없는 페이지 */
const NOINDEX_PAGES = new Set(['nba']);

export const isStory = (route: string) => route.startsWith('stories/');

export function setRobots(route: string) {
  const isMatch = route.includes('/') && !isStory(route);
  const hide = NOINDEX_PAGES.has(route) || (isMatch && !INDEX_MATCHES);
  let el = document.head.querySelector('meta[name="robots"]');
  if (!hide) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', 'robots');
    document.head.appendChild(el);
  }
  el.setAttribute('content', 'noindex,follow');
}
