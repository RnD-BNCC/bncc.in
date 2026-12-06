import passport from 'passport'
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20'
import { findOrCreateOAuthUser, getOAuthCallbackUrl } from '../utils/auth/userAccount'

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            callbackURL: getOAuthCallbackUrl('google'),
        },
        async (_accessToken: string, _refreshToken: string, profile: Profile, done: (error: any, user?: any) => void) => {
            try {
                const email = profile.emails?.[0]?.value
                if (!email) return done(new Error('No email from Google'), null)

                const user = await findOrCreateOAuthUser({
                    email,
                    fullName: profile.displayName || 'Google User',
                })
                done(null, user)
            } catch (err) {
                done(err, null)
            }
        }
    )
)
