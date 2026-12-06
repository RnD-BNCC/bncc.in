import transporter, { MAIL_FROM, SMTP_PASS, SMTP_USER } from '../../config/mailer'

export default async function sendEmail(
    to: string,
    subject: string,
    html: string
) {
    if (!SMTP_USER || !SMTP_PASS || !MAIL_FROM) {
        throw new Error('SMTP credentials are not configured')
    }

    const info = await transporter.sendMail({
        from: `"BNCC" <${MAIL_FROM}>`,
        to,
        subject,
        html,
    })

    console.log(`[Mailer] Email sent to ${to} (messageId: ${info.messageId}, accepted: ${info.accepted.join(', ')})`)
    return info
}
