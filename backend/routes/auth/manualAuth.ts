import express from 'express'
import bcrypt from 'bcryptjs'
import { User } from '../../models/user'
import { message } from './messages'
import { capitalizeWords } from '../../utils/auth/capitalizeWords'
import { findUserByEmail, getNextUserId, normalizeEmail } from '../../utils/auth/userAccount'

const router = express.Router()

router.post("/register", async (req, res) => {
    const { fullName, email, password } = req.body as {
        fullName: string
        email: string
        password: string
    }

    try {
        const normalizedEmail = normalizeEmail(email)
        const existingUser = await findUserByEmail(normalizedEmail)
        if (existingUser) {
            return res.status(400).json({ message: message.email_taken })
        }

        const newUserId = await getNextUserId()
        const hashedPassword = await bcrypt.hash(password, 10)
        const formattedFullName = capitalizeWords(fullName)

        const newUser = await User.create({
            userId: newUserId,
            fullName: formattedFullName,
            email: normalizedEmail,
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