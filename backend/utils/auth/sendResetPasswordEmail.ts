import sendEmail from './sendEmail'
import { resetPasswordTemplate } from './resetPasswordTemplate'

export async function sendResetPasswordEmail(to: string, link: string) {
    return await sendEmail(
        to,
        'Reset Your Password - bncc.in',
        resetPasswordTemplate(link, '15 minutes')
    )
}
