export const resetPasswordTemplate = (
    resetLink: string,
    expiryTime = '15 minutes'
) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password - bncc.in</title>
  <style>
    @media screen and (max-width: 600px) {
      .container { width: 100% !important; padding: 0 !important; }
      .card { padding: 24px !important; border-radius: 0 !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f0f2f5;font-family:'Helvetica Neue',Arial,sans-serif;">
  <div class="container" style="max-width:580px;margin:0 auto;padding:20px;">
    <div class="card" style="background:#fff;padding:40px;border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="display:inline-block;padding:6px 14px;background:#eef2ff;color:#251369;font-size:12px;font-weight:600;border-radius:20px;margin-bottom:28px;letter-spacing:0.5px;text-transform:uppercase;">
        BNCC.in
      </div>
      <h1 style="font-size:26px;font-weight:700;color:#1a1a2e;margin:0 0 16px;line-height:1.3;">Reset Your Password</h1>
      <p style="font-size:15px;line-height:1.7;color:#4b5563;margin:0 0 12px;">
        You are receiving this email because a password reset was requested for your bncc.in account.
      </p>
      <p style="font-size:15px;line-height:1.7;color:#4b5563;margin:0 0 28px;">
        Click the button below to choose a new password. This link will expire in <strong>${expiryTime}</strong>.
      </p>
      <a href="${resetLink}" style="display:inline-block;background:linear-gradient(135deg,#1a3a6b 0%,#4a90d9 100%);color:#fff;padding:15px 32px;font-size:16px;font-weight:600;text-decoration:none;border-radius:50px;margin-bottom:28px;">
        Reset Password
      </a>
      <div style="background:#f9fafb;border-left:4px solid #4a90d9;padding:14px 16px;border-radius:6px;margin-bottom:28px;">
        <p style="font-size:13px;color:#6b7280;margin:0;line-height:1.6;">
          If you did not request a password reset, you can safely ignore this email.
          Your password will <strong>not</strong> change until you click the link above and create a new one.
        </p>
      </div>
      <p style="font-size:12px;color:#9ca3af;margin:0 0 24px;word-break:break-all;">
        If the button does not work, paste this link into your browser:<br>
        <a href="${resetLink}" style="color:#4a90d9;text-decoration:none;">${resetLink}</a>
      </p>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin-bottom:20px;">
      <div style="font-size:13px;color:#9ca3af;line-height:1.6;">
        Best Regards,<br>
        <strong style="color:#374151;">BNCC RnD Team</strong>
      </div>
    </div>
  </div>
</body>
</html>`
