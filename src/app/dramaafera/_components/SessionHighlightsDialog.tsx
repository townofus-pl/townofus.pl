'use client';

import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { SessionSummary } from '../_services/season/getSessionSummaryByDate';
import { sessionHighlights } from '../_utils/sessionHighlights';
import { buildSeasonUrl } from '../_utils/seasonHelpers';
import { getRoleColor, getRoleIconPath } from '../_utils/gameUtils';
import { AvatarImageSized } from './PodsumowanieClient/AvatarImage';

const number = (value: number) => value.toLocaleString('pl-PL', { maximumFractionDigits: 2 });
const percent = (value: number, total: number) => total > 0
  ? `${(100 * value / total).toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%` : '—';
function time(seconds: number) {
  const rounded = Math.round(seconds);
  const hours = Math.floor(rounded / 3600);
  return `${hours ? `${hours} h ` : ''}${Math.floor((rounded % 3600) / 60)} min ${rounded % 60} s`;
}

function Mentions({ title, description, items }: { title: string; description: string; items: ReactNode[] }) {
  return <section className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-4 sm:p-5">
    <h4 className="font-barlow font-bold text-xl text-yellow-300">{title}</h4>
    <p className="mt-1 text-sm text-zinc-400">{description}</p>
    {items.length ? <ul className="mt-4 space-y-2">{items.map((item, index) => <li key={index} className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-zinc-950/30 px-3 py-2">{item}</li>)}</ul>
      : <p className="mt-4 text-zinc-400">Brak wyróżnień w tej sesji.</p>}
  </section>;
}

export default function SessionHighlightsDialog({ session, seasonId, onClose }: {
  session: SessionSummary; seasonId: number; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stats = useMemo(() => sessionHighlights(session.detailedGames, seasonId), [session.detailedGames, seasonId]);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { element?.close(); document.body.style.overflow = previousOverflow; };
  }, []);
  const rounds = (indices: number[]) => <span className="text-sm text-zinc-400"> [gry: {indices.map((round, index) => {
    const game = session.games[round - 1];
    return <span key={round}>{index > 0 && ', '}{game ? <Link className="text-yellow-300 underline hover:text-yellow-100"
      href={buildSeasonUrl(`/historia-gier/${session.date}/${game.id}`, seasonId)}>#{round}</Link> : `#${round}`}</span>;
  })}]</span>;
  const { totals, playerCounts, durations, survivedRounds } = stats;
  const player = (name: string) => <span className="inline-flex min-w-0 items-center gap-2">
    <AvatarImageSized key={name} nickname={name} size={28} className="h-7 w-7 shrink-0 rounded-full border border-zinc-600 object-cover" />
    <strong className="break-words text-orange-300">{name}</strong>
  </span>;
  const role = (label: string, round: number, name: string) => {
    const participant = session.detailedGames[round - 1]?.detailedStats.playersData.find(p => p.nickname === name);
    const roleName = participant?.roleHistory?.at(-1) || participant?.role || label;
    return <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: getRoleColor(roleName, seasonId) }}>
      <Image src={getRoleIconPath(roleName, seasonId)} alt="" width={28} height={28} className="h-7 w-7 shrink-0 object-contain" />
      {label}
    </span>;
  };
  const metrics = (values: { label: string; value: ReactNode }[]) => <dl className="mt-4 grid grid-cols-2 gap-3">
    {values.map(({ label, value }) => <div key={label} className="rounded-lg bg-zinc-950/50 p-3">
      <dt className="text-xs text-zinc-400">{label}</dt><dd className="mt-1 font-semibold text-white">{value}</dd>
    </div>)}
  </dl>;

  return <dialog ref={dialog} onCancel={onClose} aria-labelledby="session-highlights-title"
    className="m-auto max-h-[90dvh] w-[calc(100%-1rem)] max-w-4xl overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-900 p-0 text-white font-barlow backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }}>
    <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-zinc-700 bg-zinc-900 p-4 sm:p-6">
      <div><p className="mb-1 text-sm text-zinc-400">Ciekawe statystyki · {session.displayDate}</p>
        <h2 id="session-highlights-title" className="font-barlow font-bold text-xl text-yellow-300 sm:text-3xl">AMONG US RANKED - HONORABLE MENTIONS</h2></div>
      <button type="button" autoFocus onClick={onClose} aria-label="Zamknij statystyki"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-600 text-2xl hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400">×</button>
    </header>
    <div className="space-y-6 p-4 sm:p-6">
      {stats.missingGames > 0 && <p role="status" className="rounded-lg border border-amber-700 bg-amber-950/40 p-3 text-amber-200">Brakuje danych {stats.missingGames} gier. Statystyki są niepełne; serie nie są łączone przez brakujące gry.</p>}
      <section className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-4 sm:p-5">
        <h3 className="font-barlow font-bold text-2xl">Szybka statystyka</h3>
        <ul className="mt-4 space-y-3">
          <li><strong className="text-cyan-300">{totals.unknownTasks ? '—' : percent(totals.tasks, totals.availableTasks)}</strong> ukończonych tasków ({number(totals.tasks)} / {totals.unknownTasks ? 'brak pełnych danych' : number(totals.availableTasks)})</li>
          <li><strong className="text-red-300">{number(totals.correctKills + totals.incorrectKills)} killi</strong> — {number(totals.correctKills)} poprawnie, {number(totals.incorrectKills)} niepoprawnie</li>
          <li><strong className="text-purple-300">{number(totals.correctGuesses + totals.incorrectGuesses)} guessów</strong> — {number(totals.correctGuesses)} poprawnie, {number(totals.incorrectGuesses)} niepoprawnie</li>
        </ul>
        <p className="mt-3 text-sm text-zinc-400">Taski wszystkich graczy z gier rozpoczętych jako Crewmate. Kille obejmują strzały Deputy’ego i egzekucje Jailora; guessy są liczone osobno.</p>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-zinc-700 p-4"><h3 className="font-barlow font-bold text-2xl">Gracze</h3>
          {metrics([{ label: 'MIN · w grze', value: playerCounts?.min ?? '—' }, { label: 'MAX · w grze', value: playerCounts?.max ?? '—' },
            { label: 'MAX OVR · unikatowi w sesji', value: stats.uniquePlayers }, { label: 'AVE · w grze', value: playerCounts ? number(playerCounts.average) : '—' }])}</section>
        <section className="rounded-xl border border-zinc-700 p-4"><h3 className="font-barlow font-bold text-2xl">Czas trwania rund</h3>
          {metrics([{ label: 'MIN', value: durations ? time(durations.min) : '—' }, { label: 'MAX', value: durations ? time(durations.max) : '—' },
            { label: 'AVE', value: durations ? time(durations.average) : '—' }, { label: 'TOTAL', value: durations ? `${time(durations.total)} (${percent(durations.total, 4 * 3600)} z 4 h)` : '—' }])}
          {stats.missingDurations > 0 && <p className="mt-2 text-sm text-amber-200">Brak poprawnego czasu dla {stats.missingDurations} gier.</p>}</section>
      </div>
      <section className="rounded-xl border border-zinc-700 p-4"><h3 className="font-barlow font-bold text-2xl">Przeżyte rundy / meetingi w grze</h3>
        <p className="mt-2 text-sm text-zinc-400">Maksimum dla gry to największa zapisana liczba przeżytych rund wśród jej graczy.</p>
        {metrics([{ label: 'MIN · maksimum w grze', value: survivedRounds?.min ?? '—' }, { label: 'MAX · maksimum w grze', value: survivedRounds?.max ?? '—' },
          { label: 'TOTAL MAX · suma maksimów', value: survivedRounds?.total ?? '—' }, { label: 'AVE · średnia maksimów', value: survivedRounds ? number(survivedRounds.average) : '—' }])}</section>
      <h3 className="font-barlow font-bold text-center text-3xl text-yellow-300">榮譽獎</h3>
      <Mentions title="HONORABLE MENTIONS - WIN STREAK" description="Wszystkie serie co najmniej 3 wygranych z rzędu. Nieobecności nie przerywają serii."
        items={stats.streaks.map(p => <>{player(p.name)}<span>- {p.rounds.length}W</span>{rounds(p.rounds)}</>)} />
      <Mentions title="HONORABLE MENTIONS - SOLO WINS" description="Wygrane neutrali / ról solowych oraz gracza, który był jedynym impostorem od początku gry. Wampiry pokazujemy razem."
        items={stats.soloWins.map(p => <>{p.names.map((name, index) => <span key={name} className="inline-flex items-center gap-2">
          {index > 0 && <span className="text-zinc-400">&amp;</span>}{player(name)}
        </span>)}<span>-</span>{role(p.role, p.round, p.names[0])}{rounds([p.round])}</>)} />
      <Mentions title="HONORABLE MENTIONS - PENTA KILL PLUS" description="Co najmniej 5 killi w jednej grze."
        items={stats.pentaKills.map(p => <>{player(p.name)}<span>- {p.kills} killi -</span>{role(p.role, p.round, p.name)}{rounds([p.round])}</>)} />
      <Mentions title="HONORABLE MENTIONS - 10k+" description="Co najmniej 10 killi w całej sesji."
        items={stats.tenKills.map(p => <>{player(p.name)}<span>- {p.correctKills + p.incorrectKills} killi ({p.correctKills} poprawnie, {p.incorrectKills} niepoprawnie)</span></>)} />
      <Mentions title="HONORABLE MENTIONS - % COMPLETED TASKS (TOP5)" description="Taski z gier rozpoczętych jako Crewmate. Kolejność według procentu, przy remisie według liczby ukończonych tasków. Bez pełnego mianownika gracz nie trafia do TOP5."
        items={stats.tasks.map(p => <>{player(p.name)}<span>- {percent(p.tasks, p.availableTasks)} ({p.tasks} / {p.availableTasks})</span></>)} />
      <Mentions title="HONORABLE MENTIONS - CORRECT GUESSES" description="Wszystkie poprawne guessy w sesji."
        items={stats.guesses.map(p => <>{player(p.name)}<span>+{p.correctGuesses}</span></>)} />
      <Mentions title="HONORABLE MENTIONS - MOST SURVIVED ROUNDS (TOP5)" description="Suma faktycznie przeżytych rund gracza w całej sesji."
        items={stats.survivors.map(p => <>{player(p.name)}<span>- {p.survived} przeżytych rund</span></>)} />
    </div>
  </dialog>;
}
