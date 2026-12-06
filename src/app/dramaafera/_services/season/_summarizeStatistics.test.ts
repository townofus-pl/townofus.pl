import { summarizeStatistics } from './_summarizeStatistics';

test('keeps the matching game and date for each extreme and averages all entries', () => {
    const result = summarizeStatistics([
        { date: '2026-11-01', gameIdentifier: '20261101_1800', value: 600 },
        { date: '2026-11-01', gameIdentifier: '20261101_1900', value: 1200 },
        { date: '2026-11-02', gameIdentifier: '20261102_1800', value: 300 },
    ]);
    expect(result).toEqual({
        minimum: 300, maximum: 1200, average: 700,
        minimumTarget: { date: '2026-11-02', gameIdentifier: '20261102_1800' },
        maximumTarget: { date: '2026-11-01', gameIdentifier: '20261101_1900' },
    });
});

test('ties retain the first chronological session and empty inputs have no summary', () => {
    const entries = [
        { date: '2026-11-01', gameIdentifier: null, value: 0 },
        { date: '2026-11-02', gameIdentifier: null, value: 0 },
    ];
    expect(summarizeStatistics(entries)).toMatchObject({
        minimum: 0, maximum: 0, average: 0,
        minimumTarget: { date: '2026-11-01', gameIdentifier: null },
        maximumTarget: { date: '2026-11-01', gameIdentifier: null },
    });
    expect(summarizeStatistics([])).toBeNull();
});
