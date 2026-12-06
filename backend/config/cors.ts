import { CorsOptions } from 'cors'

const DEV_LOCAL_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000']

export const normalizeOrigin = (url: string): string => url.trim().replace(/\/+$/, '')

export const buildAllowedOrigins = (env: NodeJS.ProcessEnv = process.env): Set<string> => {
    const extraOrigins = env.CORS_ORIGINS ? env.CORS_ORIGINS.split(',') : []
    const devOrigins = env.NODE_ENV !== 'production' ? DEV_LOCAL_ORIGINS : []

    const candidates = [env.FRONTEND_URL, ...extraOrigins, ...devOrigins]
        .filter((origin): origin is string => Boolean(origin && origin.trim()))
        .map(normalizeOrigin)

    return new Set(candidates)
}

export const createCorsOptions = (env: NodeJS.ProcessEnv = process.env): CorsOptions => {
    const allowedOrigins = buildAllowedOrigins(env)

    return {
        origin: (origin, callback) => {
            // Allow non-browser or same-origin requests that omit the Origin header.
            if (!origin) return callback(null, true)
            return callback(null, allowedOrigins.has(normalizeOrigin(origin)))
        },
        credentials: true,
    }
}
