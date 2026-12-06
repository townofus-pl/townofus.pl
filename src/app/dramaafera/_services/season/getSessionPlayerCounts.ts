import { getDatabaseClient } from '../db';
import { CURRENT_SEASON } from '@/app/dramaafera/_constants/seasons';

import { summarizeStatistics, type StatisticSummary } from './_summarizeStatistics';

export type SessionPlayerCounts = StatisticSummary;

export interface PlayerCountStatistics {
    session: SessionPlayerCounts | null;
    game: SessionPlayerCounts | null;
}

/** A session is a stored game date; count each participating player only once per date. */
export async function getSessionPlayerCounts(seasonId = CURRENT_SEASON): Promise<PlayerCountStatistics> {
    const prisma = await getDatabaseClient();
    if (!prisma) return { session: null, game: null };

    const results = await prisma.$queryRaw<{
        scope: 'session' | 'game';
        value: number;
        date: string;
        gameIdentifier: string | null;
    }[]>`
        WITH participants AS (
            SELECT g.id AS gameId, g.gameIdentifier, SUBSTR(g.startTime, 1, 10) AS date, gps.playerId
            FROM games g
            JOIN game_player_statistics gps ON gps.gameId = g.id
            JOIN players p ON p.id = gps.playerId AND p.deletedAt IS NULL
            WHERE g.deletedAt IS NULL AND g.season = ${seasonId}
        ), session_counts AS (
            SELECT date, COUNT(DISTINCT playerId) AS value
            FROM participants GROUP BY date
        ), game_counts AS (
            SELECT date, gameIdentifier, COUNT(DISTINCT playerId) AS value
            FROM participants GROUP BY gameId
        )
        SELECT 'session' AS scope, date, NULL AS gameIdentifier, value FROM session_counts
        UNION ALL
        SELECT 'game' AS scope, date, gameIdentifier, value FROM game_counts
        ORDER BY date, gameIdentifier
    `;

    return {
        session: summarizeStatistics(results.filter(row => row.scope === 'session')),
        game: summarizeStatistics(results.filter(row => row.scope === 'game')),
    };
}
