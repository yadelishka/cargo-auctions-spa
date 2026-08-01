import type { ReactNode } from 'react';
import { Button } from './Button.component';

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="state state--empty">
      <div className="state__icon">∅</div>
      <p className="state__title">{title}</p>
      {hint ? <p className="state__hint">{hint}</p> : null}
    </div>
  );
}

export function ErrorState({ title, onRetry, children }: { title: string; onRetry?: () => void; children?: ReactNode }) {
  return (
    <div className="state state--error">
      <div className="state__icon">!</div>
      <p className="state__title">{title}</p>
      {children}
      {onRetry ? <Button variant="secondary" onClick={onRetry}>Повторить</Button> : null}
    </div>
  );
}
