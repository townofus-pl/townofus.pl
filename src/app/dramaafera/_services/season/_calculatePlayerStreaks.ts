export interface StreakResult {
    count: number;
    players: { playerId: number; name: string }[];
}

export interface PlayerStreaks {
    wins: StreakResult;
    losses: StreakResult;
}

/** Rows must follow chronological game order. Absences produce no row. */
export function calculatePlayerStreaks(rows: { playerId: number; name: string; win: boolean | number }[]): PlayerStreaks {
    const players = new Map<number, { playerId: number; name: string; wins: number; losses: number; bestWins: number; bestLosses: number }>();
    for (const row of rows) {
        const player = players.get(row.playerId) ?? { playerId: row.playerId, name: row.name, wins: 0, losses: 0, bestWins: 0, bestLosses: 0 };
        if (row.win) {
            player.wins++;
            player.losses = 0;
            player.bestWins = Math.max(player.bestWins, player.wins);
        } else {
            player.losses++;
            player.wins = 0;
            player.bestLosses = Math.max(player.bestLosses, player.losses);
        }
        players.set(row.playerId, player);
    }
    function record(key: 'bestWins' | 'bestLosses'): StreakResult {
        let count = 0;
        for (const player of players.values()) count = Math.max(count, player[key]);
        return {
            count,
            players: count === 0 ? [] : [...players.values()].filter(player => player[key] === count)
                .sort((a, b) => a.name.localeCompare(b.name, 'pl') || a.playerId - b.playerId)
                .map(({ playerId, name }) => ({ playerId, name })),
        };
    }
    return { wins: record('bestWins'), losses: record('bestLosses') };
}
