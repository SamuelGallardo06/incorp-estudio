import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

const adminEmailEnv = process.env.ADMIN_EMAIL?.trim().toLowerCase();

const CORREOS_ADMINISTRADORES = [adminEmailEnv].filter(
  (correo): correo is string => Boolean(correo)
);

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  callbacks: {
    async signIn({ user }: { user: { email?: string | null } }) {
      const emailUsuario = user?.email?.trim().toLowerCase();
      if (emailUsuario && CORREOS_ADMINISTRADORES.includes(emailUsuario)) {
        return true;
      }
      return false;
    },
  },
  pages: {
    signIn: '/admin/dashboard',
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };