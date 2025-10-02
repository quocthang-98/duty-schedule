'use client'

import { signIn, signOut, useSession } from "next-auth/react"

export default function Header() {

  const { data: session, status } = useSession();

  const handleSignOut = () => {
    signOut({
      callbackUrl: "/", // After signing out, bring back the user to the welcoming page
    })
  };

  if (session) {
    // User is logged in
    return (
      <>
        <p>Hello {session.user.name}</p>
        <button onClick={handleSignOut}>
          Log out
        </button>
      </>
    )
  }
}