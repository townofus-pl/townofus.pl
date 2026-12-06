import { sessionHighlights } from './sessionHighlights';
import type { UIGameData, UIPlayerData } from '../_services/games/types';

function player(name: string, role = 'Crewmate', stats: Partial<UIPlayerData['originalStats']> = {}): UIPlayerData {
  const originalStats: UIPlayerData['originalStats'] = {
    playerName: name, roleHistory: [role], modifiers: [], win: false, initialRolePoints: 0,
    correctKills: 0, incorrectKills: 0, correctProsecutes: 0, incorrectProsecutes: 0,
    correctGuesses: 0, incorrectGuesses: 0, correctDeputyShoots: 0, incorrectDeputyShoots: 0,
    correctJailorExecutes: 0, incorrectJailorExecutes: 0, correctProtects: 0, incorrectProtects: 0,
    correctWardenFortifies: 0, incorrectWardenFortifies: 0, janitorCleans: 0, completedTasks: 0,
    survivedRounds: 0, correctAltruistRevives: 0, incorrectAltruistRevives: 0,
    correctSwaps: 0, incorrectSwaps: 0, totalPoints: 0, ...stats,
  };
  return {
    ...originalStats, nickname: name, role, roleHistory: originalStats.roleHistory, roleColor: '',
    modifierColors: [], team: '', survived: true, tasksCompleted: originalStats.completedTasks,
    kills: originalStats.correctKills + originalStats.incorrectKills, deaths: 0,
    survivedRounds: originalStats.survivedRounds ?? 0, originalStats,
  };
}

let sequence = 0;
function game(playersData: UIPlayerData[], seconds = 60): UIGameData {
  return {
    id: `game-${++sequence}`, date: '20261106', gameNumber: 1,
    startTime: '2026-11-06T18:00:00Z', endTime: new Date(Date.parse('2026-11-06T18:00:00Z') + seconds * 1000).toISOString(),
    duration: '', map: '', winner: '', winnerColor: '', winCondition: '', winnerNames: [], winnerColors: {},
    players: playersData.length, maxTasks: 10, detailedStats: { playersData, events: [], meetings: [] },
  };
}

describe('sessionHighlights', () => {
  it('skips absences, ends on losses and reports every maximal streak including the final one', () => {
    const win = () => player('A', 'Crewmate', { win: true });
    const games = [game([win()]), game([]), game([win()]), game([win()]), game([player('A')]),
      game([win()]), game([win()]), game([win()]), game([win()])];
    expect(sessionHighlights(games, 4).streaks).toEqual([
      { name: 'A', rounds: [6, 7, 8, 9] }, { name: 'A', rounds: [1, 3, 4] },
    ]);
  });

  it('groups vampire wins, counts neutral wins, and requires a single initial impostor', () => {
    const imp = () => player('I', 'Impostor', { win: true });
    const result = sessionHighlights([
      game([player('X', 'Vampire', { win: true }), player('Y', 'Vampire', { win: true })]),
      game([imp(), player('J', 'Impostor')]), game([imp()]),
      game([player('N', 'Jester', { win: true })]),
      game([player('T', 'Impostor', { win: true, roleHistory: ['Crewmate', 'Impostor'] })]),
    ], 4);
    expect(result.soloWins).toEqual([
      { names: ['X', 'Y'], role: 'Vampire', round: 1 },
      { names: ['I'], role: 'Impostor', round: 3 },
      { names: ['N'], role: 'Jester', round: 4 },
    ]);
  });

  it('keeps kill categories separate from guesses and includes exact 5/10 thresholds', () => {
    const p = () => player('A', 'Deputy', { correctKills: 2, incorrectKills: 1,
      correctDeputyShoots: 1, incorrectJailorExecutes: 1, correctGuesses: 3, incorrectGuesses: 2 });
    const result = sessionHighlights([game([p()]), game([p()])], 4);
    expect(result.pentaKills.map(p => p.kills)).toEqual([5, 5]);
    expect(result.tenKills).toHaveLength(1);
    expect(result.totals).toMatchObject({ correctKills: 6, incorrectKills: 4, correctGuesses: 6, incorrectGuesses: 4 });
  });

  it('ranks task percentages with completed-task tiebreak, only using initial crew roles', () => {
    const second = game([player('B', 'Crewmate', { completedTasks: 10 }), player('A', 'Impostor', { completedTasks: 50 })]);
    const result = sessionHighlights([
      game([player('A', 'Crewmate', { completedTasks: 10 }), player('B', 'Crewmate', { completedTasks: 10 }),
        player('C', 'Crewmate', { completedTasks: 9 })]), second,
    ], 4);
    expect(result.tasks.map(p => p.name)).toEqual(['B', 'A', 'C']);
    expect(result.totals).toMatchObject({ tasks: 39, availableTasks: 40 });
  });

  it('summarizes game maxima separately from individual survival totals', () => {
    const result = sessionHighlights([
      game([player('A', 'Crewmate', { survivedRounds: 2 }), player('B', 'Crewmate', { survivedRounds: 4 })], 120),
      game([player('A', 'Crewmate', { survivedRounds: 6 })], 360),
    ], 4);
    expect(result.survivedRounds).toEqual({ min: 4, max: 6, total: 10, average: 5 });
    expect(result.survivors[0]).toMatchObject({ name: 'A', survived: 8 });
    expect(result.playerCounts).toEqual({ min: 1, max: 2, total: 3, average: 1.5 });
    expect(result.uniquePlayers).toBe(2);
    expect(result.durations).toEqual({ min: 120, max: 360, total: 480, average: 240 });
  });

  it('does not fabricate percentages or streaks across unavailable data; handles empty sessions', () => {
    const unknown = game([player('A', 'Crewmate', { win: true, completedTasks: 5 })]);
    delete unknown.maxTasks;
    const win = () => game([player('A', 'Crewmate', { win: true })]);
    const result = sessionHighlights([win(), win(), null, unknown], 4);
    expect(result.streaks).toEqual([]);
    expect(result.tasks).toEqual([]);
    expect(result.totals.unknownTasks).toBe(true);
    expect(result.missingGames).toBe(1);
    expect(sessionHighlights([], 4)).toMatchObject({ playerCounts: null, durations: null, survivedRounds: null, uniquePlayers: 0 });
  });
});
