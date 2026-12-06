import type { UIGameData, UIPlayerData } from '../_services/games/types';
import { determineTeam, normalizeRoleName } from './gameUtils';
import { categorize, roleLabel } from './statsBreakdown';
import { Teams } from '@/constants/teams';

function summarize(values: number[]) {
  if (!values.length) return null;
  const total = values.reduce((sum, value) => sum + value, 0);
  return { min: Math.min(...values), max: Math.max(...values), total, average: total / values.length };
}

export function sessionHighlights(games: readonly (UIGameData | null)[], seasonId: number) {
  const players = new Map<string, {
    name: string; correctKills: number; incorrectKills: number;
    correctGuesses: number; incorrectGuesses: number;
    tasks: number; availableTasks: number; unknownTasks: boolean; survived: number;
  }>();
  const streaks: { name: string; rounds: number[] }[] = [];
  const activeStreaks = new Map<string, number[]>();
  const soloWins: { names: string[]; role: string; round: number }[] = [];
  const pentaKills: { name: string; kills: number; role: string; round: number }[] = [];
  const durations: number[] = [];
  const counts: number[] = [];
  const survivedMaxima: number[] = [];
  let missingGames = 0;
  const finishStreak = (name: string) => {
    const rounds = activeStreaks.get(name);
    if (rounds && rounds.length >= 3) streaks.push({ name, rounds: [...rounds] });
    activeStreaks.delete(name);
  };
  const initialRole = (p: UIPlayerData) => p.roleHistory?.[0] || p.role;
  const finalRole = (p: UIPlayerData) => p.roleHistory?.at(-1) || p.role;

  // Day tables supply games in chronological order; keep the same round numbers.
  games.forEach((game, index) => {
    if (!game) {
      missingGames++;
      // Missing data is not a known absence: do not invent a streak across it.
      [...activeStreaks.keys()].forEach(finishStreak);
      return;
    }
    const round = index + 1;
    const participants = game.detailedStats.playersData;
    counts.push(participants.length);
    const duration = (Date.parse(game.endTime) - Date.parse(game.startTime)) / 1000;
    if (Number.isFinite(duration) && duration >= 0) durations.push(duration);
    survivedMaxima.push(Math.max(0, ...participants.map(p => p.originalStats.survivedRounds ?? p.survivedRounds)));
    const initialImpostors = participants.filter(p => determineTeam(initialRole(p), seasonId) === Teams.Impostor);
    const vampires = participants.filter(p => p.win && normalizeRoleName(finalRole(p), seasonId) === 'Vampire');
    if (vampires.length) soloWins.push({ names: vampires.map(p => p.nickname), role: 'Vampire', round });

    participants.forEach(p => {
      const row = players.get(p.nickname) ?? {
        name: p.nickname, correctKills: 0, incorrectKills: 0, correctGuesses: 0,
        incorrectGuesses: 0, tasks: 0, availableTasks: 0, unknownTasks: false, survived: 0,
      };
      players.set(p.nickname, row);
      const categories = categorize(p.originalStats, seasonId, finalRole(p));
      row.correctKills += categories.kills.correct;
      row.incorrectKills += categories.kills.incorrect;
      row.correctGuesses += categories.guesses.correct;
      row.incorrectGuesses += categories.guesses.incorrect;
      row.survived += p.originalStats.survivedRounds ?? p.survivedRounds;
      if (determineTeam(initialRole(p), seasonId) === Teams.Crewmate) {
        row.tasks += p.originalStats.completedTasks;
        const available = p.totalTasks ?? game.maxTasks;
        if (available === undefined) row.unknownTasks = true;
        else row.availableTasks += available;
      }
      if (p.win) activeStreaks.set(p.nickname, [...(activeStreaks.get(p.nickname) ?? []), round]);
      else finishStreak(p.nickname);
      const kills = categories.kills.correct + categories.kills.incorrect;
      if (kills >= 5) pentaKills.push({ name: p.nickname, kills, role: roleLabel(finalRole(p), seasonId), round });
      const team = determineTeam(finalRole(p), seasonId);
      if (p.win && !vampires.includes(p) && (
        team === Teams.Neutral || team === Teams.Assailant ||
        (team === Teams.Impostor && initialImpostors.length === 1 && initialImpostors[0] === p)
      )) soloWins.push({ names: [p.nickname], role: roleLabel(finalRole(p), seasonId), round });
    });
  });
  [...activeStreaks.keys()].forEach(finishStreak);
  const rows = [...players.values()];
  const totals = rows.reduce((sum, row) => ({
    tasks: sum.tasks + row.tasks, availableTasks: sum.availableTasks + row.availableTasks,
    correctKills: sum.correctKills + row.correctKills, incorrectKills: sum.incorrectKills + row.incorrectKills,
    correctGuesses: sum.correctGuesses + row.correctGuesses, incorrectGuesses: sum.incorrectGuesses + row.incorrectGuesses,
    unknownTasks: sum.unknownTasks || row.unknownTasks,
  }), { tasks: 0, availableTasks: 0, correctKills: 0, incorrectKills: 0, correctGuesses: 0, incorrectGuesses: 0, unknownTasks: false });
  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'pl');
  return {
    missingGames, totals, playerCounts: summarize(counts), uniquePlayers: players.size,
    durations: summarize(durations), missingDurations: counts.length - durations.length,
    survivedRounds: summarize(survivedMaxima),
    streaks: streaks.sort((a, b) => b.rounds.length - a.rounds.length || byName(a, b)),
    soloWins, pentaKills: pentaKills.sort((a, b) => b.kills - a.kills || byName(a, b)),
    tenKills: rows.filter(p => p.correctKills + p.incorrectKills >= 10)
      .sort((a, b) => (b.correctKills + b.incorrectKills) - (a.correctKills + a.incorrectKills) || byName(a, b)),
    tasks: rows.filter(p => !p.unknownTasks && p.availableTasks > 0)
      .sort((a, b) => b.tasks / b.availableTasks - a.tasks / a.availableTasks || b.tasks - a.tasks || byName(a, b)).slice(0, 5),
    guesses: rows.filter(p => p.correctGuesses > 0).sort((a, b) => b.correctGuesses - a.correctGuesses || byName(a, b)),
    survivors: rows.filter(p => p.survived > 0).sort((a, b) => b.survived - a.survived || byName(a, b)).slice(0, 5),
  };
}
