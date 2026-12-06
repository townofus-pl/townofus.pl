import StatisticsSelector from './StatisticsSelector';
import { getSessionPlayerCounts } from '@/app/dramaafera/_services/season/getSessionPlayerCounts';
import { getFactionWins } from '@/app/dramaafera/_services/season/getFactionWins';
import { getDurationStatistics } from '@/app/dramaafera/_services/season/getDurationStatistics';
import { getPlayerKills } from '@/app/dramaafera/_services/season/getPlayerKills';
import { getPlayerGuesses } from '@/app/dramaafera/_services/season/getPlayerGuesses';
import { getAveragePlayerRanking } from '@/app/dramaafera/_services/season/getAveragePlayerRanking';
import { getPlayersCorrectlyGuessed } from '@/app/dramaafera/_services/season/getPlayersCorrectlyGuessed';
import { getPlayersVotedOut } from '@/app/dramaafera/_services/season/getPlayersVotedOut';
import { getPlayerStreaks } from '@/app/dramaafera/_services/season/getPlayerStreaks';
import { getTopPerformances } from '@/app/dramaafera/_services/season/getTopPerformances';

export default async function StatisticsContent({ seasonId }: { seasonId: number }) {
    const [playerCounts, factionWins, durations, playerKills, playerGuesses, averageRankings, correctlyGuessed, votedOut, streaks, topPerformances] = await Promise.all([
        getSessionPlayerCounts(seasonId),
        getFactionWins(seasonId),
        getDurationStatistics(seasonId),
        getPlayerKills(seasonId),
        getPlayerGuesses(seasonId),
        getAveragePlayerRanking(seasonId),
        getPlayersCorrectlyGuessed(seasonId),
        getPlayersVotedOut(seasonId),
        getPlayerStreaks(seasonId),
        getTopPerformances(seasonId),
    ]);
    return (
        <main className="rounded-xl bg-zinc-900/50 px-4 py-8 font-barlow text-white md:px-8">
            <h1 className="mb-8 text-center font-brook text-4xl md:text-6xl">
                Statystyki Dramaafery
            </h1>
            <StatisticsSelector playerCounts={playerCounts} factionWins={factionWins} durations={durations} playerKills={playerKills} playerGuesses={playerGuesses} averageRankings={averageRankings} correctlyGuessed={correctlyGuessed} votedOut={votedOut} streaks={streaks} topPerformances={topPerformances} seasonId={seasonId} />
        </main>
    );
}
