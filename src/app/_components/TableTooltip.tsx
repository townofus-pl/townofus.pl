'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Render outside the scrolling table so neither its edges nor scrollbar clip the label. */
export default function TableTooltip({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const tooltip = useRef<HTMLSpanElement>(null);
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const [position, setPosition] = useState({ left: 0, top: 0 });
  useLayoutEffect(() => {
    if (!anchor || !tooltip.current) return;
    const { width, height } = tooltip.current.getBoundingClientRect();
    const gap = 8;
    const above = anchor.top - height - gap;
    setPosition({
      left: Math.max(gap, Math.min(anchor.left + anchor.width / 2 - width / 2, window.innerWidth - width - gap)),
      top: Math.max(gap, Math.min(above >= gap ? above : anchor.bottom + gap, window.innerHeight - height - gap)),
    });
  }, [anchor]);
  useEffect(() => {
    if (!anchor) return;
    const dismiss = () => setAnchor(null);
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') dismiss(); };
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('keydown', escape);
    };
  }, [anchor]);

  return <span className="inline-flex" tabIndex={0} aria-describedby={anchor ? id : undefined}
    onMouseEnter={event => setAnchor(event.currentTarget.getBoundingClientRect())}
    onMouseLeave={() => setAnchor(null)}
    onFocus={event => setAnchor(event.currentTarget.getBoundingClientRect())}
    onBlur={() => setAnchor(null)}>
    {children}
    {anchor && createPortal(<span ref={tooltip} id={id} role="tooltip"
      className="pointer-events-none fixed z-[100] max-w-[calc(100vw-1rem)] break-words rounded border border-gray-700 bg-black px-3 py-2 font-barlow text-xs text-white shadow-lg"
      style={{ left: position.left, top: position.top }}>{label}</span>, document.body)}
  </span>;
}
