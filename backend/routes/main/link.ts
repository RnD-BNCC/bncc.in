import express, { Request, Response } from 'express'
import { Link } from '../../models/link'
import { optionalAuthMiddleware, requireAuthMiddleware } from '../../middleware/authMiddleware'
import { formatDefaultName } from '../../utils/main/formatDefaultName'
import { validateCustomUrl, validateOriginUrl } from '../../utils/main/inputValidators'

const router = express.Router()

// create
router.post('/', optionalAuthMiddleware, async (req: Request, res: Response) => {
    try {
        const { title, originalUrl, customUrl, code, expirationDate, qr } = req.body || {}

        const originResult = validateOriginUrl(originalUrl)
        if (!originResult.valid) return res.status(400).json({ message: originResult.message })

        const customResult = validateCustomUrl(customUrl)
        if (!customResult.valid) return res.status(400).json({ message: customResult.message })

        const userId = (req as any).user ? (req as any).user.userId : null
        const normalizedCustomUrl = customResult.data
        const shortenLink = `https://bncc.in/${normalizedCustomUrl}`

        let saveTitle: string | null = null
        if (userId) {
            if (typeof title === 'string' && title.trim() !== '') {
                saveTitle = title.trim()
            } else {
                saveTitle = await formatDefaultName(userId)
            }
        }

        const existing = await Link.findOne({ customUrl: normalizedCustomUrl })
        if (existing) return res.status(400).json({ message: 'Custom link is already in use' })

        const newLink = new Link({
            title: saveTitle,
            userId,
            originalUrl: originResult.data,
            customUrl: normalizedCustomUrl,
            shortenLink,
            code,
            expirationDate,
            qr: qr ? {
                enabled: qr.enabled,
                qrColor: qr.qrColor || '#000000',
                showLogo: qr.showLogo || false,
            } : { enabled: false },
        })

        await newLink.save()
        res.status(201).json({ message: 'Link created successfully', link: newLink })
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// get all link by user
router.get('/', requireAuthMiddleware, async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user ? (req as any).user.userId : null
        if (!userId) return res.status(401).json({ message: 'Unauthorized' })

        const links = await Link.find({ userId }).sort({ createdAt: -1 })
        res.json(links)
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

// edit
router.put('/:id', requireAuthMiddleware, async (req: Request, res: Response) => {
    try {
        const { id } = req.params
        const { title, customUrl, originalUrl, code, expirationDate, qr } = req.body || {}
        const userId = (req as any).user ? (req as any).user.userId : null

        if (!userId) return res.status(401).json({ message: 'Unauthorized' })

        const link = await Link.findOne({ _id: id, userId })
        if (!link) return res.status(404).json({ message: 'Link not found' })

        if (originalUrl !== undefined) {
            const originResult = validateOriginUrl(originalUrl)
            if (!originResult.valid) return res.status(400).json({ message: originResult.message })
            link.originalUrl = originResult.data
        }

        if (customUrl !== undefined) {
            const customResult = validateCustomUrl(customUrl)
            if (!customResult.valid) return res.status(400).json({ message: customResult.message })

            if (customResult.data !== link.customUrl) {
                const existing = await Link.findOne({ customUrl: customResult.data })
                if (existing) return res.status(400).json({ message: 'Custom link is already in use' })
            }

            link.customUrl = customResult.data
            link.shortenLink = `https://bncc.in/${customResult.data}`
        }

        if (title !== undefined) link.title = title
        if (code !== undefined) link.code = code
        if (expirationDate !== undefined) link.expirationDate = expirationDate
        if (qr !== undefined) {
            link.qr = {
                enabled: qr.enabled,
                qrColor: qr.qrColor || link.qr?.qrColor || '#000000',
                showLogo: qr.showLogo || false,
            }
        }

        await link.save()
        res.status(200).json({ message: 'Link updated successfully', link })
    } catch (error) {
        res.status(500).json({ message: 'Server error' })
    }
})

export default router