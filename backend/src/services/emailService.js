
const sendEmail = async ({ to, subject, htmlContent, textContent }) => {
  try {
    if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) {
      throw new Error('Brevo email configuration is missing.');
    }

    const response = await fetch(
      'https://api.brevo.com/v3/smtp/email',
      {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'api-key': process.env.BREVO_API_KEY,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          sender: {
            name: 'LOVELOCK',
            email: process.env.BREVO_SENDER_EMAIL,
          },
          to: [
            {
              email: to,
            },
          ],
          subject,
          htmlContent,
          textContent,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error('Brevo API error:', result);
      throw new Error('Unable to send email.');
    }

    return {
      success: true,
      messageId: result.messageId,
    };

  } catch (error) {
    console.error('Email sending error:', error.message);
    throw error;
  }
};

module.exports = sendEmail;
