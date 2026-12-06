import { Request } from 'express'
import crypto from 'crypto'
import { RateLimitAttempt } from '../../models/rateLimitAttempt'

interface BlockStatus {
    blocked: boolean
    blockedUntil?: number
    attempts?: number
}

interface IncrementResult {
    attempts: number
    blocked: boolean
    blockedUntil?: number
}

const MAX_ATTEMPTS = 5
const BLOCK_DURATION_MS = 3 * 60 * 60 * 1000
const ATTEMPT_TTL_MS = 24 * 60 * 60 * 1000

export const getClientIP = (req: Request): string => {
    const cfConnectingIP = req.headers['cf-connecting-ip']
    if (cfConnectingIP) {
        return (Array.isArray(cfConnectingIP) ? cfConnectingIP[0] : cfConnectingIP).trim()
    }

    const xForwardedFor = req.headers['x-forwarded-for']
    if (xForwardedFor) {
        const ip = Array.isArray(xForwardedFor) ? xForwardedFor[0] : xForwardedFor.split(',')[0]
        return ip.trim()
    }

    const xRealIP = req.headers['x-real-ip']
    if (xRealIP) {
        return (Array.isArray(xRealIP) ? xRealIP[0] : xRealIP).trim()
    }

    return req.ip || req.socket.remoteAddress || ''
}

export const getClientId = (req: Request, customUrl: string): string => {
    const ip = getClientIP(req)
    return `${customUrl}_${ip}`
}

export const getUserIdentifier = (req: Request, simulatedIP?: string): string => {
    const ip = simulatedIP || getClientIP(req)
    const userAgent = req.get('user-agent') || ''
    return crypto.createHash('sha256').update(`${ip}-${userAgent}`).digest('hex')
}

export const isBlocked = async (clientId: string): Promise<BlockStatus> => {
    const data = await RateLimitAttempt.findOne({ clientId }).lean()
    if (!data) return { blocked: false }

    const now = Date.now()
    const blockedUntilMs = data.blockedUntil ? new Date(data.blockedUntil).getTime() : null

    if (blockedUntilMs && now >= blockedUntilMs) {
        await RateLimitAttempt.deleteOne({ clientId })
        return { blocked: false }
    }

    if (blockedUntilMs && now < blockedUntilMs) {
        return {
            blocked: true,
            blockedUntil: blockedUntilMs,
            attempts: data.attempts,
        }
    }

    return { blocked: false, attempts: data.attempts }
}

export const incrementAttempts = async (clientId: string): Promise<IncrementResult> => {
    const now = new Date()
    const updateQuery = {
        $inc: { attempts: 1 },
        $set: {
            lastAttempt: now,
            expiresAt: new Date(now.getTime() + ATTEMPT_TTL_MS),
        },
    }

    let record
    try {
        record = await RateLimitAttempt.findOneAndUpdate({ clientId }, updateQuery, {
            upsert: true,
            new: true,
        })
    } catch (err: any) {
        if (err?.code !== 11000) throw err
        record = await RateLimitAttempt.findOneAndUpdate({ clientId }, updateQuery, {
            new: true,
        })
    }

    if (!record) {
        throw new Error('Failed to record rate limit attempt')
    }

    if (record.attempts >= MAX_ATTEMPTS) {
        const blockedUntilDate = new Date(now.getTime() + BLOCK_DURATION_MS)
        record.blockedUntil = blockedUntilDate
        record.expiresAt = new Date(Math.max(record.expiresAt.getTime(), blockedUntilDate.getTime()))
        await record.save()

        return {
            attempts: record.attempts,
            blocked: true,
            blockedUntil: blockedUntilDate.getTime(),
        }
    }

    return { attempts: record.attempts, blocked: false }
}

export const resetAttempts = async (clientId: string): Promise<void> => {
    await RateLimitAttempt.deleteOne({ clientId })
}
