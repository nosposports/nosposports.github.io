import type { MouseEvent, ReactNode } from 'react';
import { navigate, withSlash } from './nav';

export function Link({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
    window.scrollTo(0, 0);
  };
  return (
    <a href={withSlash(to)} className={className} onClick={onClick}>
      {children}
    </a>
  );
}
