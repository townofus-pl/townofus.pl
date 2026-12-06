import { calculatePlayerStreaks } from './_calculatePlayerStreaks';

test('tracks personal game sequences, skips absences and retains historical records after reversal', () => {
    const result = calculatePlayerStreaks([
        { playerId: 1, name: 'A', win: 1 },
        { playerId: 2, name: 'B', win: 0 },
        { playerId: 2, name: 'B', win: 0 },
        { playerId: 1, name: 'A', win: 1 },
        { playerId: 2, name: 'B', win: 0 },
        { playerId: 1, name: 'A', win: 1 },
        { playerId: 2, name: 'B', win: 0 },
        { playerId: 1, name: 'A', win: 0 },
        { playerId: 2, name: 'B', win: 1 },
    ]);
    expect(result.wins).toEqual({ count: 3, players: [{ playerId: 1, name: 'A' }] });
    expect(result.losses).toEqual({ count: 4, players: [{ playerId: 2, name: 'B' }] });
});

test('returns every tied record holder and handles absent or empty streak categories', () => {
    expect(calculatePlayerStreaks([
        { playerId: 2, name: 'B', win: true },
        { playerId: 1, name: 'A', win: true },
    ])).toEqual({
        wins: { count: 1, players: [{ playerId: 1, name: 'A' }, { playerId: 2, name: 'B' }] },
        losses: { count: 0, players: [] },
    });
    expect(calculatePlayerStreaks([])).toEqual({ wins: { count: 0, players: [] }, losses: { count: 0, players: [] } });
});
