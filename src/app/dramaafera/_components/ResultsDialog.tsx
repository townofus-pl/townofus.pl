'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export default function ResultsDialog({ title, subtitle, children, onClose, wide = false }: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { element?.close(); document.body.style.overflow = previousOverflow; };
  }, []);
  return <dialog ref={dialog} onCancel={onClose} aria-labelledby="results-dialog-title"
    className={`m-auto max-h-[90dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-900 p-0 text-white font-barlow backdrop:bg-black/75 backdrop:backdrop-blur-sm ${wide ? 'max-w-7xl' : 'max-w-4xl'}`}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }}>
    <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-zinc-700 bg-zinc-900 p-4 sm:p-6">
      <div>
        {subtitle && <p className="mb-1 text-sm text-zinc-400">{subtitle}</p>}
        <h2 id="results-dialog-title" className="font-barlow font-bold text-xl text-yellow-300 sm:text-3xl">{title}</h2>
      </div>
      <button type="button" autoFocus onClick={onClose} aria-label="Zamknij okno"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-600 text-2xl hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400">×</button>
    </header>
    {children}
  </dialog>;
}
