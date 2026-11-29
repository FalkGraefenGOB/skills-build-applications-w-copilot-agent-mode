import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = { title: string; reason: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ suggestions: Suggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch((reason: Error) => setError(reason.message));
  }, []);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." loading={suggestions === null && !error} error={error}>
      {suggestions?.length === 0 && <p>No workout suggestions available.</p>}
      {suggestions?.map((suggestion) => (
        <article key={suggestion.title}>
          <p><strong>{suggestion.title}</strong></p>
          {suggestion.reason && <p>{suggestion.reason}</p>}
        </article>
      ))}
    </CapabilityCard>
  );
}
