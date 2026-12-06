import mongoose, { Document, Schema } from 'mongoose'

interface CounterDoc extends Document<string> {
    _id: string
    seq: number
}

const counterSchema = new Schema<CounterDoc>({
    _id: { type: String, required: true },
    seq: { type: Number, required: true, default: 0 },
})

export const Counter = mongoose.model<CounterDoc>('Counter', counterSchema)
