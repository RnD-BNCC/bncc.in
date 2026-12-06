import { Request, Response, NextFunction } from 'express'
import jwt, { JwtPayload } from 'jsonwebtoken'
import { User } from '../models/user'

declare module 'express-serve-static-core' {
    interface Request {
        user?: any | null
    }
}

const resolveAuthenticatedUser = async (req: Request): Promise<any | null> => {
    if (req.isAuthenticated && req.isAuthenticated() && req.user) {
        return req.user
    }

    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null
    }

    const token = authHeader.split(' ')[1]
    if (!token) return null

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload
        const user = await User.findById(decoded.id).select('-password')
        return user || null
    } catch {
        return null
    }
}

export const optionalAuthMiddleware = async (req: Request, _res: Response, next: NextFunction) => {
    req.user = await resolveAuthenticatedUser(req)
    next()
}

export const requireAuthMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const user = await resolveAuthenticatedUser(req)
    const userId = user?.userId ?? user?.id ?? user?._doc?.userId ?? user?._doc?.id
    if (!user || !userId) {
        return res.status(401).json({ message: 'Unauthorized' })
    }

    req.user = user
    next()
}

export default optionalAuthMiddleware
