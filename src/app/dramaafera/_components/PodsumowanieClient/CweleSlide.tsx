import { SigmaPlayer, WeeklyPlayerStats, RankingHistoryPoint } from './types';
import { UIGameData } from '@/app/dramaafera/_services/games/types';
import PlayerHistory from './PlayerHistory';
import RankingSpotlight from './RankingSpotlight';
import IntroNeonText from './IntroNeonText';

interface CweleSlideProps {
    seasonId: number;
    isFullscreen: boolean;
    currentStep: number;
    topCwele: SigmaPlayer[];
    weeklyStats: WeeklyPlayerStats[];
    cwelRankingHistory: Record<string, RankingHistoryPoint[]>;
    topPlayerGames: UIGameData[];
    playerRankingChanges: Record<string, number>;
    date: string;
}

export default function CweleSlide({ isFullscreen, currentStep, topCwele, weeklyStats, cwelRankingHistory, topPlayerGames, playerRankingChanges, date, seasonId }: CweleSlideProps) {
    if (topCwele.length < 3) return null;

    // Sortuj według punktów DAP żeby mieć TOP 3 (do sprawdzenia czy cwel był w top 3)
    const sortedStats = [...weeklyStats].sort((a, b) => b.totalPoints - a.totalPoints);
    const top3Nicknames = sortedStats.slice(0, 3).map(p => p.nickname);

    // Krok 0: Tytuł
    if (currentStep === 0) {
        return (
            <div 
                className="relative flex h-full w-full items-center justify-center [container-type:inline-size]"
            >
                <IntroNeonText text="CWELE" color="cwel" />
            </div>
        );
    }

    // Kroki 1-3: Pokazywanie cweli (3. -> 2. -> 1.)
    // Krok 4: Historia TOP 1 (jeśli nie był w top 3)
    const top1Cwel = topCwele[0];
    const top1WasInTop3 = top3Nicknames.includes(top1Cwel.nickname);

    // Krok 4: Historia TOP 1 (tylko jeśli nie był w top 3)
    if (currentStep === 4) {
        if (!top1WasInTop3 && topPlayerGames.length > 0) {
            return <PlayerHistory seasonId={seasonId} nickname={top1Cwel.nickname} isFullscreen={isFullscreen} topPlayerGames={topPlayerGames} playerRankingChanges={playerRankingChanges} date={date} />;
        }
        // Jeśli był w top 3, ten krok nie istnieje (slides.steps = 4 zamiast 5)
        return null;
    }

    const playerIndex = 3 - currentStep;
    const player = topCwele[playerIndex];
    if (!player) return null;

    return (
        <RankingSpotlight
            player={player}
            place={playerIndex + 1}
            variant="cwel"
            rankingHistory={cwelRankingHistory[player.nickname] ?? []}
            date={date}
            isFullscreen={isFullscreen}
        />
    );
}
