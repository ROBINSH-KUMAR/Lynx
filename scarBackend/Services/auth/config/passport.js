import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { User } from "../models/user.model.js";
import crypto from "node:crypto";

const getHighQualityAvatar = (profile) => {
  return profile.photos?.[0]?.value?.replace(/=s\d+-c$/, "=s256-c") || null;
};

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      scope: ["profile", "email"],
    },

    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value?.toLowerCase();

        const emailVerified = profile._json?.email_verified === true;

        if (!email || !emailVerified) {
          return done(new Error("Verified Google email is required"), null);
        }

        let user = await User.findOne({
          googleId: profile.id,
        });

        if (user) {
          if (profile.photos?.[0]?.value) {
            user.avatar = getHighQualityAvatar(profile);
            await user.save();
          }

          return done(null, user);
        }

        // Check whether an account already exists
        user = await User.findOne({ email });

        if (user) {
          // Link Google account to existing user
          user.googleId = profile.id;
          user.isEmailVerified = true;

          if (!user.avatar) {
            user.avatar = getHighQualityAvatar(profile);
          }

          await user.save();

          return done(null, user);
        }

        // Generate username
        // Generate username
        const baseUsername = (
          profile.displayName?.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() ||
          "user"
        ).slice(0, 12);

        const userName = `${baseUsername}${crypto.randomInt(100, 1000)}`;

        // Create new Google user
        user = await User.create({
          googleId: profile.id,
          fullName: profile.displayName || "Google User",
          email,
          userName,
          avatar: getHighQualityAvatar(profile),
          isEmailVerified: true,
        });

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    },
  ),
);

export default passport;
