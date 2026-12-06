import { getDatabaseClient } from '../db';
import { CURRENT_SEASON } from '@/app/dramaafera/_constants/seasons';

export interface PlayerCorrectlyGuessed {
    playerId: number;
    name: string;
    count: number;
}

export async function getPlayersCorrectlyGuessed(seasonId = CURRENT_SEASON): Promise<PlayerCorrectlyGuessed[]> {
    const prisma = await getDatabaseClient();
    if (!prisma) return [];

    // Match the profile: only correct guess kills with active performers and targets.
    return prisma.$queryRaw<PlayerCorrectlyGuessed[]>`
        WITH season_games AS (
            SELECT id FROM games WHERE season = ${seasonId} AND deletedAt IS NULL
        ), participants AS (
            SELECT DISTINCT gps.playerId
            FROM game_player_statistics gps JOIN season_games g ON g.id = gps.gameId
        ), guessed AS (
            SELECT a.targetId, COUNT(*) AS count
            FROM season_games g JOIN game_actions a ON a.gameId = g.id AND a.type = 'kill'
            JOIN players performer ON performer.id = a.performerId AND performer.deletedAt IS NULL
            WHERE a.deletedAt IS NULL AND a.isCorrect = 1
                AND json_extract(a.detail, '$.isGuess') = 1
            GROUP BY a.targetId
        )
        SELECT p.id AS playerId, p.name, COALESCE(guessed.count, 0) AS count
        FROM participants s JOIN players p ON p.id = s.playerId AND p.deletedAt IS NULL
        LEFT JOIN guessed ON guessed.targetId = p.id
        ORDER BY count DESC, p.name COLLATE NOCASE ASC, p.id ASC
    `;
}
