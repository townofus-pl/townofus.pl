import { getDatabaseClient } from '../db';
import { CURRENT_SEASON } from '@/app/dramaafera/_constants/seasons';

export interface PlayerGuesses {
    playerId: number;
    name: string;
    guesses: number;
}

export async function getPlayerGuesses(seasonId = CURRENT_SEASON): Promise<PlayerGuesses[]> {
    const prisma = await getDatabaseClient();
    if (!prisma) return [];

    return prisma.$queryRaw<PlayerGuesses[]>`
        SELECT p.id AS playerId, p.name, SUM(gps.correctGuesses) AS guesses
        FROM games g
        JOIN game_player_statistics gps ON gps.gameId = g.id
        JOIN players p ON p.id = gps.playerId AND p.deletedAt IS NULL
        WHERE g.season = ${seasonId} AND g.deletedAt IS NULL
        GROUP BY p.id, p.name
        ORDER BY guesses DESC, p.name COLLATE NOCASE ASC, p.id ASC
    `;
}
