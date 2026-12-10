import nodemailer from "nodemailer";

/** Sends the password reset link. Without Gmail settings (local dev) it only logs the link. */
export async function sendResetEmail(to: string, link: string) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    console.log(`[dev] Password reset link for ${to}: ${link}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"רשימת משימות" <${user}>`,
    to,
    subject: "איפוס סיסמה",
    text: `לאיפוס הסיסמה היכנס לקישור (תקף לשעה):\n${link}\n\nאם לא ביקשת איפוס, אפשר להתעלם מהמייל.`,
    html: `<div dir="rtl" style="font-family:Arial,sans-serif">
      <p>לאיפוס הסיסמה לחץ על הקישור (תקף לשעה):</p>
      <p><a href="${link}">איפוס סיסמה</a></p>
      <p style="color:#666">אם לא ביקשת איפוס, אפשר להתעלם מהמייל.</p>
    </div>`,
  });
}