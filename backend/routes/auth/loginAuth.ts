import express from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { UserDoc } from '../../models/user'
import { message } from './messages'
import { findUserByEmail } from '../../utils/auth/userAccount'
import { loginRateLimiter } from '../../middleware/rateLimitMiddleware'
import { validateEmail, validatePassword } from '../../utils/main/inputValidators'

const router = express.Router()

router.post("/login", loginRateLimiter, async (req, res) => {
    const emailResult = validateEmail(req.body?.email)
    if (!emailResult.valid) {
        return res.status(400).json({ message: emailResult.message })
    }

    const passwordResult = validatePassword(req.body?.password, 1)
    if (!passwordResult.valid) {
        return res.status(400).json({ message: passwordResult.message })
    }

    try {
        const user: UserDoc | null = await findUserByEmail(emailResult.data)
        if (!user) return res.status(400).json({ message: message.account_not_found })
        if (!user.password) return res.status(400).json({ message: message.social_login_only })

        const isMatch = await bcrypt.compare(passwordResult.data, user.password)
        if (!isMatch) return res.status(400).json({ message: message.invalid_credentials })

        const token = jwt.sign(
            { id: user._id, userId: user.userId },
            process.env.JWT_SECRET as string,
            { expiresIn: "3d" }
        )

        res.json({ token })
    } catch (err) {
        res.status(500).json({ message: message.server_error })
    }
})

export default router
