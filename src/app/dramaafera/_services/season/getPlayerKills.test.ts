import { DatabaseSync } from 'node:sqlite';
import { getDatabaseClient } from '../db';
import { getPlayerKills } from './getPlayerKills';

jest.mock('../db', () => ({ getDatabaseClient: jest.fn() }));

test('counts legacy and event kills without guesses/prosecutes, includes zeroes, and filters season/deletions', async () => {
    const db = new DatabaseSync(':memory:');
    try {
        db.exec(`
            CREATE TABLE games (id INTEGER, season INTEGER, modVersion TEXT, deletedAt TEXT);
            CREATE TABLE players (id INTEGER, name TEXT, deletedAt TEXT);
            CREATE TABLE game_player_statistics (gameId INTEGER, playerId INTEGER,
                correctKills INTEGER DEFAULT 0, incorrectKills INTEGER DEFAULT 0,
                correctDeputyShoots INTEGER DEFAULT 0, incorrectDeputyShoots INTEGER DEFAULT 0,
                correctJailorExecutes INTEGER DEFAULT 0, incorrectJailorExecutes INTEGER DEFAULT 0);
            CREATE TABLE game_actions (gameId INTEGER, performerId INTEGER, type TEXT,
                performerRole TEXT, detail TEXT, deletedAt TEXT);
            INSERT INTO games VALUES (1,2,NULL,NULL),(2,2,'v2',NULL),(3,3,'v2',NULL),(4,2,'v2','deleted');
            INSERT INTO players VALUES (1,'Alice',NULL),(2,'Bob',NULL),(3,'Zero',NULL),(4,'Deleted','deleted');
            INSERT INTO game_player_statistics VALUES (1,1,1,1,1,1,1,1),(2,1,99,0,0,0,0,0);
            INSERT INTO game_player_statistics (gameId,playerId) VALUES (2,2),(2,3),(2,4),(3,2),(4,2);
            INSERT INTO game_actions VALUES
                (2,1,'kill','Impostor',NULL,NULL),
                (2,2,'kill','Deputy','{}',NULL),
                (2,2,'kill','Jailor','{"isGuess":false}',NULL),
                (2,2,'kill','Sheriff','{"isGuess":true}',NULL),
                (2,2,'kill','Prosecutor',NULL,NULL),
                (2,2,'death','Impostor',NULL,NULL),
                (2,2,'kill','Impostor',NULL,'deleted'),
                (2,4,'kill','Impostor',NULL,NULL),
                (3,2,'kill','Impostor',NULL,NULL),
                (4,2,'kill','Impostor',NULL,NULL);
        `);
        const $queryRaw = async (parts: TemplateStringsArray, ...values: number[]) => db.prepare(parts.join('?')).all(...values);
        jest.mocked(getDatabaseClient).mockResolvedValue({ $queryRaw } as unknown as NonNullable<Awaited<ReturnType<typeof getDatabaseClient>>>);
        expect(await getPlayerKills(2)).toEqual([
            { playerId: 1, name: 'Alice', kills: 7 },
            { playerId: 2, name: 'Bob', kills: 2 },
            { playerId: 3, name: 'Zero', kills: 0 },
        ]);
        expect(await getPlayerKills(99)).toEqual([]);
    } finally {
        db.close();
    }
});
