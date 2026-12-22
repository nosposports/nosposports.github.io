import { LEAGUE_PAGES } from '../leaguePages';
import { Link } from '../Link';
import { STORIES, storyByRoute, type Story as StoryData } from '../stories';

const Item = ({ s }: { s: StoryData }) => (
  <li>
    <Link to={`/stories/${s.slug}`}>
      <b>{s.title}</b>
      <span>{s.desc}</span>
    </Link>
  </li>
);

/** 읽을거리 목록 */
export function Stories() {
  return (
    <div className="page article">
      <h1 className="title">읽을거리</h1>
      {[...new Set(STORIES.map((s) => s.tag))].map((t) => (
        <section key={t} className="st-group">
          <h2>{t}</h2>
          <ul className="st-list">
            {STORIES.filter((s) => s.tag === t).map((s) => <Item key={s.slug} s={s} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** 글 한 편 */
export function Story({ route }: { route: string }) {
  const s = storyByRoute(route);
  if (!s)
    return (
      <div className="page article">
        <h1 className="title">글을 찾지 못했어요</h1>
        <p><Link to="/stories">읽을거리</Link>에서 다른 글을 골라 보세요.</p>
      </div>
    );
  const lp = LEAGUE_PAGES[s.league];
  const others = STORIES.filter((x) => x.tag === s.tag && x !== s).slice(0, 4);
  return (
    <div className="page article">
      <article className="st">
        <header>
          <Link to="/stories">{s.tag}</Link>
          <h1>{s.title}</h1>
          <p>{s.desc}</p>
        </header>
        {s.body.map((b, i) => (
          <section key={i}>
            {b.h && <h2>{b.h}</h2>}
            {b.p?.map((t) => <p key={t}>{t}</p>)}
            {b.table && (
              <div className="st-table">
                <table>
                  <thead><tr>{b.table.head.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                  <tbody>{b.table.rows.map((r) => <tr key={r[0]}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
            {b.list && <ul>{b.list.map((t) => <li key={t}>{t}</li>)}</ul>}
          </section>
        ))}
        {s.note && (
          <section>
            <h2>운영자 한마디</h2>
            <p>{s.note}</p>
          </section>
        )}
        {lp && <p className="st-go"><Link to={`/${s.league}`}>{lp.name} 하이라이트 보러 가기</Link></p>}
      </article>
      {others.length > 0 && (
        <section className="st-group">
          <h2>{s.tag} 다른 글</h2>
          <ul className="st-list">{others.map((x) => <Item key={x.slug} s={x} />)}</ul>
        </section>
      )}
    </div>
  );
}
