import express from 'express'
import bcrypt from 'bcryptjs'
import { User } from '../../models/user'
import { message } from './messages'
import { capitalizeWords } from '../../utils/auth/capitalizeWords'
import { findUserByEmail, getNextUserId } from '../../utils/auth/userAccount'
import { registerRateLimiter } from '../../middleware/rateLimitMiddleware'
import { validateEmail, validateFullName, validatePassword } from '../../utils/main/inputValidators'

const router = express.Router()

router.post("/register", registerRateLimiter, async (req, res) => {
    const fullNameResult = validateFullName(req.body?.fullName)
    if (!fullNameResult.valid) {
        return res.status(400).json({ message: fullNameResult.message })
    }

    const emailResult = validateEmail(req.body?.email)
    if (!emailResult.valid) {
        return res.status(400).json({ message: emailResult.message })
    }

    const passwordResult = validatePassword(req.body?.password, 6)
    if (!passwordResult.valid) {
        return res.status(400).json({ message: passwordResult.message })
    }

    try {
        const existingUser = await findUserByEmail(emailResult.data)
        if (existingUser) {
            return res.status(400).json({ message: message.email_taken })
        }

        const newUserId = await getNextUserId()
        const hashedPassword = await bcrypt.hash(passwordResult.data, 10)
        const formattedFullName = capitalizeWords(fullNameResult.data)

        const newUser = await User.create({
            userId: newUserId,
            fullName: formattedFullName,
            email: emailResult.data,
            password: hashedPassword,
        })

        res.status(201).json({
            message: message.register_success,
            userId: newUser.userId,
        })
    } catch (err) {
        res.status(500).json({ message: message.register_failed })
    }
})

export default router