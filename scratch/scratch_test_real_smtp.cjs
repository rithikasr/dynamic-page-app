const nodemailer = require('nodemailer');

const SMTP_HOST = 'smtp.gmail.com';
const SMTP_PORT = 587;
const SMTP_USER = 'iamriyashyder@gmail.com';
const SMTP_PASS = 'xrlh htvl yddz niwg';
const FROM_EMAIL = 'iamriyashyder@gmail.com';
const TO_EMAIL = 'sheikriyas92@gmail.com';

const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: false, // port 587 is secure: false, upgraded via STARTTLS
    auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
    },
    connectionTimeout: 20000,
});

async function run() {
    console.log("Sending email...");
    const info = await transporter.sendMail({
        from: `"Printy Glory Test" <${FROM_EMAIL}>`,
        to: TO_EMAIL,
        bcc: FROM_EMAIL,
        subject: "SMTP Verification Test",
        text: "This is a direct SMTP test to verify email delivery.",
        html: "<b>This is a direct SMTP test to verify email delivery.</b>",
    });
    console.log("Email sent successfully!");
    console.log("Message ID:", info.messageId);
    console.log("Response:", info.response);
}

run().catch(err => {
    console.error("Failed to send email:", err);
});
