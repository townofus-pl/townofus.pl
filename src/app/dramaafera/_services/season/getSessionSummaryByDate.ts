import { getDatabaseClient } from '../db';
import { getGamesListByDate } from '../games/getGamesList';
import { getGameData } from '../games/getGameData';
import { CURRENT_SEASON } from '../../_constants/seasons';
import { buildSessionSummary, SESSION_REFRESH_GAME_LIMIT, type SessionGames, type SessionSummary } from '../../_utils/sessionSummary';

export type { SessionSummary, SessionPlayer, SessionRole } from '../../_utils/sessionSummary';

export async function getSessionGamesByDate(date: string, seasonId?: number, limit?: number): Promise<SessionGames> {
  const newestFirst = limit === undefined
    ? await getGamesListByDate(date, seasonId)
    : await getGamesListByDate(date, seasonId, limit);
  const games = [...newestFirst].reverse();
  const detailedGames = await Promise.all(games.map(game => getGameData(game.id)));
  return { games, detailedGames };
}

export async function getSessionSummaryByDate(date: string, seasonId = CURRENT_SEASON): Promise<SessionSummary> {
  return buildSessionSummary(date, seasonId, await getSessionGamesByDate(date, seasonId));
}

export async function getLatestSessionGames(date: string, seasonId: number, knownGameId: string | null) {
  if (date !== '' && !/^\d{8}$/.test(date)) throw new Error('Nieprawidłowa data sesji.');

  const prisma = await getDatabaseClient();
  if (!prisma) throw new Error('Brak połączenia z bazą danych.');

  // Walk the identifier index backwards and check each candidate by primary key.
  const [latestGame] = await prisma.$queryRaw<{ gameIdentifier: string }[]>`
    SELECT candidate.gameIdentifier
    FROM games candidate
    WHERE candidate.gameIdentifier >= ${date}
      AND EXISTS (
        SELECT 1 FROM games game
        WHERE game.id = candidate.id AND game.season = ${seasonId} AND game.deletedAt IS NULL
      )
    ORDER BY candidate.gameIdentifier DESC
    LIMIT 1
  `;

  if ((latestGame?.gameIdentifier ?? null) === knownGameId) return null;
  const latestDate = latestGame?.gameIdentifier.slice(0, 8) ?? date;
  const recent = await getSessionGamesByDate(latestDate, seasonId, SESSION_REFRESH_GAME_LIMIT);
  if (recent.detailedGames.some(game => game === null)) {
    throw new Error('Dane sesji zmieniły się podczas pobierania gier.');
  }
  return { date: latestDate, recent };
}
