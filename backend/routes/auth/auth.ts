import express from 'express'
import { requireAuthMiddleware } from '../../middleware/authMiddleware'

import loginAuth from './loginAuth'
import manualAuth from './manualAuth'
import googleAuth from './googleAuth'
import githubAuth from './githubAuth'
import passwordRoutes from './password'

const router = express.Router()

router.use("/auth", loginAuth)
router.use("/auth", manualAuth)
router.use("/auth", googleAuth)
router.use("/auth", githubAuth)
router.use("/auth", passwordRoutes)

router.get("/api/auth/me", requireAuthMiddleware, (req, res) => {
    res.json({ user: req.user })
})

export default router
