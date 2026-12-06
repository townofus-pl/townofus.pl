import { getDatabaseClient } from '../db';
import { CURRENT_SEASON } from '@/app/dramaafera/_constants/seasons';

export interface AveragePlayerRanking {
    playerId: number;
    name: string;
    average: number;
}

/** Average post-game ELO from joining the league onward, including later absences. */
export async function getAveragePlayerRanking(seasonId = CURRENT_SEASON): Promise<AveragePlayerRanking[]> {
    const prisma = await getDatabaseClient();
    if (!prisma) return [];

    return prisma.$queryRaw<AveragePlayerRanking[]>`
        WITH season_games AS (
            SELECT id, startTime FROM games WHERE season = ${seasonId} AND deletedAt IS NULL
        ), participants AS (
            SELECT DISTINCT gps.playerId
            FROM game_player_statistics gps JOIN season_games g ON g.id = gps.gameId
        ), joined AS (
            SELECT gps.playerId, MIN(g.startTime) AS joinedAt
            FROM game_player_statistics gps JOIN games g ON g.id = gps.gameId
            WHERE g.deletedAt IS NULL AND gps.playerId IN (SELECT playerId FROM participants)
            GROUP BY gps.playerId
        ), denominators AS (
            SELECT j.playerId, COUNT(*) AS games
            FROM joined j JOIN season_games g ON g.startTime >= j.joinedAt
            GROUP BY j.playerId
        ), post_game_rankings AS (
            SELECT pr.playerId, pr.score,
                ROW_NUMBER() OVER (PARTITION BY pr.playerId, pr.gameId ORDER BY pr.id DESC) AS position
            FROM player_rankings pr JOIN season_games g ON g.id = pr.gameId
            JOIN joined j ON j.playerId = pr.playerId AND g.startTime >= j.joinedAt
            WHERE pr.season = ${seasonId} AND pr.deletedAt IS NULL
        ), totals AS (
            SELECT playerId, SUM(score) AS total FROM post_game_rankings
            WHERE position = 1 GROUP BY playerId
        )
        SELECT p.id AS playerId, p.name,
            COALESCE(t.total, 0) * 1.0 / d.games AS average
        FROM participants s JOIN players p ON p.id = s.playerId AND p.deletedAt IS NULL
        JOIN denominators d ON d.playerId = p.id
        LEFT JOIN totals t ON t.playerId = p.id
        ORDER BY average DESC, p.name COLLATE NOCASE ASC, p.id ASC
    `;
}
