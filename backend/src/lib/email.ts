[complete contents]
import sgMail from '@sendgrid/mail';
if (process.env.SENDGRID_API_KEY) sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export async function sendPasswordResetEmail(to: string, token: string): Promise<void> {
  if (!process.env.SENDGRID_API_KEY) {
    console.log(`[DEV] Password reset token for ${to}: ${token}`);
    return;
  }
  const resetUrl = `${process.env.FRONTEND_URL}/auth/reset-password?token=${token}`;
  await sgMail.send({
    to,
    from: process.env.FROM_EMAIL || 'noreply@snipvault.app',
    subject: 'Reset your SnipVault password',
    text: `Reset your password: ${resetUrl}`,
    html: `<p>Click to reset your password: <a href="${resetUrl}">${resetUrl}</a></p><p>This link expires in 1 hour.</p>`,
  });
}