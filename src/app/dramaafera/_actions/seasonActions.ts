'use server';

import { getSessionSummaryByDate, getHostInfo, getRanking, getLatestEmperorId, getGameDatesLightweight, getSeasonRankingHistories } from '@/app/dramaafera/_services';
import { getDatabaseClient } from '@/app/dramaafera/_services/db';
import { getSessionGamesByDate } from '@/app/dramaafera/_services/season/getSessionSummaryByDate';
import { SESSION_REFRESH_GAME_LIMIT } from '@/app/dramaafera/_utils/sessionSummary';
import { getLatestRankedGameId } from '@/app/dramaafera/_services/season/getRanking';

// Akcja serwera do pobierania wyników sesji dla danej daty i sezonu
export async function getSessionResults(date: string, seasonId: number) {
  return getSessionSummaryByDate(date, seasonId);
}

export async function refreshSessionResults(date: string, seasonId: number, knownGameId: string | null) {
  if (!/^\d{8}$/.test(date)) throw new Error('Nieprawidłowa data sesji.');

  const prisma = await getDatabaseClient();
  if (!prisma) throw new Error('Brak połączenia z bazą danych.');

  // Walk the identifier index from the end of the day and check each candidate by primary key.
  const [latestGame] = await prisma.$queryRaw<{ gameIdentifier: string }[]>`
    SELECT candidate.gameIdentifier
    FROM games candidate
    WHERE candidate.gameIdentifier >= ${date}
      AND candidate.gameIdentifier < ${`${date}\uffff`}
      AND EXISTS (
        SELECT 1 FROM games game
        WHERE game.id = candidate.id AND game.season = ${seasonId} AND game.deletedAt IS NULL
      )
    ORDER BY candidate.gameIdentifier DESC
    LIMIT 1
  `;

  if ((latestGame?.gameIdentifier ?? null) === knownGameId) return null;
  const recent = await getSessionGamesByDate(date, seasonId, SESSION_REFRESH_GAME_LIMIT);
  if (recent.detailedGames.some(game => game === null)) {
    throw new Error('Dane sesji zmieniły się podczas pobierania gier.');
  }
  return recent;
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
