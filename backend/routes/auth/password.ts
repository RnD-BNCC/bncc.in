import express, { Request, Response } from 'express'
import { User } from '../../models/user'
import { message } from './messages'
import { generateResetToken } from '../../utils/auth/generateResetToken'
import { sendResetPasswordEmail } from '../../utils/auth/sendResetPasswordEmail'
import { hashPassword } from '../../utils/auth/hashPassword'

const router = express.Router()

const FRONTEND_URL = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')

router.post('/forgot-password', async (req: Request, res: Response) => {
    const rawEmail = req.body?.email

    if (typeof rawEmail !== 'string' || !rawEmail.trim()) {
        return res.status(400).json({ message: message.email_required })
    }

    const normalizedEmail = rawEmail.trim().toLowerCase()

    try {
        const user = await User.findOne({ email: normalizedEmail })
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

router.post('/reset-password', async (req: Request, res: Response) => {
    const { token, password } = req.body

    if (!token || !password) {
        return res.status(400).json({ message: message.token_password_required })
    }

    try {
        const user = await User.findOne({
            resetToken: token,
            resetTokenExpiry: { $gt: new Date() }
        })
        if (!user) return res.status(400).json({ message: message.token_expired })

        user.password = await hashPassword(password)
        user.resetToken = null
        user.resetTokenExpiry = null
        await user.save()

        return res.json({ message: message.reset_password_success })
    } catch (err) {
        return res.status(500).json({ message: message.reset_password_failed })
    }
})

export default router