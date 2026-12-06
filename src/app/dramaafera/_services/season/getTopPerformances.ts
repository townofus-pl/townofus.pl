import { getDatabaseClient } from '../db';
import { CURRENT_SEASON } from '@/app/dramaafera/_constants/seasons';
import type { GamePlayerStatistics } from '@prisma/client';
import type { UIPlayerData } from '../games/types';
import { buildPlayerStats } from '../games/_buildPlayerStats';

type PerformanceStats = Pick<GamePlayerStatistics,
    'correctKills' | 'incorrectKills' | 'correctGuesses' | 'incorrectGuesses' |
    'correctProsecutes' | 'incorrectProsecutes' | 'correctDeputyShoots' | 'incorrectDeputyShoots' |
    'correctJailorExecutes' | 'incorrectJailorExecutes' | 'correctProtects' | 'incorrectProtects' |
    'correctWardenFortifies' | 'incorrectWardenFortifies' | 'correctAltruistRevives' | 'incorrectAltruistRevives' |
    'correctSwaps' | 'incorrectSwaps' | 'janitorCleans' | 'completedTasks' | 'survivedRounds' | 'win'>;

export interface TopPerformance extends PerformanceStats {
    statisticsId: number;
    player: UIPlayerData;
    playerId: number;
    name: string;
    gameIdentifier: string;
    date: string;
    finalRole: string | null;
    maxTasks: number | null;
    correctVotes: number;
    incorrectVotes: number;
}

export async function getTopPerformances(seasonId = CURRENT_SEASON): Promise<TopPerformance[]> {
    const prisma = await getDatabaseClient();
    if (!prisma) return [];
    const entries = await prisma.$queryRaw<Omit<TopPerformance, 'player'>[]>`
        SELECT gps.id AS statisticsId, p.id AS playerId, p.name, g.gameIdentifier,
            REPLACE(SUBSTR(g.startTime, 1, 10), '-', '') AS date, g.maxTasks,
            (SELECT r.roleName FROM player_roles r WHERE r.gamePlayerStatisticsId = gps.id
             ORDER BY r."order" DESC LIMIT 1) AS finalRole,
            gps.correctKills, gps.incorrectKills, gps.correctGuesses, gps.incorrectGuesses,
            gps.correctProsecutes, gps.incorrectProsecutes, gps.correctDeputyShoots, gps.incorrectDeputyShoots,
            gps.correctJailorExecutes, gps.incorrectJailorExecutes, gps.correctProtects, gps.incorrectProtects,
            gps.correctWardenFortifies, gps.incorrectWardenFortifies,
            gps.correctAltruistRevives, gps.incorrectAltruistRevives, gps.correctSwaps, gps.incorrectSwaps,
            gps.janitorCleans, gps.completedTasks, gps.survivedRounds, gps.win,
            COALESCE((SELECT SUM(CASE
                WHEN json_type(a.detail, '$.weight') = 'integer' AND json_extract(a.detail, '$.weight') >= 1
                THEN json_extract(a.detail, '$.weight') ELSE 1 END)
                FROM game_actions a WHERE a.gameId = g.id AND a.performerId = p.id
                AND a.type = 'vote' AND a.deletedAt IS NULL AND a.isCorrect = 1), 0) AS correctVotes,
            COALESCE((SELECT SUM(CASE
                WHEN json_type(a.detail, '$.weight') = 'integer' AND json_extract(a.detail, '$.weight') >= 1
                THEN json_extract(a.detail, '$.weight') ELSE 1 END)
                FROM game_actions a WHERE a.gameId = g.id AND a.performerId = p.id
                AND a.type = 'vote' AND a.deletedAt IS NULL AND a.isCorrect = 0), 0) AS incorrectVotes
        FROM games g JOIN game_player_statistics gps ON gps.gameId = g.id
        JOIN players p ON p.id = gps.playerId AND p.deletedAt IS NULL
        WHERE g.season = ${seasonId} AND g.deletedAt IS NULL
        ORDER BY gps.totalPoints DESC, g.startTime ASC, g.id ASC, p.id ASC
        LIMIT 5
    `;
    if (entries.length === 0) return [];
    const stats = await prisma.gamePlayerStatistics.findMany({
        where: { id: { in: entries.map(entry => entry.statisticsId) }, player: { deletedAt: null } },
        include: { roleHistory: true, modifiers: true, player: true },
    });
    const byId = new Map(stats.map(stat => [stat.id, stat]));
    return entries.flatMap(entry => {
        const stat = byId.get(entry.statisticsId);
        if (!stat) return [];
        const player = buildPlayerStats(stat, { season: seasonId, maxTasks: entry.maxTasks });
        player.originalStats.correctVotes = entry.correctVotes;
        player.originalStats.incorrectVotes = entry.incorrectVotes;
        return [{ ...entry, player }];
    });
}
