import { getRanking, getLatestEmperorId } from "@/app/dramaafera/_services";
import { CURRENT_SEASON } from "@/app/dramaafera/_constants/seasons";
import RankingClient from "@/app/dramaafera/_components/RankingClient";
import { getLatestRankedGameId } from "@/app/dramaafera/_services/season/getRanking";

export default async function RankingPage() {
    const seasonId = CURRENT_SEASON;
    const latestGameId = await getLatestRankedGameId(seasonId);
    const [{ ranking }, latestEmperorId] = await Promise.all([
        getRanking(seasonId),
        getLatestEmperorId(seasonId),
    ]);

    return <RankingClient initialData={ranking} initialEmperorId={latestEmperorId} initialGameId={latestGameId} seasonId={seasonId} />;
}
