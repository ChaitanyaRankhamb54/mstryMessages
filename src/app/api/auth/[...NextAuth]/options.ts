import { Awaitable, NextAuthOptions, RequestInternal, User } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs";
import { UserModel } from "@/model/User";
import dbConnect from "@/lib/dbConnect";
import { signIn } from "next-auth/react";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "Credentials",
      name: "Credentials",
      credentials: {
        identifier: { label: "email or username", type: "text" },
        password: { label: "Password", type: "password" }
      },

      async authorize(credentials: any): Promise<any> {
        await dbConnect();

        try {
          const user = await UserModel.findOne({
            $or: [
              { email: credentials.identifier },
              { username: credentials.identifier }
            ]
          });

          if (!user) {
            throw new Error("User not found with this credentials.");
          }

          if (!user.isVerified) {
            throw new Error("Email is not verified. Please verify your email to proceed.");
          }

          const isPasswordMatched = await bcrypt.compare(credentials.password, user.password);

          if (isPasswordMatched) {
            return user
          } else {
            throw new Error("user credentials are incorrect.");
          }

        } catch (err: any) {
          throw new Error(err)
        }
      }
    })
  ],
  pages: {
    signIn: '/sign-in',
  },
  callbacks: {
    async jwt({ token, user }) {
      token._id = user._id?.toString();
      token.isVerified = user.isVerified;
      token.isAcceptingMessages = user.isAcceptingMessages;
      token.username = user.username;

      return token
    },
    async session({ session, token }) {
      session.user._id = token._id;
      session.user.isVerified = token.isVerified;
      session.user.isAcceptingMessages = token.isAcceptingMessages;
      session.user.username = token.username;
      return session
    },
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.USERAUTH_SECRET_KEY
} 