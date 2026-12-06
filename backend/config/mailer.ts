import nodemailer from 'nodemailer'

const getOptionalEnv = (key: string, fallback = ''): string => {
    const value = process.env[key]
    return value && value.trim() ? value.trim() : fallback
}

// Primary BLAST_EMAIL_* matches BRAC/auth-service; SMTP_* and MAIL_* act as aliases.
export const SMTP_HOST =
    getOptionalEnv('BLAST_EMAIL_HOST') ||
    getOptionalEnv('SMTP_HOST') ||
    getOptionalEnv('MAIL_HOST', 'smtp.gmail.com')

export const SMTP_PORT = Number(
    getOptionalEnv('BLAST_EMAIL_PORT') ||
    getOptionalEnv('SMTP_PORT') ||
    getOptionalEnv('MAIL_PORT', '587')
)

export const SMTP_USER =
    getOptionalEnv('BLAST_EMAIL_USER') ||
    getOptionalEnv('SMTP_USER') ||
    getOptionalEnv('MAIL_USER')

export const SMTP_PASS =
    getOptionalEnv('BLAST_EMAIL_PASS') ||
    getOptionalEnv('SMTP_PASS') ||
    getOptionalEnv('MAIL_PASS')

export const MAIL_FROM =
    getOptionalEnv('MAIL_FROM') ||
    getOptionalEnv('BLAST_EMAIL_USER') ||
    getOptionalEnv('SMTP_USER')

export interface MailTransporter {
    sendMail(mailOptions: {
        from: string
        to: string
        subject: string
        html: string
    }): Promise<{ messageId: string }>
    verify(): Promise<true>
}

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
