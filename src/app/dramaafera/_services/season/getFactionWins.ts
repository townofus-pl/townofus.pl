import { getDatabaseClient, buildSeasonGameWhere } from '../db';
import { Teams } from '@/constants/teams';

const FACTIONS = [Teams.Crewmate, Teams.Impostor, Teams.Neutral] as const;

export interface FactionWins {
    faction: typeof FACTIONS[number];
    wins: number;
    percentage: number;
}

export async function getFactionWins(seasonId?: number): Promise<FactionWins[] | null> {
    const prisma = await getDatabaseClient();
    if (!prisma) return null;

    const counts = await prisma.game.groupBy({
        by: ['winnerTeam'],
        where: {
            ...buildSeasonGameWhere(seasonId),
            winnerTeam: { in: [...FACTIONS] },
        },
        _count: { _all: true },
    });
    const totalWins = counts.reduce((sum, row) => sum + row._count._all, 0);
    return FACTIONS.map(faction => {
        const wins = counts.find(row => row.winnerTeam === faction)?._count._all ?? 0;
        return { faction, wins, percentage: totalWins > 0 ? wins / totalWins * 100 : 0 };
    });
}
