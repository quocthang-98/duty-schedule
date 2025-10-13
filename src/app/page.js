'use client'

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Homepage() {

  const { status } = useSession();
  const router = useRouter();

  const handleGoogleSignIn = () => {
    signIn("google", {
      callbackUrl: '/menu',
    });
  };

  // If logged in already, push back to menu
  if (status === 'authenticated') {
    router.push('/menu');
    return null;
  }

  if (status === 'loading') {
    return (
      <p>Please wait...</p>
    )
  }

  if (status === 'unauthenticated') {
    return (
      <button onClick={handleGoogleSignIn}>
        Sign In with Google
      </button>
    )
  }
}