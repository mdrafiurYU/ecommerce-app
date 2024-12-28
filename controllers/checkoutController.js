const paypal = require('paypal-rest-sdk');
const Order = require('../models/Order');

// Configure PayPal
paypal.configure({
  mode: process.env.PAYPAL_MODE || 'sandbox',
  client_id: process.env.PAYPAL_CLIENT_ID,
  client_secret: process.env.PAYPAL_CLIENT_SECRET
});

exports.processCheckout = async (req, res) => {
  try {
    const { customerName, customerEmail } = req.body;
    const cart = req.session.cart;
    
    if (!cart || cart.length === 0) {
      return res.status(400).render('error', { error: 'Cart is empty' });
    }
    
    const total = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    
    // Create PayPal payment
    const create_payment_json = {
      intent: 'sale',
      payer: {
        payment_method: 'paypal'
      },
      redirect_urls: {
        return_url: `${process.env.BASE_URL || 'http://localhost:3000'}/checkout/success`,
        cancel_url: `${process.env.BASE_URL || 'http://localhost:3000'}/checkout/cancel`
      },
      transactions: [{
        item_list: {
          items: cart.map(item => ({
            name: item.product.name,
            sku: item.product._id.toString(),
            price: item.product.price.toFixed(2),
            currency: 'USD',
            quantity: item.quantity
          }))
        },
        amount: {
          currency: 'USD',
          total: total.toFixed(2)
        },
        description: 'E-commerce purchase'
      }]
    };
    
    paypal.payment.create(create_payment_json, async (error, payment) => {
      if (error) {
        console.error('PayPal Error:', error);
        return res.status(500).render('error', { error: 'Payment processing failed' });
      } else {
        // Create order record
        const order = new Order({
          orderId: `ORD-${Date.now()}`,
          items: cart.map(item => ({
            product: item.product._id,
            quantity: item.quantity,
            price: item.product.price
          })),
          totalAmount: total,
          customerEmail,
          customerName,
          status: 'pending'
        });
        
        await order.save();
        req.session.currentOrder = order._id;
        
        // Redirect to PayPal approval URL
        const approvalUrl = payment.links.find(link => link.rel === 'approval_url').href;
        res.redirect(approvalUrl);
      }
    });
  } catch (error) {
    res.status(500).render('error', { error: 'Checkout processing failed' });
  }
};

exports.paymentSuccess = async (req, res) => {
  try {
    const { paymentId, PayerID } = req.query;
    const orderId = req.session.currentOrder;
    
    if (!orderId) {
      return res.status(400).render('error', { error: 'Invalid session' });
    }
    
    const execute_payment_json = {
      payer_id: PayerID
    };
    
    paypal.payment.execute(paymentId, execute_payment_json, async (error, payment) => {
      if (error) {
        console.error('PayPal Execution Error:', error);
        return res.status(500).render('error', { error: 'Payment execution failed' });
      } else {
        // Update order status
        const order = await Order.findById(orderId);
        if (order) {
          order.status = 'completed';
          order.paypalPaymentId = paymentId;
          await order.save();
        }
        
        // Clear cart and current order from session
        delete req.session.cart;
        delete req.session.currentOrder;
        
        res.render('checkout/success', { 
          orderId: order.orderId,
          paymentId 
        });
      }
    });
  } catch (error) {
    res.status(500).render('error', { error: 'Payment confirmation failed' });
  }
};

exports.paymentCancel = (req, res) => {
  delete req.session.currentOrder;
  res.render('checkout/cancel');
};
