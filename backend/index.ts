import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import session from 'express-session'
import passport from 'passport'

import { connectDB } from './config/connection'
import { createCorsOptions } from './config/cors'
import { verifyMailer } from './config/mailer'
import './config/passport'

import authRoutes from './routes/auth/auth'
import linkRoutes from './routes/main/link'
import qrRoutes from './routes/main/qr'
import redirectRoutes from './routes/main/redirect'
import analyticsRoutes from './routes/main/analytics'
import { setupSwaggerDocs } from './docs/swagger'

const app = express()
const PORT = process.env.PORT || 5000

const sessionSecret = process.env.SESSION_SECRET
if (process.env.NODE_ENV === 'production' && !sessionSecret) {
  throw new Error('SESSION_SECRET is required in production')
}

connectDB()
verifyMailer()

app.use(cors(createCorsOptions()))

app.use(express.json())
app.set('trust proxy', true)

app.use(session({
  secret: sessionSecret || 'dev-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  }
}))

app.use(passport.initialize())
app.use(passport.session())

app.get('/', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'BNCC.in API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  })
})

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' })
})

app.use(authRoutes)
app.use('/api/links', linkRoutes)
app.use('/api/qrs', qrRoutes)
app.use('/api/redirect', redirectRoutes)
app.use('/api/analytics', analyticsRoutes)

if (process.env.NODE_ENV !== 'production') {
  setupSwaggerDocs(app)
}

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`)
  if (process.env.NODE_ENV !== 'production') {
    console.log(`API docs can be accessed at http://localhost:${PORT}/api-docs`)
  }
})