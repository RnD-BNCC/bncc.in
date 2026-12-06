import mongoose, { Document, Schema } from 'mongoose'

interface RateLimitAttemptDoc extends Document {
    clientId: string
    attempts: number
    blockedUntil: Date | null
    lastAttempt: Date
    expiresAt: Date
}

const rateLimitAttemptSchema = new Schema<RateLimitAttemptDoc>({
    clientId: { type: String, required: true, unique: true },
    attempts: { type: Number, required: true, default: 0 },
    blockedUntil: { type: Date, default: null },
    lastAttempt: { type: Date, required: true, default: Date.now },
    expiresAt: { type: Date, required: true },
})

rateLimitAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export const RateLimitAttempt = mongoose.model<RateLimitAttemptDoc>(
    'RateLimitAttempt',
    rateLimitAttemptSchema
)
