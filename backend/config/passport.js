const passport = require('passport');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const hasGoogleCredentials = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

if (hasGoogleCredentials) {
  const GoogleStrategy = require('passport-google-oauth20').Strategy;

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5001/api/auth/google/callback',
        passReqToCallback: false,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const profileEmail = profile.emails?.[0]?.value;
          const profileAvatar = profile.photos?.[0]?.value || '';
          let user = await User.findOne({ googleId: profile.id });
          if (user) {
            return done(null, { user, token: generateToken(user._id) });
          }

          if (profileEmail) {
            const existingEmail = await User.findOne({ email: profileEmail });
            if (existingEmail) {
              existingEmail.googleId = profile.id;
              existingEmail.avatar = profileAvatar;
              existingEmail.provider = 'google';
              existingEmail.emailVerified = true;

              if (existingEmail.password) {
                await User.updateOne(
                  { _id: existingEmail._id },
                  { $unset: { password: '' } }
                );
                existingEmail.password = undefined;
              }

              await existingEmail.save({ validateBeforeSave: false });
              return done(null, { user: existingEmail, token: generateToken(existingEmail._id) });
            }
          }

          user = await User.create({
            name: profile.displayName,
            email: profileEmail,
            googleId: profile.id,
            avatar: profileAvatar,
            provider: 'google',
            emailVerified: true,
          });

          return done(null, { user, token: generateToken(user._id) });
        } catch (err) {
          console.error('[Google OAuth] Strategy error:', err.message);
          return done(err, null);
        }
      }
    )
  );

} else {
  console.warn('[Google OAuth] Skipped — GOOGLE_CLIENT_ID and/or GOOGLE_CLIENT_SECRET not set.');
}

module.exports = { passport, hasGoogleCredentials };
