// ──────────────────────────────────────────────────────────
// SEND-CONFIRMATION Netlify Function
// ──────────────────────────────────────────────────────────
// Sends the customer a confirmation email when they submit
// a booking request, so they know it was received.
//
// ENVIRONMENT VARIABLES NEEDED (set in Netlify dashboard):
//   RESEND_API_KEY — your Resend API key (re_...)
// ──────────────────────────────────────────────────────────

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  try {
    const { customer_name, customer_email, start_date, end_date, num_days, estimated_total } = JSON.parse(event.body);

    if (!customer_email || !customer_name) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing required fields' }) };
    }

    const firstName = customer_name.split(' ')[0];

    const emailHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="font-size: 24px; color: #0B1D33; margin: 0 0 8px;">Fun Run Trailers</h1>
          <p style="color: #5A6A7A; font-size: 14px; margin: 0;">Lake Norman / Mooresville, NC</p>
        </div>

        <div style="background: #F7F1E8; border-radius: 12px; padding: 28px; margin-bottom: 24px;">
          <h2 style="font-size: 20px; color: #0B1D33; margin: 0 0 12px;">Hey ${firstName}, we got your request!</h2>
          <p style="color: #5A6A7A; font-size: 15px; line-height: 1.6; margin: 0;">
            Thanks for requesting a trailer rental with Fun Run Trailers. We're reviewing your dates and will send you a secure payment link once everything checks out.
          </p>
        </div>

        <div style="background: white; border: 1px solid #E8DFD0; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
          <h3 style="font-size: 14px; color: #5A6A7A; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 16px;">Your Booking Details</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #E8DFD0; color: #5A6A7A; font-size: 14px;">Pickup Date</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #E8DFD0; color: #0B1D33; font-weight: 600; text-align: right; font-size: 14px;">${start_date}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #E8DFD0; color: #5A6A7A; font-size: 14px;">Return Date</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #E8DFD0; color: #0B1D33; font-weight: 600; text-align: right; font-size: 14px;">${end_date}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #E8DFD0; color: #5A6A7A; font-size: 14px;">Duration</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #E8DFD0; color: #0B1D33; font-weight: 600; text-align: right; font-size: 14px;">${num_days} day${num_days > 1 ? 's' : ''}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #5A6A7A; font-size: 14px;">Estimated Total</td>
              <td style="padding: 10px 0; color: #0B1D33; font-weight: 700; text-align: right; font-size: 18px;">${estimated_total}</td>
            </tr>
          </table>
        </div>

        <div style="text-align: center; color: #5A6A7A; font-size: 14px; line-height: 1.6;">
          <p style="margin: 0 0 8px;"><strong>Questions?</strong> Call or text us anytime:</p>
          <p style="margin: 0 0 24px;"><a href="tel:+17046772863" style="color: #0B1D33; font-weight: 700; text-decoration: none;">(704) 677-2863</a></p>
          <p style="margin: 0; font-size: 12px; color: #999;">Fun Run Trailers · Mooresville, NC · Lake Norman Area</p>
        </div>
      </div>
    `;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Fun Run Trailers <onboarding@resend.dev>',
        to: customer_email,
        subject: 'Fun Run Trailers — We Got Your Booking Request!',
        html: emailHtml
      })
    });

    const result = await response.json();

    if (response.ok) {
      return { statusCode: 200, headers, body: JSON.stringify({ success: true }) };
    } else {
      throw new Error(result.message || 'Email send failed');
    }

  } catch (err) {
    console.error('Send confirmation error:', err.message);
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
