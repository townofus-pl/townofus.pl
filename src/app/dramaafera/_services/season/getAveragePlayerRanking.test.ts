import { DatabaseSync } from 'node:sqlite';
import { getDatabaseClient } from '../db';
import { getAveragePlayerRanking } from './getAveragePlayerRanking';

jest.mock('../db', () => ({ getDatabaseClient: jest.fn() }));

test('averages from first league participation, including absences, while veterans use the entire season', async () => {
    const db = new DatabaseSync(':memory:');
    try {
        db.exec(`
            CREATE TABLE games (id INTEGER, season INTEGER, deletedAt TEXT, startTime TEXT);
            CREATE TABLE players (id INTEGER, name TEXT, deletedAt TEXT);
            CREATE TABLE game_player_statistics (gameId INTEGER, playerId INTEGER);
            CREATE TABLE player_rankings (id INTEGER, playerId INTEGER, gameId INTEGER, score REAL, season INTEGER, deletedAt TEXT);
            INSERT INTO games VALUES (1,2,NULL,'2026-01-01'),(2,2,NULL,'2026-01-02'),(3,2,NULL,'2026-01-03'),(4,3,NULL,'2026-02-01'),(5,2,'deleted','2026-01-04'),(6,1,NULL,'2025-01-01');
            INSERT INTO players VALUES (1,'Alice',NULL),(2,'Bob',NULL),(3,'Deleted','deleted'),(4,'Veteran',NULL);
            INSERT INTO game_player_statistics VALUES (1,1),(2,1),(2,2),(1,3),(4,1),(5,1),(6,4),(3,4);
            INSERT INTO player_rankings VALUES
                (1,1,NULL,2000,2,NULL),
                (2,1,1,2100,2,NULL),(3,1,2,2200,2,NULL),(4,1,3,2150,2,NULL),
                (5,2,1,2000,2,NULL),(6,2,2,2000,2,NULL),(7,2,3,2100,2,NULL),
                (8,1,4,9999,3,NULL),(9,1,5,9999,2,NULL),
                (10,1,1,9999,2,'deleted'),(11,3,1,9999,2,NULL),
                (12,2,3,2200,2,NULL),(13,1,1,9999,3,NULL),
                (14,4,1,2000,2,NULL),(15,4,2,2000,2,NULL),(16,4,3,2300,2,NULL);
        `);
        const $queryRaw = async (parts: TemplateStringsArray, ...values: number[]) => db.prepare(parts.join('?')).all(...values);
        jest.mocked(getDatabaseClient).mockResolvedValue({ $queryRaw } as unknown as NonNullable<Awaited<ReturnType<typeof getDatabaseClient>>>);
        expect(await getAveragePlayerRanking(2)).toEqual([
            { playerId: 1, name: 'Alice', average: 2150 },
            { playerId: 2, name: 'Bob', average: 2100 },
            { playerId: 4, name: 'Veteran', average: 2100 },
        ]);
        expect(await getAveragePlayerRanking(99)).toEqual([]);
    } finally {
        db.close();
    }
});
