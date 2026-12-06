import express, { Request, Response } from 'express'
import { User } from '../../models/user'
import { message } from './messages'
import { generateResetToken } from '../../utils/auth/generateResetToken'
import { sendResetPasswordEmail } from '../../utils/auth/sendResetPasswordEmail'
import { hashPassword } from '../../utils/auth/hashPassword'
import { findUserByEmail } from '../../utils/auth/userAccount'
import { passwordRecoveryRateLimiter } from '../../middleware/rateLimitMiddleware'
import { validateEmail, validatePassword } from '../../utils/main/inputValidators'

const router = express.Router()

const FRONTEND_URL = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')

router.post('/forgot-password', passwordRecoveryRateLimiter, async (req: Request, res: Response) => {
    const emailResult = validateEmail(req.body?.email, message.email_required)
    if (!emailResult.valid) {
        return res.status(400).json({ message: emailResult.message })
    }

    try {
        const user = await findUserByEmail(emailResult.data)
        // Return the same 200 message whether or not the account exists to prevent email enumeration.
        if (!user) return res.json({ message: message.reset_success })

        const { token, expiry } = generateResetToken(15)
        user.resetToken = token
        user.resetTokenExpiry = expiry
        await user.save()

        const resetLink = `${FRONTEND_URL}/reset-password?token=${token}`
        await sendResetPasswordEmail(user.email, resetLink)

        return res.json({ message: message.reset_success })
    } catch (err) {
        console.error('[PasswordReset] forgot-password error:', err)
        return res.status(500).json({ message: message.reset_failed })
    }
})

router.post('/reset-password', passwordRecoveryRateLimiter, async (req: Request, res: Response) => {
    const rawToken = req.body?.token
    const rawPassword = req.body?.password

    if (typeof rawToken !== 'string' || !rawToken.trim() || typeof rawPassword !== 'string' || !rawPassword) {
        return res.status(400).json({ message: message.token_password_required })
    }

    const passwordResult = validatePassword(rawPassword, 6)
    if (!passwordResult.valid) {
        return res.status(400).json({ message: passwordResult.message })
    }

    try {
        const user = await User.findOne({
            resetToken: rawToken.trim(),
            resetTokenExpiry: { $gt: new Date() }
        })
        if (!user) return res.status(400).json({ message: message.token_expired })

        user.password = await hashPassword(passwordResult.data)
        user.resetToken = null
        user.resetTokenExpiry = null
        await user.save()

        return res.json({ message: message.reset_password_success })
    } catch (err) {
        return res.status(500).json({ message: message.reset_password_failed })
    }
})

export default router