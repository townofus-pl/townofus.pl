'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AvatarImageSized } from '@/app/dramaafera/_components/PodsumowanieClient/AvatarImage';
import { buildSeasonUrl } from '@/app/dramaafera/_utils/seasonHelpers';
import { convertNickToUrlSlug } from '@/app/dramaafera/_utils/gameUtils';

interface PlayerRankingRow {
    playerId: number;
    name: string;
    count: number;
    crewmate?: number;
    nonCrewmate?: number;
}

export default function PlayerRankingTable({ rows, label, seasonId, fractionDigits = 0, showCrewmateFraction = false }: {
    rows: PlayerRankingRow[];
    label: string;
    seasonId: number;
    fractionDigits?: number;
    showCrewmateFraction?: boolean;
}) {
    const container = useRef<HTMLDivElement>(null);
    const [columns, setColumns] = useState(1);

    useEffect(() => {
        if (!container.current) return;
        const observer = new ResizeObserver(([entry]) => {
            // Each group of rank, player and count columns needs 300px.
            setColumns(Math.max(1, Math.min(3, Math.floor(entry.contentRect.width / 300))));
        });
        observer.observe(container.current);
        return () => observer.disconnect();
    }, [showCrewmateFraction]);

    const visibleColumns = Math.max(1, Math.min(columns, rows.length));
    const playersPerColumn = Math.ceil(rows.length / visibleColumns);
    const groups = Array.from({ length: visibleColumns }, (_, column) => ({
        start: column * playersPerColumn,
        end: Math.min((column + 1) * playersPerColumn, rows.length),
    }));
    const rowCount = Math.ceil(rows.length / visibleColumns);
    return (
        <div ref={container}>
            <table aria-label={label} className="w-full table-fixed border-collapse border border-zinc-700 bg-zinc-800/80 text-sm">
                <thead>
                    <tr className="bg-zinc-900/80 font-bold text-yellow-400">
                        {groups.map((_, column) => (
                            <Fragment key={column}>
                                <th scope="col" className="w-10 border-l border-zinc-700 px-1 py-2">#</th>
                                <th scope="col" className="px-2 py-2 text-left">Gracz</th>
                                <th scope="col" className="w-24 px-2 py-2 text-center">{label}</th>

                            </Fragment>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {Array.from({ length: rowCount }, (_, rowIndex) => (
                        <tr key={rowIndex} className="border-b border-zinc-700">
                            {groups.map(({ start, end }, column) => {
                                const index = start + rowIndex;
                                const player = index < end ? rows[index] : null;
                                if (!player) return <td key={column} colSpan={3} className="border-l border-zinc-700" />;
                                return (
                                    <Fragment key={player.playerId}>
                                        <td className="h-10 border-l border-zinc-700 text-center font-bold text-yellow-300">{index + 1}</td>
                                        <th scope="row" className="px-2 py-1 text-left">
                                            <div className="flex min-w-0 items-center gap-2">
                                                <span className="shrink-0"><AvatarImageSized nickname={player.name} size={32} className="rounded-full border border-zinc-600" /></span>
                                                <Link href={buildSeasonUrl(`/user/${convertNickToUrlSlug(player.name)}`, seasonId)} title={player.name} className="truncate font-bold text-orange-300 transition-colors hover:text-orange-200">{player.name}</Link>
                                            </div>
                                        </th>
                                        <td title={showCrewmateFraction ? 'Jako Crewmate / wszystkie wygłosowania' : undefined} className="px-2 py-1 text-center font-bold tabular-nums">
                                            {showCrewmateFraction ? <><span className="text-role-crewmate">{player.crewmate ?? 0}</span>{' / '}{player.count}</> : player.count.toLocaleString('pl-PL', { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits })}
                                        </td>

                                    </Fragment>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
