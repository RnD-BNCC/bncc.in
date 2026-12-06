import passport from 'passport'
import { Strategy as GitHubStrategy, Profile } from 'passport-github2'
import { findOrCreateOAuthUser, getOAuthCallbackUrl } from '../utils/auth/userAccount'

passport.use(
    new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID as string,
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
            callbackURL: getOAuthCallbackUrl('github'),
            scope: ['user:email'],
        },
        async (_accessToken: string, _refreshToken: string, profile: Profile, done: (error: any, user?: any) => void) => {
            try {
                const email = profile.emails?.[0]?.value
                if (!email) return done(new Error('GitHub email required'), null)

                const user = await findOrCreateOAuthUser({
                    email,
                    fullName: profile.displayName || profile.username || 'GitHub User',
                })
                done(null, user)
            } catch (err) {
                done(err, null)
            }
        }
    )
)
