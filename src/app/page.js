'use client'

import { signIn } from "next-auth/react";

export default function Homepage() {

  const handleGoogleSignIn = () => {
    signIn("google", {
      callbackUrl: '/menu',
    });
  };

  return (
    <button onClick={handleGoogleSignIn}>
      Sign In with Google
    </button>
  )
}