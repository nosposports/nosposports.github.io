/** 흰 바탕 / 어두운 바탕. 기본은 어두운 바탕이고, 고른 값은 이 기기에 저장한다.
 *  처음 그릴 때 깜빡이지 않도록 index.html 머리에서도 같은 값을 먼저 적용한다. */
export type Theme = 'dark' | 'light';
const KEY = 'nospo.theme';

export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

export function setTheme(t: Theme) {
  if (t === 'light') document.documentElement.dataset.theme = 'light';
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* 저장 못 해도 이번 화면에는 적용 */
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#ffffff' : '#111214');
}
