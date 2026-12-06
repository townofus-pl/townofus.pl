import { getDatabaseClient } from '../db';
import { CURRENT_SEASON } from '@/app/dramaafera/_constants/seasons';
import { calculatePlayerStreaks, type PlayerStreaks } from './_calculatePlayerStreaks';

export type { PlayerStreaks } from './_calculatePlayerStreaks';

export async function getPlayerStreaks(seasonId = CURRENT_SEASON): Promise<PlayerStreaks> {
    const prisma = await getDatabaseClient();
    if (!prisma) return calculatePlayerStreaks([]);
    const rows = await prisma.$queryRaw<{ playerId: number; name: string; win: boolean | number }[]>`
        SELECT p.id AS playerId, p.name, gps.win
        FROM games g JOIN game_player_statistics gps ON gps.gameId = g.id
        JOIN players p ON p.id = gps.playerId AND p.deletedAt IS NULL
        WHERE g.season = ${seasonId} AND g.deletedAt IS NULL
        ORDER BY g.startTime ASC, g.id ASC, p.id ASC
    `;
    return calculatePlayerStreaks(rows);
}
