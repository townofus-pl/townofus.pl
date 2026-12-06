import { getDatabaseClient, buildSeasonGameWhere } from '../db';

import { summarizeStatistics, type StatisticEntry, type StatisticSummary } from './_summarizeStatistics';

export interface DurationStatistics {
    session: StatisticSummary | null;
    game: StatisticSummary | null;
}

/** Durations in seconds; sessions sum game durations grouped by the stored start date. */
export async function getDurationStatistics(seasonId?: number): Promise<DurationStatistics> {
    const prisma = await getDatabaseClient();
    if (!prisma) return { session: null, game: null };

    const games = await prisma.game.findMany({
        where: buildSeasonGameWhere(seasonId),
        select: { startTime: true, endTime: true, gameIdentifier: true },
        orderBy: [{ startTime: 'asc' }, { gameIdentifier: 'asc' }],
    });
    const durations: StatisticEntry[] = [];
    const sessions = new Map<string, number>();
    for (const game of games) {
        const seconds = (game.endTime.getTime() - game.startTime.getTime()) / 1000;
        if (!Number.isFinite(seconds) || seconds < 0) continue;
        const date = game.startTime.toISOString().slice(0, 10);
        durations.push({ value: seconds, date, gameIdentifier: game.gameIdentifier });
        sessions.set(date, (sessions.get(date) ?? 0) + seconds);
    }
    return {
        session: summarizeStatistics([...sessions].map(([date, value]) => ({ date, value, gameIdentifier: null }))),
        game: summarizeStatistics(durations),
    };
}
