import { useEffect, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import './ExpandableCard.css';

export type CardTone = 'attack' | 'defense' | 'real' | 'log';

interface ExpandableCardProps {
  title: string;
  icon?: IconName;
  tone?: CardTone;
  className?: string;
  children: ReactNode;
}

export function ExpandableCard({ title, icon, tone, className = '', children }: ExpandableCardProps) {
  const toneClass = tone ? `tone-${tone}` : '';

  const heading = (
    <div className="card-title">
      {icon && (
        <span className="card-icon">
          <Icon name={icon} size={20} />
        </span>
      )}
      <h3>{title}</h3>
    </div>
  );

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const openFromClick = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a')) return;
    setOpen(true);
  };

  const openFromKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen(true);
    }
  };

  return (
    <>
      <section
        className={`card expandable ${toneClass} ${className}`}
        onClick={openFromClick}
        onKeyDown={openFromKey}
        role="button"
        tabIndex={0}
        title="Click to enlarge"
      >
        <div className="card-head">
          {heading}
          <span className="expand-icon" aria-hidden="true">
            ⤢
          </span>
        </div>
        {children}
      </section>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div
            className={`card modal ${toneClass} ${className}`}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e: MouseEvent<HTMLDivElement>) => e.stopPropagation()}
          >
            <div className="card-head">
              {heading}
              <button className="modal-close" onClick={() => setOpen(false)} aria-label="Close">
                ✕
              </button>
            </div>
            <div className="modal-body">{children}</div>
          </div>
        </div>
      )}
    </>
  );
}