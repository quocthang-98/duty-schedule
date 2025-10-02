'use client'

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"

export default function FormsFetcher() {
  const { data: session, status } = useSession(); // NextAuth
  const [forms, setForms] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchFormList = async () => {
    if (status !== 'authenticated') return;

    setLoading(true);
    setError(null);
    setForms(null);

    try {
      const url = `/api/forms`;
      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Failed to fetch forms.`);
      }

      setForms(data);

    } catch (err) {
      console.error("Client fetch error: " + err);
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchFormList();
    }
  }, [status]);


  // NextAuth is initializing?
  if (status === 'loading') {
    return <p>Loading, please wait...</p>
  }

  // User is not authenticated?
  if (status === 'unauthenticated') {
    return (
      <p>Please sign in with a Google account to fetch Google Forms data.</p>
    )
  }

  // Data is fetching?
  if (loading) {
    return <p>Waiting for Google...</p>
  }

  // Tried to fetch but failed?
  if (error) {
    return (
      <>
        <p>Error fetching form: {error}</p>
        <button onClick={fetchFormList}>Try again</button>
      </>
    )
  }

  // Form list is ready?
  if (forms) {
    return (
      <>
        <h1>Here is all your forms</h1>
        <pre>
          {JSON.stringify(forms, null, 2)}
        </pre>
      </>
    )
  }
}