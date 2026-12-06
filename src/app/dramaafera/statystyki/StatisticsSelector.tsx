'use client';

import { useState } from 'react';
import PlayerStatsCard from '@/app/dramaafera/_components/PlayerStatsCard';
import Link from 'next/link';
import { buildSeasonUrl } from '@/app/dramaafera/_utils/seasonHelpers';
import type { StatisticSummary } from '@/app/dramaafera/_services/season/_summarizeStatistics';
import type { PlayerCountStatistics } from '@/app/dramaafera/_services/season/getSessionPlayerCounts';
import type { FactionWins } from '@/app/dramaafera/_services/season/getFactionWins';
import type { DurationStatistics } from '@/app/dramaafera/_services/season/getDurationStatistics';
import type { PlayerKills } from '@/app/dramaafera/_services/season/getPlayerKills';
import type { PlayerGuesses } from '@/app/dramaafera/_services/season/getPlayerGuesses';
import type { AveragePlayerRanking } from '@/app/dramaafera/_services/season/getAveragePlayerRanking';
import type { PlayerCorrectlyGuessed } from '@/app/dramaafera/_services/season/getPlayersCorrectlyGuessed';
import type { PlayerVotedOut } from '@/app/dramaafera/_services/season/getPlayersVotedOut';
import PlayerRankingTable from './PlayerRankingTable';
import type { TopPerformance } from '@/app/dramaafera/_services/season/getTopPerformances';
import { AvatarImageSized } from '@/app/dramaafera/_components/PodsumowanieClient/AvatarImage';
import type { PlayerStreaks } from '@/app/dramaafera/_services/season/getPlayerStreaks';
import { convertNickToUrlSlug } from '@/app/dramaafera/_utils/gameUtils';

const STATISTICS = ['Liczba Graczy', 'Frakcje', 'Czas trwania rund', 'Kille', 'Guessy', 'Razy poprawnie zguessowany', 'Razy wygłosowany', 'Średni ranking', 'Serie zwycięstw i porażek', 'Najlepsze 5 gier'] as const;
type Statistic = typeof STATISTICS[number];

function formatSeconds(value: number): string {
    const seconds = Math.round(value);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds % 3600 / 60);
    return `${hours > 0 ? `${hours} godz. ` : ''}${minutes} min ${seconds % 60} s`;
}

function statisticValue(summary: StatisticSummary | null, key: 'minimum' | 'maximum' | 'average', seasonId: number, format: (value: number) => string) {
    if (!summary) return '—';
    const label = format(summary[key]);
    if (key === 'average') return label;
    const target = summary[key === 'minimum' ? 'minimumTarget' : 'maximumTarget'];
    const date = target.date.replace(/-/g, '');
    const path = `/historia-gier/${date}${target.gameIdentifier ? `/${encodeURIComponent(target.gameIdentifier)}` : ''}`;
    return <Link href={buildSeasonUrl(path, seasonId)} className="underline decoration-dotted underline-offset-4 hover:text-yellow-400">{label}</Link>;
}

