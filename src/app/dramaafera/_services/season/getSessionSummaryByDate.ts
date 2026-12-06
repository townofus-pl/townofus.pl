import { getGamesListByDate } from '../games/getGamesList';
import { getGameData } from '../games/getGameData';
import { CURRENT_SEASON } from '../../_constants/seasons';
import { buildSessionSummary, type SessionGames, type SessionSummary } from '../../_utils/sessionSummary';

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
