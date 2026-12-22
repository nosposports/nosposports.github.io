/**
 * 미리 그린 화면에 함께 넣어 두는 데이터.
 * 앱은 화면을 처음부터 다시 그리므로, 이 데이터로 먼저 그려야 '불러오는 중'으로 깜빡이지 않는다.
 * 페이지를 처음 열 때 한 번만 읽는다 (앱이 화면을 지우기 전에).
 */
const SNAPS: Record<string, unknown> = {};
if (typeof document !== 'undefined')
  for (const el of document.querySelectorAll('script[id^="snap-"]')) {
    try {
      SNAPS[el.id.slice(5)] = JSON.parse(el.textContent || 'null');
    } catch {
      /* 깨진 데이터는 무시하고 새로 불러온다 */
    }
  }

export const readSnap = <T,>(id: string): T | null => (SNAPS[id] as T | undefined) ?? null;

export function Snap({ id, value }: { id: string; value: unknown }) {
  return (
    <script
      type="application/json"
      id={`snap-${id}`}
      dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replace(/</g, '\\u003c') }}
    />
  );
}
