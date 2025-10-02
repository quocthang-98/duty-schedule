'use client'

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"

export default function ResponsesFetcher({ formId, onDataFetched }) {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchResponses = async () => {
    if (status !== 'authenticated') return;

    setLoading(true);
    setError(null);

    try {
      const url = `/api/forms/responses?formId=${formId}`;
      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Failed to fetch form responses.`);
      }

      if (onDataFetched) {
        onDataFetched(data);
      }

    } catch (err) {
      console.error("Client fetch error: " + err);
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchResponses();
    }
  }, [status]);

  // NextAuth is initializing? / Fetching data?
  if (status === 'loading' || loading) {
    return <p>Loading, please wait...</p>
  }

  // User is not authenticated?
  if (status === 'unauthenticated') {
    return (
      <p>Please sign in with a Google account to fetch Google Forms data.</p>
    )
  }

  // Tried to fetch but failed?
  if (error) {
    return (
      <>
        <p>Error fetching form: {error}</p>
        <button onClick={fetchResponses}>Try again</button>
      </>
    )
  }

  // Successful
  if (responses) {
    return (
      <>
        <pre>{JSON.stringify(responses, null, 2)}</pre>
      </>
    )
  }
}