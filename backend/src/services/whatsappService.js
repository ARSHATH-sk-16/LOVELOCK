
const sendWhatsAppOTP = async (phoneNumber, otp) => {
  try {
    const {
      WHATSAPP_ACCESS_TOKEN,
      WHATSAPP_PHONE_NUMBER_ID,
      WHATSAPP_API_VERSION,
      WHATSAPP_TEMPLATE_NAME,
      WHATSAPP_TEMPLATE_LANGUAGE,
    } = process.env;

    // Check required configuration.
    if (
      !WHATSAPP_ACCESS_TOKEN ||
      !WHATSAPP_PHONE_NUMBER_ID ||
      !WHATSAPP_API_VERSION ||
      !WHATSAPP_TEMPLATE_NAME ||
      !WHATSAPP_TEMPLATE_LANGUAGE
    ) {
      throw new Error('WhatsApp configuration is incomplete.');
    }

    // Convert phone number to international digits only.
    const cleanPhone = String(phoneNumber).replace(/\D/g, '');

    if (!/^\d{10,15}$/.test(cleanPhone)) {
      throw new Error('Invalid recipient phone number.');
    }

    if (!/^\d{6}$/.test(String(otp))) {
      throw new Error('Invalid OTP format.');
    }

    const apiURL =
      `https://graph.facebook.com/${WHATSAPP_API_VERSION}/` +
      `${WHATSAPP_PHONE_NUMBER_ID}/messages`;

    const response = await fetch(apiURL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: cleanPhone,
        type: 'template',
        template: {
          name: WHATSAPP_TEMPLATE_NAME,
          language: {
            code: WHATSAPP_TEMPLATE_LANGUAGE,
          },
          components: [
            {
              type: 'body',
              parameters: [
                {
                  type: 'text',
                  text: String(otp),
                },
              ],
            },
            {
              type: 'button',
              sub_type: 'url',
              index: '0',
              parameters: [
                {
                  type: 'text',
                  text: String(otp),
                },
              ],
            },
          ],
        },
      }),
      signal: AbortSignal.timeout(15000),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error(
        'WhatsApp API error:',
        result.error?.message || 'Message sending failed.'
      );

      throw new Error('WhatsApp message could not be sent.');
    }

    return {
      success: true,
      messageId: result.messages?.[0]?.id || null,
    };

  } catch (error) {
    console.error('WhatsApp service error:', error.message);
    throw error;
  }
};

module.exports = sendWhatsAppOTP;
