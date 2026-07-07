import Stripe from 'stripe';

/**
 * Stripe SDK Instance (Singleton)
 * ใช้ Secret Key สำหรับ server-side เท่านั้น
 */
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-06-20',
});

export default stripe;
