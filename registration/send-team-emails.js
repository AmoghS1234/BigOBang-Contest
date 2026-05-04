import fs from 'fs';
import { Resend } from 'resend';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { config } from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env from project root
config({ path: join(__dirname, '../.env') });

// Load team data
const teamData = JSON.parse(fs.readFileSync(join(__dirname, 'team_data_for_mail.json'), 'utf-8'));

const resend = new Resend(process.env.RESEND_API_KEY);

// Email template
function createEmailContent(team) {
  const participant2Line = team.participant2
    ? `\nParticipant 2: ${team.participant2}`
    : '';

  return {
    subject: 'Your Odyssey Contest Team Code',
    text: `Hello ${team.participant1}!

Your team "${team.teamName}" has been registered for the Odyssey Contest.

Team Details:
Team Name: ${team.teamName}
Participant 1: ${team.participant1}${participant2Line}
Team Code: ${team.teamCode}

Use this team code to log in on the contest day.

Good luck!
`,
    html: `
      <h2>Hello ${team.participant1}!</h2>
      <p>Your team <strong>"${team.teamName}"</strong> has been registered for the Odyssey Contest.</p>

      <h3>Team Details:</h3>
      <ul>
        <li><strong>Team Name:</strong> ${team.teamName}</li>
        <li><strong>Participant 1:</strong> ${team.participant1}</li>
        ${team.participant2 ? `<li><strong>Participant 2:</strong> ${team.participant2}</li>` : ''}
        <li><strong>Team Code:</strong> <code style="background:#f0f0f0;padding:2px 8px;font-size:1.2em;">${team.teamCode}</code></li>
      </ul>

      <p>Use this team code to log in on the contest day.</p>
      <p><strong>Good luck!</strong></p>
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
      const { error } = await resend.emails.send({
        from: process.env.EMAIL_FROM,
        to: team.email,
        subject: emailContent.subject,
        text: emailContent.text,
        html: emailContent.html
      });

      if (error) {
        throw new Error(error.message);
      }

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

// Verify API key exists before sending
if (!process.env.RESEND_API_KEY) {
  console.error('Error: RESEND_API_KEY is not set in .env');
  console.log('Get your API key from: https://resend.com/api-keys');
  process.exit(1);
}

if (!process.env.EMAIL_FROM) {
  console.error('Error: EMAIL_FROM is not set in .env');
  console.log('Use "onboarding@resend.dev" for testing, or your verified domain');
  process.exit(1);
}

sendEmails();
