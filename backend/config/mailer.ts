import nodemailer from 'nodemailer'

const getOptionalEnv = (key: string, fallback = ''): string => {
    const value = process.env[key]
    return value && value.trim() ? value.trim() : fallback
}

// Primary BLAST_EMAIL_* matches BRAC/auth-service; SMTP_* and MAIL_* act as aliases.
const resolveMailEnv = (suffix: 'HOST' | 'PORT' | 'USER' | 'PASS', fallback = ''): string => {
    return (
        getOptionalEnv(`BLAST_EMAIL_${suffix}`) ||
        getOptionalEnv(`SMTP_${suffix}`) ||
        getOptionalEnv(`MAIL_${suffix}`, fallback)
    )
}

export const SMTP_HOST = resolveMailEnv('HOST', 'smtp.gmail.com')
export const SMTP_PORT = Number(resolveMailEnv('PORT', '587'))
export const SMTP_USER = resolveMailEnv('USER')
export const SMTP_PASS = resolveMailEnv('PASS')
export const MAIL_FROM = getOptionalEnv('MAIL_FROM') || SMTP_USER

const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
    },
    pool: true,
    maxConnections: 5,
})

transporter.on('error', (err) => {
    console.error('[Mailer] Transporter pool error:', err.message)
})

// Run non-blocking at startup so SMTP misconfiguration surfaces in container logs without crashing boot.
export const verifyMailer = (): void => {
    if (!SMTP_USER || !SMTP_PASS) {
        console.warn('[Mailer] SMTP credentials are not configured; password reset emails will fail.')
        return
    }

    transporter
        .verify()
        .then(() => {
            console.log(`[Mailer] SMTP connection verified (${SMTP_HOST}:${SMTP_PORT} as ${SMTP_USER})`)
        })
        .catch((err: Error) => {
            console.error(`[Mailer] SMTP verification failed (${SMTP_HOST}:${SMTP_PORT}):`, err.message)
        })
}

export default transporter
