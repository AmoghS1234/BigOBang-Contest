import fs from 'fs';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { config } from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env from project root
config({ path: join(__dirname, '..', '..', '.env') });

// TEST MODE: Set to true to send test email instead of real team data
const TEST_MODE = false;
const TEST_EMAIL = '';

// Load team data (skipped in test mode)
const teamData = TEST_MODE
  ? [{ email: TEST_EMAIL, teamName: 'Test Team', participant1: 'Test User', participant2: null, teamCode: 'TEST123' }]
  : JSON.parse(fs.readFileSync(join(__dirname, '..', 'team_data_for_mail.json'), 'utf-8'));

// Create transporter with Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

// Email template
function createEmailContent(team) {
  const participant2Text = team.participant2
    ? `\nParticipant 2: ${team.participant2}`
    : '';

  const participant2Html = team.participant2
    ? `<tr><td style="padding:8px 16px;color:#666;">Participant 2</td><td style="padding:8px 16px;font-weight:500;">${team.participant2}</td></tr>`
    : '';

  return {
    subject: 'BigOBang - Your Team Credentials',
    text: `Dear ${team.participant1},

Thank you for registering for BigOBang!

Your team "${team.teamName}" has been successfully registered. Please find your login credentials below:

Team Name: ${team.teamName}
Participant 1: ${team.participant1}${participant2Text}
Team Code: ${team.teamCode}

Contest Website: https://bigobang.vercel.app

Please keep this code secure. You will need it to log in on the day of the contest.

We look forward to seeing you compete!

Best regards,
The BigOBang Team
`,
    html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;background:#f4f4f4;">
  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">

    <div style="background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);padding:32px;text-align:center;">
      <h1 style="margin:0;color:#ffffff;font-size:28px;letter-spacing:1px;">BigOBang</h1>
      <p style="margin:8px 0 0;color:#a0a0a0;font-size:14px;">Algorithmic Programming Contest</p>
    </div>

    <div style="padding:32px;">
      <p style="margin:0 0 24px;color:#333;font-size:16px;">Dear <strong>${team.participant1}</strong>,</p>

      <p style="margin:0 0 24px;color:#555;line-height:1.6;">
        Thank you for registering for <strong>BigOBang</strong>! Your team has been successfully registered.
        Please find your login credentials below.
      </p>

      <div style="background:#f8f9fa;border-radius:8px;padding:4px;margin:0 0 24px;">
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:8px 16px;color:#666;">Team Name</td><td style="padding:8px 16px;font-weight:500;">${team.teamName}</td></tr>
          <tr><td style="padding:8px 16px;color:#666;">Participant 1</td><td style="padding:8px 16px;font-weight:500;">${team.participant1}</td></tr>
          ${participant2Html}
        </table>
      </div>

      <div style="background:#1a1a2e;border-radius:8px;padding:20px;text-align:center;margin:0 0 24px;">
        <p style="margin:0 0 8px;color:#a0a0a0;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Your Team Code</p>
        <p style="margin:0;color:#ffffff;font-size:28px;font-family:monospace;letter-spacing:2px;">${team.teamCode}</p>
      </div>

      <div style="text-align:center;margin:0 0 24px;">
        <a href="https://bigobang.vercel.app" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:6px;font-weight:500;">Go to Contest Website</a>
      </div>

      <p style="margin:0 0 24px;color:#555;line-height:1.6;font-size:14px;">
        Please keep this code secure. You will need it to log in on the day of the contest.
      </p>

      <p style="margin:0;color:#555;line-height:1.6;">
        We look forward to seeing you compete!<br><br>
        Best regards,<br>
        <strong>The BigOBang Team</strong>
      </p>
    </div>

    <div style="background:#f8f9fa;padding:16px;text-align:center;border-top:1px solid #eee;">
      <p style="margin:0;color:#999;font-size:12px;">This is an automated message. Please do not reply to this email.</p>
    </div>

  </div>
</body>
</html>
    `
  };
}

async function sendEmails() {
  console.log(`Preparing to send emails to ${teamData.length} teams...\n`);

  let successCount = 0;
  let errorCount = 0;

  for (const team of teamData) {
    const emailContent = createEmailContent(team);

    try {
      await transporter.sendMail({
        from: process.env.GMAIL_USER,
        to: team.email,
        subject: emailContent.subject,
        text: emailContent.text,
        html: emailContent.html
      });

      console.log(`Sent to: ${team.email} (${team.teamName})`);
      successCount++;

      // Delay to avoid rate limiting (1 second between emails)
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (err) {
      console.error(`Failed: ${team.email} - ${err.message}`);
      errorCount++;
    }
  }

  console.log(`\nDone! Sent: ${successCount}, Failed: ${errorCount}`);
}

// Verify credentials exist before sending
if (!process.env.GMAIL_USER) {
  console.error('Error: GMAIL_USER is not set in .env');
  process.exit(1);
}

if (!process.env.GMAIL_APP_PASSWORD) {
  console.error('Error: GMAIL_APP_PASSWORD is not set in .env');
  console.log('Generate an app password at: https://myaccount.google.com/apppasswords');
  process.exit(1);
}

sendEmails();
