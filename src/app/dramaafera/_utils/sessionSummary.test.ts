import type { GameSummary, UIGameData } from '../_services/games/types';
import { buildSessionSummary, mergeSessionGames, type SessionGames } from './sessionSummary';

const date = '20261125';
const season = 4;

function rounds(numbers: number[], winner = 'Crewmate'): SessionGames {
  const games: GameSummary[] = numbers.map((number, index) => ({
    id: `${date}_18${String(number).padStart(2, '0')}`,
    date,
    gameNumber: index + 1,
    duration: '14:26',
    players: 0,
    winner,
    winnerColor: '',
    winCondition: '',
    map: 'Polus',
    winnerNames: [],
    winnerColors: {},
    allPlayerNames: [],
  }));
  const detailedGames: UIGameData[] = games.map(game => ({
    ...game,
    startTime: '',
    endTime: '',
    detailedStats: { playersData: [], events: [], meetings: [] },
  }));
  return { games, detailedGames };
}

test('replaces overlapping rounds, adds the newest and recalculates session totals', () => {
  const current = buildSessionSummary(date, season, rounds([1, 2, 3, 4]));
  const merged = mergeSessionGames(current, rounds([3, 4, 5], 'Impostor'));
  if (!merged) throw new Error('Expected overlapping rounds');
  const updated = buildSessionSummary(date, season, merged);

  expect(updated.games.map(game => game.gameNumber)).toEqual([1, 2, 3, 4, 5]);
  expect(updated.games.map(game => game.id)).toEqual(updated.detailedGames.map(game => game?.id));
  expect(updated.crewmateWins).toBe(2);
  expect(updated.impostorWins).toBe(3);
});

test('removes a deleted round from the refreshed end of the session', () => {
  const current = buildSessionSummary(date, season, rounds([1, 2, 3, 4, 5]));
  const recent = rounds([2, 3, 4]);
  const merged = mergeSessionGames(current, recent);

  expect(merged?.games.map(game => game.id)).toEqual(rounds([1, 2, 3, 4]).games.map(game => game.id));
});

test('uses a short snapshot as the entire session and requires a reload if the window has no overlap', () => {
  const current = buildSessionSummary(date, season, rounds([1, 2, 3, 4]));
  const short = rounds([1, 2]);

  expect(mergeSessionGames(current, short)).toEqual(short);
  expect(mergeSessionGames(current, rounds([6, 7, 8]))).toBeNull();
});
