export interface StatisticTarget {
    date: string;
    gameIdentifier: string | null;
}

export interface StatisticEntry extends StatisticTarget {
    value: number;
}

export interface StatisticSummary {
    minimum: number;
    maximum: number;
    average: number;
    minimumTarget: StatisticTarget;
    maximumTarget: StatisticTarget;
}

/** Input is chronological, so ties link to the earliest matching session or game. */
export function summarizeStatistics(entries: StatisticEntry[]): StatisticSummary | null {
    if (entries.length === 0) return null;
    let minimum = entries[0];
    let maximum = entries[0];
    let total = 0;
    for (const entry of entries) {
        if (entry.value < minimum.value) minimum = entry;
        if (entry.value > maximum.value) maximum = entry;
        total += entry.value;
    }
    return {
        minimum: minimum.value,
        maximum: maximum.value,
        average: total / entries.length,
        minimumTarget: { date: minimum.date, gameIdentifier: minimum.gameIdentifier },
        maximumTarget: { date: maximum.date, gameIdentifier: maximum.gameIdentifier },
    };
}
