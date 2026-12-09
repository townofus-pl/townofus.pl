'use client';

import { useEffect, useState } from 'react';
import { getGameSessionListForDisplay } from '../_actions/listaCweliActions';
import { CURRENT_SEASON } from '../_constants/seasons';
import type { ListaCweliDisplayEntry } from '../_services/gameSessionList/types';
import { AvatarImageFill } from './PodsumowanieClient/AvatarImage';
import ResultsDialog from './ResultsDialog';

export default function ListaCweliDialog({ lists, seasonId, onClose }: {
  lists: ListaCweliDisplayEntry[];
  seasonId: number;
  onClose: () => void;
}) {
  const [selectedId, setSelectedId] = useState(lists[0]?.id);
  const latestId = lists[0]?.id;
  const [latestList, setLatestList] = useState<ListaCweliDisplayEntry | null>(lists[0] ?? null);
  const list = selectedId === latestId ? latestList : lists.find(entry => entry.id === selectedId);

  useEffect(() => {
    if (seasonId !== CURRENT_SEASON || latestId === undefined || selectedId !== latestId) return;

    let active = true;
    const refresh = async () => {
      try {
        const updatedList = await getGameSessionListForDisplay(seasonId, latestId);
        if (active) setLatestList(updatedList);
      } catch (error) {
        console.error('Błąd odświeżania listy graczy:', error);
      }
    };

    void refresh();
    const interval = setInterval(refresh, 300000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [latestId, seasonId, selectedId]);

  return (
    <ResultsDialog title="Lista cweli" onClose={onClose} wide>
      <div className="space-y-4 p-4 sm:p-6">
        {lists.length > 1 && (
          <label className="flex flex-wrap items-center gap-2 text-sm text-zinc-300">
            Data listy
            <select
              value={selectedId}
              onChange={event => setSelectedId(Number(event.target.value))}
              className="rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-2 text-white"
            >
              {lists.map(entry => <option key={entry.id} value={entry.id}>{entry.displayDate}</option>)}
            </select>
          </label>
        )}
        {list && list.players.length > 0 ? (
          <>
            <p className="text-sm text-zinc-400">
              {lists.length === 1 && `${list.displayDate} · `}Liczba graczy: {list.players.length}
            </p>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {list.players.map(player => (
                <li key={player.name} className="flex min-w-0 flex-col items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/50 p-3">
                  <div className="relative h-16 w-16">
                    <AvatarImageFill nickname={player.name} className="rounded-lg object-cover" />
                  </div>
                  <p className="break-all text-center text-sm font-semibold">
                    {player.name} ({player.eloRanking ?? 2000})
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-zinc-300">Brak dostępnej listy graczy.</p>
        )}
      </div>
    </ResultsDialog>
  );
}
