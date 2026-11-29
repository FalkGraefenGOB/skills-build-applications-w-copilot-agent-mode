import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch((reason: Error) => setError(reason.message));
  }, []);

  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points." loading={activities === null && !error} error={error}>
      {activities?.length === 0 && <p>No activities recorded.</p>}
      {activities?.map((activity, index) => (
        <p key={`${activity.type}-${index}`}>{activity.type}: {activity.minutes} minutes, {activity.points} points</p>
      ))}
    </CapabilityCard>
  );
}
