'use client'

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link";
import Image from "next/image";
import { normalizeVietnameseText } from "@/utils/dataProcessor";

export default function FormsFetcher() {
  const { data: session, status } = useSession(); // NextAuth
  const [forms, setForms] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const keyword = normalizeVietnameseText('trucphong'); // Only find the form with the keyword "Trực phòng"

  const fetchFormList = useCallback(async () => {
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
  }, [status]);

  useEffect(() => {
    fetchFormList();
  }, [fetchFormList]);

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
        <h1>Select a form for Scheduling</h1>
        {forms
          .filter(form => normalizeVietnameseText(form.name).includes(keyword))
          .map(form => (
            <Link key={form.id} href={`/forms/${form.id}`} className="flex my-4 gap-2">
              <Image src={form.iconLink} alt="" width={24} height={24} />
              <h2>{form.name}</h2>
            </Link>
          ))}
      </>
    )
  }
}