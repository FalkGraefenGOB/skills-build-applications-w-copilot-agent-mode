import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((reason: Error) => setError(reason.message));
  }, []);

  return (
    <CapabilityCard title="Teams" description="Manage teams and members." loading={teams === null && !error} error={error}>
      {teams?.length === 0 && <p>No teams available.</p>}
      {teams?.map((team) => (
        <p key={team.name}>{team.name}{team.members?.length ? ` - ${team.members.join(', ')}` : ''}</p>
      ))}
    </CapabilityCard>
  );
}
