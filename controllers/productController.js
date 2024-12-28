const Product = require('../models/Product');

exports.getAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    
    const products = await Product.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    
    const total = await Product.countDocuments();
    
    res.render('products/index', {
      products,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      limit
    });
  } catch (error) {
    res.status(500).render('error', { error: 'Failed to fetch products' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).render('404');
    }
    res.render('products/detail', { product });
  } catch (error) {
    res.status(500).render('error', { error: 'Failed to fetch product' });
  }
};

exports.searchProducts = async (req, res) => {
  try {
    const { query, category } = req.query;
    let searchCriteria = {};
    
    if (query) {
      searchCriteria.$or = [
        { name: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ];
    }
    
    if (category && category !== 'all') {
      searchCriteria.category = category;
    }
    
    const products = await Product.find(searchCriteria);
    res.render('products/search', { products, query, category });
  } catch (error) {
    res.status(500).render('error', { error: 'Search failed' });
  }
};
