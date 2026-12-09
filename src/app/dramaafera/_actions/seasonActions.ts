'use server';

import { getSessionSummaryByDate, getHostInfo, getRanking, getLatestEmperorId, getGameDatesLightweight, getSeasonRankingHistories } from '@/app/dramaafera/_services';
import { getLatestSessionGames } from '@/app/dramaafera/_services/season/getSessionSummaryByDate';
import { getLatestRankedGameId } from '@/app/dramaafera/_services/season/getRanking';

// Akcja serwera do pobierania wyników sesji dla danej daty i sezonu
export async function getSessionResults(date: string, seasonId: number) {
  return getSessionSummaryByDate(date, seasonId);
}

export async function refreshSessionResults(date: string, seasonId: number, knownGameId: string | null) {
  return getLatestSessionGames(date, seasonId, knownGameId);
}

// Akcja serwera do pobierania informacji hosta dla danej daty i sezonu
export async function getHostInfoAction(date: string, seasonId: number) {
  return getHostInfo(date, seasonId);
}

// Akcja serwera do pobierania rankingu dla danego sezonu (używana do auto-odświeżania)
export async function getRankingAction(seasonId: number, knownGameId: number | null) {
  const latestGameId = await getLatestRankedGameId(seasonId);
  if (latestGameId === knownGameId) return null;

  const [{ ranking }, latestEmperorId] = await Promise.all([
    getRanking(seasonId),
    getLatestEmperorId(seasonId),
  ]);
  return { ranking, latestEmperorId, latestGameId };
}

export async function getSeasonRankingHistoriesAction(seasonId: number) {
  return getSeasonRankingHistories(seasonId);
}

// Akcja serwera do pobierania listy dat gier dla danego sezonu
export async function getGameDatesAction(seasonId: number) {
  return getGameDatesLightweight(false, seasonId);
}
