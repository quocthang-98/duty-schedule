import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const DRIVE_METADATA_SCOPE = "https://www.googleapis.com/auth/drive.metadata.readonly";
const FORMS_BODY_SCOPE = "https://www.googleapis.com/auth/forms.body.readonly";
const FORMS_RESPONSE_SCOPE = "https://www.googleapis.com/auth/forms.responses.readonly";


export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          scope: `openid email profile ${DRIVE_METADATA_SCOPE} ${FORMS_BODY_SCOPE} ${FORMS_RESPONSE_SCOPE}`,
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        }
      }
    })
  ],
  pages: {
    signIn: "/login", // overrides NextAuth native login page with my /login page
  },
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      return session;
    }
  },
  session: {
    strategy: 'jwt',
  }
}

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST }
