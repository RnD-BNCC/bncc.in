import { Router, Request, Response } from 'express'
import { QR } from '../../models/qr'
import { optionalAuthMiddleware, requireAuthMiddleware } from '../../middleware/authMiddleware'
import { formatDefaulttitle } from '../../utils/main/formatDefaulttitle'
import { validateOriginUrl } from '../../utils/main/inputValidators'

interface AuthRequest extends Request {
    user?: { userId: string }
}

const router = Router()

// create
router.post('/', optionalAuthMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const { title, originalUrl, qrColor, showLogo } = req.body || {}
        const originResult = validateOriginUrl(originalUrl)
        if (!originResult.valid) return res.status(400).json({ message: originResult.message })

        const userId = req.user ? req.user.userId : null

        let saveTitle: string | null = null
        if (userId) {
            if (typeof title === 'string' && title.trim() !== '') {
                saveTitle = title.trim()
            } else {
                saveTitle = await formatDefaulttitle(userId)
            }
        }

        const newQR = new QR({
            userId,
            title: saveTitle,
            originalUrl: originResult.data,
            qrColor: qrColor || '#000000',
            showLogo,
        })

        await newQR.save()

        res.status(201).json({ message: 'QR generated successfully', qr: newQR })
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// get all qr by user
router.get('/', requireAuthMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user ? req.user.userId : null
        
        if (!userId) return res.status(401).json({ message: 'Unauthorized' })

        const qrs = await QR.find({ userId }).sort({ createdAt: -1 })

        res.json(qrs)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// edit
router.put('/:id', requireAuthMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params
        const { title, originalUrl, qrColor, showLogo } = req.body
        const userId = req.user ? req.user.userId : null

        if (!userId) return res.status(401).json({ message: 'Unauthorized' })

        const qr = await QR.findOne({ _id: id, userId })
        
        if (!qr) return res.status(404).json({ message: 'QR not found' })
        if (originalUrl !== undefined) {
            const originResult = validateOriginUrl(originalUrl)
            if (!originResult.valid) return res.status(400).json({ message: originResult.message })
            qr.originalUrl = originResult.data
        }
        if (title !== undefined) qr.title = title
        if (qrColor !== undefined) qr.qrColor = qrColor
        if (showLogo !== undefined) qr.showLogo = showLogo

        await qr.save()

        res.status(200).json({ message: 'QR updated successfully', qr })
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

export default router
