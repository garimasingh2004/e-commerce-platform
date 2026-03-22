const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Product = require('../models/Product');
const Order = require('../models/Order');

exports.createPaymentIntent = async (req, res) => {
  try {
    const { items } = req.body;

    // Always calculate price server-side
    const products = await Product.find({ _id: { $in: items.map((i) => i.productId) } });
    const amount = items.reduce((sum, item) => {
      const product = products.find((p) => p._id.toString() === item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);
      return sum + Math.round(product.price * item.quantity * 100);
    }, 0);

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      metadata: {
        userId:    req.user.id,
        cartItems: JSON.stringify(items),
      },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Raw body required — mounted before express.json()
exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return res.status(400).json({ message: 'Webhook signature verification failed' });
  }

  if (event.type === 'payment_intent.succeeded') {
    const { userId, cartItems } = event.data.object.metadata;
    const items = JSON.parse(cartItems);

    const products = await Product.find({ _id: { $in: items.map((i) => i.productId) } });
    const orderItems = items.map((i) => {
      const p = products.find((p) => p._id.toString() === i.productId);
      return { product: p._id, name: p.name, image: p.images[0], price: p.price, quantity: i.quantity };
    });

    await Order.create({
      user:            userId,
      items:           orderItems,
      totalAmount:     orderItems.reduce((s, i) => s + i.price * i.quantity, 0),
      status:          'paid',
      paymentIntentId: event.data.object.id,
    });

    await Promise.all(items.map((i) =>
      Product.findByIdAndUpdate(i.productId, { $inc: { stock: -i.quantity } })
    ));
  }

  res.json({ received: true });
};
