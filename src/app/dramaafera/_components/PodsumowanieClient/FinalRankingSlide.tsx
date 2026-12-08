import { PlayerRankingAfterSession, WeeklyPlayerStats } from './types';
import { formatDate, videotext } from './constants';
import RankingTierTable from './RankingTierTable';
import IntroNeonText from './IntroNeonText';

interface FinalRankingSlideProps {
    isFullscreen: boolean;
    currentStep: number;
    rankingAfterSession: PlayerRankingAfterSession[];
    weeklyStats: WeeklyPlayerStats[];
    date: string;
}

export default function FinalRankingSlide({ isFullscreen, currentStep, rankingAfterSession, weeklyStats, date }: FinalRankingSlideProps) {
    if (rankingAfterSession.length === 0) return null;

    // Krok 0: Tytuł
    if (currentStep === 0) {
        return (
            <div className="relative flex h-full w-full items-center justify-center [container-type:inline-size]">
                <IntroNeonText text="TABELA" />
            </div>
        );
    }

    return (
        <div className="relative flex h-full w-full flex-col overflow-hidden py-6">
            <h1
                className={`${videotext.className} my-6 mt-10 px-[100px] text-center font-bold text-amber-400 ${isFullscreen ? 'text-6xl' : 'text-5xl'}`}
                style={{ textShadow: '0 0 40px rgba(251, 191, 36, 0.9), 0 0 80px rgba(251, 191, 36, 0.6)', whiteSpace: 'nowrap' }}
            >
                AMONG US RANKING AFERA PO {formatDate(date)}
            </h1>

            {/* Tabela */}
            <div className="flex-1 px-80 overflow-y-auto flex items-center justify-center">
                <RankingTierTable isFullscreen={isFullscreen} rankingAfterSession={rankingAfterSession} weeklyStats={weeklyStats} />
            </div>
        </div>
    );
}
