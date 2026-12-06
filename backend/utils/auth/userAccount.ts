import { Counter } from '../../models/counter'
import { User, UserDoc } from '../../models/user'

const USER_COUNTER_ID = 'userId'

const escapeRegex = (value: string): string => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export const normalizeEmail = (email: string): string => {
    return email.trim().toLowerCase()
}

// Match case-insensitively so accounts created before lowercase normalization remain accessible.
export const findUserByEmail = async (email: string): Promise<UserDoc | null> => {
    const normalized = normalizeEmail(email)
    const exact = await User.findOne({ email: normalized })
    if (exact) return exact

    return User.findOne({ email: new RegExp(`^${escapeRegex(normalized)}$`, 'i') })
}

export const getNextUserId = async (): Promise<number> => {
    const existingCounter = await Counter.findById(USER_COUNTER_ID).lean()
    if (!existingCounter) {
        const lastUser = await User.findOne().sort({ userId: -1 }).select('userId').lean()
        const initialSeq = lastUser?.userId ? Number(lastUser.userId) : 0
        await Counter.updateOne(
            { _id: USER_COUNTER_ID },
            { $setOnInsert: { seq: initialSeq } },
            { upsert: true }
        )
    }

    const updated = await Counter.findOneAndUpdate(
        { _id: USER_COUNTER_ID },
        { $inc: { seq: 1 } },
        { new: true }
    )

    if (!updated) {
        throw new Error('Failed to generate next userId')
    }

    return updated.seq
}

export const getOAuthCallbackUrl = (provider: 'google' | 'github'): string => {
    const baseUrl = (process.env.BACKEND_URL || 'http://localhost:5000').replace(/\/+$/, '')
    return `${baseUrl}/auth/${provider}/callback`
}

export const findOrCreateOAuthUser = async (profile: {
    email: string
    fullName: string
}): Promise<UserDoc> => {
    const normalizedEmail = normalizeEmail(profile.email)
    const existingUser = await findUserByEmail(normalizedEmail)
    if (existingUser) return existingUser

    const newUserId = await getNextUserId()
    return User.create({
        userId: newUserId,
        fullName: profile.fullName,
        email: normalizedEmail,
        password: '',
    })
}
