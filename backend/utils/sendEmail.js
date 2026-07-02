const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  if (process.env.NODE_ENV === 'test' || !process.env.EMAIL_HOST) {
    console.log(`[DEV EMAIL] To: ${options.to}`);
    console.log(`[DEV EMAIL] Subject: ${options.subject}`);
    console.log(`[DEV EMAIL] Body: ${options.text || options.html}`);
    return { messageId: 'dev-mode' };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT || 587,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"StudentFlow" <${process.env.EMAIL_FROM || 'noreply@anurag.edu.in'}>`,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  };

  return transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
