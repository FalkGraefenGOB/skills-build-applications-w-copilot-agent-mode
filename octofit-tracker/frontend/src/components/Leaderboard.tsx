import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Ranking[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch((reason: Error) => setError(reason.message));
  }, []);

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals." loading={leaderboard === null && !error} error={error}>
      {leaderboard?.length === 0 && <p>No leaderboard rankings yet.</p>}
      {leaderboard?.map((entry) => (
        <p key={entry.teamName}>{entry.rank}. {entry.teamName}: {entry.totalPoints} points</p>
      ))}
    </CapabilityCard>
  );
}
