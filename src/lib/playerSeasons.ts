// Legacy roster entries belong to the 2025 squad; seasons share the existing team field.
export const LEGACY_PLAYER_SEASON = 2025;
export const PLAYER_TEAMS = [
  { value: 'senior', label: 'Dubai 7s Team' },
  { value: 'development', label: 'Senior Mens Team' },
  { value: 'touch', label: 'Touch Rugby' },
];
export function playerSquad(team: string): { team: string; year: number } {
  const [name, season] = team.split(':');
  return { team: name, year: /^\d{4}$/.test(season ?? '') ? Number(season) : LEGACY_PLAYER_SEASON };
}
export function seasonTeam(team: string, year: number): string {
  if (!PLAYER_TEAMS.some(squad => squad.value === team) || !Number.isInteger(year) || year < 2023 || year > 2099) {
    throw new Error('Choose a valid squad and season between 2023 and 2099.');
  }
  return `${team}:${year}`;
}
export function playerSeasonLabel(team: string): string {
  const squad = playerSquad(team);
  return `${PLAYER_TEAMS.find(item => item.value === squad.team)?.label ?? squad.team} · ${squad.year}`;
}