export default function StatisticsSelector({ playerCounts, factionWins, durations, playerKills, playerGuesses, averageRankings, correctlyGuessed, votedOut, streaks, topPerformances, seasonId }: {
    playerCounts: PlayerCountStatistics;
    factionWins: FactionWins[] | null;
    durations: DurationStatistics;
    playerKills: PlayerKills[];
    playerGuesses: PlayerGuesses[];
    averageRankings: AveragePlayerRanking[];
    correctlyGuessed: PlayerCorrectlyGuessed[];
    votedOut: PlayerVotedOut[];
    streaks: PlayerStreaks;
    topPerformances: TopPerformance[];
    seasonId: number;
}) {
    const [selected, setSelected] = useState<Statistic>(STATISTICS[0]);
    const playerRankings = {
        Kille: playerKills.map(({ playerId, name, kills }) => ({ playerId, name, count: kills })),
        Guessy: playerGuesses.map(({ playerId, name, guesses }) => ({ playerId, name, count: guesses })),
        'Średni ranking': averageRankings.map(({ playerId, name, average }) => ({ playerId, name, count: average })),
        'Razy poprawnie zguessowany': correctlyGuessed,
        'Razy wygłosowany': votedOut,
    };

    return (
        <div className="mx-auto max-w-5xl">
            <fieldset className="mb-8 rounded-xl border border-zinc-700 bg-zinc-800/80 p-5">
                <legend className="px-2 font-brook text-2xl text-yellow-400">
                    Wybierz statystyki
                </legend>
                <div className="flex flex-wrap gap-4">
                    {STATISTICS.map(statistic => (
                        <button
                            key={statistic}
                            type="button"
                            aria-pressed={selected === statistic}
                            onClick={() => setSelected(statistic)}
                            className="rounded-lg bg-zinc-700/60 px-5 py-3 hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 aria-pressed:bg-yellow-400 aria-pressed:text-zinc-950"
                        >
                            {statistic}
                        </button>
                    ))}
                </div>
            </fieldset>

            <div className="grid grid-cols-1 items-start">
                {STATISTICS.map(statistic => (
                    <section
                        key={statistic}
                        aria-labelledby={`statistic-${STATISTICS.indexOf(statistic)}`}
                        inert={selected !== statistic}
                        className={`col-start-1 row-start-1 min-w-0 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-800/80 ${selected === statistic ? '' : 'invisible'}`}
                    >
                        <h2 id={`statistic-${STATISTICS.indexOf(statistic)}`} className="border-b border-zinc-700 px-5 py-4 font-brook text-3xl text-yellow-400">
                            {statistic}
                        </h2>
                        {statistic === 'Liczba Graczy' ? (
                            <>
                                {playerCounts.session || playerCounts.game ? (
                                    <table aria-label="Liczba graczy w sesji i grze" className="w-full text-left">
                                        <thead>
                                            <tr className="border-t border-zinc-700 text-yellow-400">
                                                <th scope="col" className="px-5 py-4">Graczy</th>
                                                <th scope="col" className="px-5 py-4 text-right">W sesji</th>
                                                <th scope="col" className="px-5 py-4 text-right">W grze</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {([
                                                { label: 'Najwięcej', key: 'maximum' },
                                                { label: 'Najmniej', key: 'minimum' },
                                                { label: 'Średnio', key: 'average' },
                                            ] as const).map(({ label, key }) => (
                                                <tr key={label} className="border-t border-zinc-700">
                                                    <th scope="row" className="px-5 py-4 font-medium">{label}</th>
                                                    {(['session', 'game'] as const).map(scope => (
                                                        <td key={scope} className="px-5 py-4 text-right tabular-nums">
                                                            {statisticValue(playerCounts[scope], key, seasonId, value => value.toLocaleString('pl-PL', { maximumFractionDigits: 2 }))}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : <p className="px-5 pb-5 text-gray-300">Brak danych o sesjach.</p>}
                            </>
                        ) : statistic === 'Kille' || statistic === 'Guessy' || statistic === 'Średni ranking' || statistic === 'Razy poprawnie zguessowany' || statistic === 'Razy wygłosowany' ? (
                            <>
                                {playerRankings[statistic].length > 0 ? (
                                    <PlayerRankingTable
                                        rows={playerRankings[statistic]}
                                        label={statistic === 'Kille' ? 'Zabójstwa' : statistic === 'Guessy' ? 'Poprawne guessy' : statistic === 'Średni ranking' ? 'Średnie ELO' : statistic === 'Razy wygłosowany' ? 'Wygłosowany' : 'Zguessowany'}
                                        fractionDigits={statistic === 'Średni ranking' ? 2 : 0}
                                        showCrewmateFraction={statistic === 'Razy wygłosowany'}
                                        seasonId={seasonId}
                                    />
                                ) : <p className="px-5 pb-5 text-gray-300">Brak graczy w wybranym sezonie.</p>}
                            </>
                        ) : statistic === 'Najlepsze 5 gier' ? (
                            topPerformances.length > 0 ? (
                                <div className="space-y-4 p-4">
                                    {topPerformances.map((entry, index) => (
                                        <div key={`${entry.gameIdentifier}-${entry.playerId}`}>
                                            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                                                <span className="font-bold text-yellow-300">#{index + 1}</span>
                                                <Link href={buildSeasonUrl(`/historia-gier/${entry.date}/${entry.gameIdentifier}`, seasonId)} className="text-gray-300 hover:text-yellow-400 hover:underline">{entry.gameIdentifier}</Link>
                                            </div>
                                            <PlayerStatsCard player={entry.player} maxTasks={entry.maxTasks ?? 0} seasonId={seasonId} />
                                        </div>
                                    ))}
                                </div>
                            ) : <p className="px-5 py-4 text-gray-300">Brak gier w wybranym sezonie.</p>
                        ) : statistic === 'Serie zwycięstw i porażek' ? (
                            <table aria-label="Najdłuższe serie zwycięstw i porażek" className="w-full text-left">
                                <thead>
                                    <tr className="text-yellow-400">
                                        <th scope="col" className="px-5 py-4">Seria</th>
                                        <th scope="col" className="px-5 py-4">Gracz</th>
                                        <th scope="col" className="px-5 py-4 text-right">Liczba gier</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {([
                                        { label: 'Najdłuższy winstreak', result: streaks.wins, color: 'text-green-400' },
                                        { label: 'Najdłuższy losestreak', result: streaks.losses, color: 'text-red-400' },
                                    ] as const).map(({ label, result, color }) => (
                                        <tr key={label} className="border-t border-zinc-700">
                                            <th scope="row" className={`px-5 py-4 font-medium ${color}`}>{label}</th>
                                            <td className="px-5 py-4">
                                                <div className="flex flex-wrap gap-x-3 gap-y-1">
                                                    {result.players.length === 0 ? '—' : result.players.map(player => (
                                                        <Link key={player.playerId} href={buildSeasonUrl(`/user/${convertNickToUrlSlug(player.name)}`, seasonId)} className="flex items-center gap-2 font-bold text-orange-300 hover:text-orange-200">
                                                            <AvatarImageSized nickname={player.name} size={32} className="rounded-full border border-zinc-600" />
                                                            {player.name}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className={`px-5 py-4 text-right font-bold tabular-nums ${color}`}>{result.count || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : statistic === 'Czas trwania rund' ? (
                            <>
                                {durations.session || durations.game ? (
                                    <div className="overflow-x-auto">
                                        <table aria-label="Czas trwania sesji i gier" className="w-full text-left">
                                            <thead>
                                                <tr className="border-t border-zinc-700 text-yellow-400">
                                                    <th scope="col" className="px-5 py-4">Czas trwania</th>
                                                    <th scope="col" className="px-5 py-4 text-right">Sesji</th>
                                                    <th scope="col" className="px-5 py-4 text-right">Gry</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {([
                                                    { label: 'Najkrótsza', key: 'minimum' },
                                                    { label: 'Najdłuższa', key: 'maximum' },
                                                    { label: 'Średnia', key: 'average' },
                                                ] as const).map(({ label, key }) => (
                                                    <tr key={key} className="border-t border-zinc-700">
                                                        <th scope="row" className="px-5 py-4 font-medium">{label}</th>
                                                        {(['session', 'game'] as const).map(scope => (
                                                            <td key={scope} className="whitespace-nowrap px-5 py-4 text-right tabular-nums">
                                                                {statisticValue(durations[scope], key, seasonId, formatSeconds)}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : <p className="px-5 pb-5 text-gray-300">Brak danych o czasie trwania rund.</p>}
                            </>
                        ) : (
                            <>
                                {factionWins && factionWins.some(row => row.wins > 0) ? (
                                    <div className="overflow-x-auto">
                                        <table aria-label="Zwycięstwa frakcji" className="w-full text-left">
                                            <thead>
                                                <tr className="border-t border-zinc-700 text-yellow-400">
                                                    <th scope="col" className="px-5 py-4">Frakcja</th>
                                                    <th scope="col" className="px-5 py-4 text-right">Zwycięstwa</th>
                                                    <th scope="col" className="px-5 py-4 text-right">Udział zwycięstw</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {factionWins.map(({ faction, wins, percentage }) => (
                                                    <tr key={faction} className="border-t border-zinc-700">
                                                        <th scope="row" className={`px-5 py-4 font-medium ${faction === 'Crewmate' ? 'text-role-crewmate' : faction === 'Impostor' ? 'text-role-impostor' : 'text-role-neutral'}`}>{faction}</th>
                                                        <td className="px-5 py-4 text-right tabular-nums">{wins.toLocaleString('pl-PL')}</td>
                                                        <td className="px-5 py-4 text-right tabular-nums">{(percentage / 100).toLocaleString('pl-PL', { style: 'percent', maximumFractionDigits: 2 })}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : <p className="px-5 pb-5 text-gray-300">Brak danych o zwycięstwach.</p>}
                            </>
                        )}
                    </section>
                ))}
            </div>
        </div>
    );
}
