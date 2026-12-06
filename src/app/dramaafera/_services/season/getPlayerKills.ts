import { getDatabaseClient } from '../db';
import { CURRENT_SEASON } from '@/app/dramaafera/_constants/seasons';

export interface PlayerKills {
    playerId: number;
    name: string;
    kills: number;
}

export async function getPlayerKills(seasonId = CURRENT_SEASON): Promise<PlayerKills[]> {
    const prisma = await getDatabaseClient();
    if (!prisma) return [];

    // v2 actions retain unclassified kills that the correct/incorrect counters omit.
    // v1 has counters only; Deputy and Jailor kills have their own counter pairs.
    return prisma.$queryRaw<PlayerKills[]>`
        WITH season_games AS (
            SELECT id, modVersion FROM games WHERE season = ${seasonId} AND deletedAt IS NULL
        ), participants AS (
            SELECT DISTINCT gps.playerId
            FROM game_player_statistics gps JOIN season_games g ON g.id = gps.gameId
        ), kill_counts AS (
            SELECT gps.playerId, SUM(gps.correctKills + gps.incorrectKills
                + gps.correctDeputyShoots + gps.incorrectDeputyShoots
                + gps.correctJailorExecutes + gps.incorrectJailorExecutes) AS kills
            FROM game_player_statistics gps JOIN season_games g ON g.id = gps.gameId
            WHERE g.modVersion IS NULL
            GROUP BY gps.playerId
            UNION ALL
            SELECT a.performerId AS playerId, COUNT(*) AS kills
            FROM game_actions a JOIN season_games g ON g.id = a.gameId
            WHERE g.modVersion IS NOT NULL AND a.deletedAt IS NULL AND a.type = 'kill'
                AND COALESCE(json_extract(a.detail, '$.isGuess'), 0) = 0
                AND LOWER(a.performerRole) <> 'prosecutor'
            GROUP BY a.performerId
        )
        SELECT p.id AS playerId, p.name, COALESCE(SUM(k.kills), 0) AS kills
        FROM participants s JOIN players p ON p.id = s.playerId AND p.deletedAt IS NULL
        LEFT JOIN kill_counts k ON k.playerId = p.id
        GROUP BY p.id, p.name
        ORDER BY kills DESC, p.name COLLATE NOCASE ASC, p.id ASC
    `;
}
