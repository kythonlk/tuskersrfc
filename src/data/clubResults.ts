import type { Fixture } from '../lib/supabase';

// Scores supplied in the club championship article; exact match dates were not supplied.
export const championshipResults: Fixture[] = [
  {
    "id": "dubai-7s-2026-bowl-final",
    "home_team": "Dubai Tuskers RFC",
    "away_team": "Kerry Middle East Rugby",
    "home_score": 21,
    "away_score": 12,
    "competition": "Emirates Dubai Rugby 7s 2026 – Gulf Men’s Social – Bowl Final",
    "status": "completed",
    "match_date": "",
    "date_label": "2026 tournament",
    "venue": "The 7s Stadium",
    "home_team_logo": "/images/teams/tuskers-mark.webp",
    "away_team_logo": "/images/teams/kerry.webp",
    "created_at": "2026-12-01T12:00:00Z"
  },
  {
    "id": "dubai-7s-2026-bowl-semi-final",
    "home_team": "Dubai Tuskers RFC",
    "away_team": "Powerworks Dragons Bench Boys",
    "home_score": 22,
    "away_score": 10,
    "competition": "Emirates Dubai Rugby 7s 2026 – Gulf Men’s Social – Bowl Semi-Final",
    "status": "completed",
    "match_date": "",
    "date_label": "2026 tournament",
    "venue": "The 7s Stadium",
    "home_team_logo": "/images/teams/tuskers-mark.webp",
    "away_team_logo": "/images/teams/dragons.webp",
    "created_at": "2026-12-01T12:00:00Z"
  },
  {
    "id": "dubai-7s-2026-bowl-quarter-final",
    "home_team": "Dubai Tuskers RFC",
    "away_team": "MRFC Men’s",
    "home_score": 24,
    "away_score": 5,
    "competition": "Emirates Dubai Rugby 7s 2026 – Gulf Men’s Social – Bowl Quarter-Final",
    "status": "completed",
    "match_date": "",
    "date_label": "2026 tournament",
    "venue": "The 7s Stadium",
    "home_team_logo": "/images/teams/tuskers-mark.webp",
    "away_team_logo": "/images/teams/mrfc.webp",
    "created_at": "2026-12-01T12:00:00Z"
  },
  {
    "id": "dubai-7s-2026-pool-riyadh",
    "home_team": "Dubai Tuskers RFC",
    "away_team": "Riyadh Warriors Elite",
    "home_score": 17,
    "away_score": 26,
    "competition": "Emirates Dubai Rugby 7s 2026 – Gulf Men’s Social – Pool B",
    "status": "completed",
    "match_date": "",
    "date_label": "2026 tournament",
    "venue": "The 7s Stadium",
    "home_team_logo": "/images/teams/tuskers-mark.webp",
    "away_team_logo": "/images/teams/riyadh.webp",
    "created_at": "2026-12-01T12:00:00Z"
  },
  {
    "id": "dubai-7s-2026-pool-knights",
    "home_team": "Dubai Tuskers RFC",
    "away_team": "Dubai Knights",
    "home_score": 0,
    "away_score": 38,
    "competition": "Emirates Dubai Rugby 7s 2026 – Gulf Men’s Social – Pool B",
    "status": "completed",
    "match_date": "",
    "date_label": "2026 tournament",
    "venue": "The 7s Stadium",
    "home_team_logo": "/images/teams/tuskers-mark.webp",
    "away_team_logo": "/images/teams/knights.webp",
    "created_at": "2026-12-01T12:00:00Z"
  },
  {
    "id": "dubai-7s-2026-pool-tigers",
    "home_team": "Dubai Tuskers RFC",
    "away_team": "Dubai Tigers Social",
    "home_score": 5,
    "away_score": 31,
    "competition": "Emirates Dubai Rugby 7s 2026 – Gulf Men’s Social – Pool B",
    "status": "completed",
    "match_date": "",
    "date_label": "2026 tournament",
    "venue": "The 7s Stadium",
    "home_team_logo": "/images/teams/tuskers-mark.webp",
    "away_team_logo": "/images/news/rugby-team.svg",
    "created_at": "2026-12-01T12:00:00Z"
  },
  {
    "id": "dubai-7s-2026-pool-bahrain",
    "home_team": "Dubai Tuskers RFC",
    "away_team": "Bahrain Rugby Club – The 1971s",
    "home_score": 42,
    "away_score": 0,
    "competition": "Emirates Dubai Rugby 7s 2026 – Gulf Men’s Social – Pool B",
    "status": "completed",
    "match_date": "",
    "date_label": "2026 tournament",
    "venue": "The 7s Stadium",
    "home_team_logo": "/images/teams/tuskers-mark.webp",
    "away_team_logo": "/images/teams/bahrain.webp",
    "created_at": "2026-12-01T12:00:00Z"
  }
];

export function includeClubResults(fixtures: Fixture[]): Fixture[] {
  const clubIds = new Set(championshipResults.map(result => result.id));
  return [...championshipResults, ...fixtures.filter(fixture => !clubIds.has(fixture.id))];
}
