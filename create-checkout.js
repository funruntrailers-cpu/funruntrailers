// ──────────────────────────────────────────────────────────
// CREATE-CHECKOUT Netlify Function
// ──────────────────────────────────────────────────────────
// Called when you approve a booking. Creates a Stripe Checkout
// session with the correct number of days and returns a
// payment URL to send to the customer.
//
// ENVIRONMENT VARIABLES NEEDED (set in Netlify dashboard):
//   STRIPE_SECRET_KEY  — your Stripe secret key (sk_live_...)
//   STRIPE_PRICE_ID    — your $90/day price ID (price_...)
//   SITE_URL           — your site URL (https://yoursite.netlify.app)
// ──────────────────────────────────────────────────────────

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  try {
    const data = JSON.parse(event.body);
    const { customer_email, customer_name, num_days, start_date, end_date } = data;

    if (!customer_email || !num_days || num_days < 1) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Missing required fields: customer_email, num_days' })
      };
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer_email: customer_email,
      line_items: [{
        price: process.env.STRIPE_PRICE_ID,
        quantity: parseInt(num_days),
      }],
      mode: 'payment',
      success_url: `${process.env.SITE_URL}/booking-confirmed.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.SITE_URL}/book.html`,
      metadata: {
        customer_name: customer_name || '',
        start_date: start_date || '',
        end_date: end_date || '',
        num_days: String(num_days),
      }
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        checkout_url: session.url,
        session_id: session.id
      })
    };

  } catch (err) {
    console.error('Stripe error:', err.message);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message })
    };
  }
};
