import { Request } from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'
import { getClientIP } from '../utils/main/rateLimitHelpers'

const WINDOW_15_MINUTES_MS = 15 * 60 * 1000

const createAuthRateLimiter = (limit: number, message: string) =>
    rateLimit({
        windowMs: WINDOW_15_MINUTES_MS,
        limit,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        keyGenerator: (req: Request) => {
            const clientIp = getClientIP(req) || '127.0.0.1'
            return ipKeyGenerator(clientIp, 64)
        },
        message: { message },
    })

export const loginRateLimiter = createAuthRateLimiter(
    10,
    'Too many login attempts. Please try again in 15 minutes.'
)

export const registerRateLimiter = createAuthRateLimiter(
    10,
    'Too many registration attempts. Please try again in 15 minutes.'
)

export const passwordRecoveryRateLimiter = createAuthRateLimiter(
    5,
    'Too many password reset requests. Please try again in 15 minutes.'
)
