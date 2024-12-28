const Product = require('../models/Product');

exports.getCart = (req, res) => {
  const cart = req.session.cart || [];
  const total = calculateCartTotal(cart);
  res.render('cart/index', { cart, total });
};

exports.addToCart = async (req, res) => {
  try {
    const product = await Product.findById(req.body.productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    if (!req.session.cart) {
      req.session.cart = [];
    }
    
    const existingItem = req.session.cart.find(item => 
      item.product._id.toString() === product._id.toString()
    );
    
    if (existingItem) {
      existingItem.quantity += parseInt(req.body.quantity) || 1;
    } else {
      req.session.cart.push({
        product: {
          _id: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          stock: product.stock
        },
        quantity: parseInt(req.body.quantity) || 1
      });
    }
    
    res.json({ 
      success: true, 
      cartCount: getCartCount(req.session.cart),
      total: calculateCartTotal(req.session.cart)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add to cart' });
  }
};

exports.updateCartItem = (req, res) => {
  const { productId, quantity } = req.body;
  
  if (!req.session.cart) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  
  const item = req.session.cart.find(item => 
    item.product._id.toString() === productId
  );
  
  if (item) {
    item.quantity = parseInt(quantity);
    if (item.quantity <= 0) {
      req.session.cart = req.session.cart.filter(item => 
        item.product._id.toString() !== productId
      );
    }
  }
  
  res.json({ 
    success: true, 
    cart: req.session.cart,
    total: calculateCartTotal(req.session.cart),
    cartCount: getCartCount(req.session.cart)
  });
};

exports.removeFromCart = (req, res) => {
  const { productId } = req.params;
  
  if (!req.session.cart) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  
  req.session.cart = req.session.cart.filter(item => 
    item.product._id.toString() !== productId
  );
  
  res.json({ 
    success: true, 
    cartCount: getCartCount(req.session.cart),
    total: calculateCartTotal(req.session.cart)
  });
};

// Helper functions
function getCartCount(cart) {
  return cart ? cart.reduce((total, item) => total + item.quantity, 0) : 0;
}

function calculateCartTotal(cart) {
  return cart ? cart.reduce((total, item) => total + (item.product.price * item.quantity), 0) : 0;
}
