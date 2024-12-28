const mongoose = require('mongoose');
const Product = require('../models/Product');
require('dotenv').config();

const sampleProducts = [
  {
    name: "Wireless Bluetooth Headphones",
    description: "High-quality wireless headphones with noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.",
    price: 99.99,
    category: "electronics",
    stock: 50,
    featured: true,
    image: "/images/headphones.jpg"
  },
  {
    name: "Smart Watch Series 5",
    description: "Feature-rich smartwatch with health monitoring, GPS, and waterproof design. Track your fitness and stay connected.",
    price: 199.99,
    category: "electronics",
    stock: 30,
    featured: true,
    image: "/images/smartwatch.jpg"
  },
  {
    name: "Premium Cotton T-Shirt",
    description: "Comfortable 100% cotton t-shirt available in multiple colors. Perfect for everyday wear.",
    price: 24.99,
    category: "clothing",
    stock: 100,
    featured: false,
    image: "/images/tshirt.jpg"
  },
  {
    name: "JavaScript Programming Book",
    description: "Comprehensive guide to modern web development with JavaScript. Includes ES6+ features and real-world projects.",
    price: 39.99,
    category: "books",
    stock: 25,
    featured: true,
    image: "/images/javascript-book.jpg"
  },
  {
    name: "Laptop Backpack",
    description: "Durable laptop backpack with multiple compartments. Fits up to 15-inch laptops and has USB charging port.",
    price: 49.99,
    category: "electronics",
    stock: 75,
    featured: false,
    image: "/images/backpack.jpg"
  },
  {
    name: "Coffee Maker",
    description: "Programmable coffee maker with thermal carafe. Brews 12 cups and has auto-shutoff feature.",
    price: 79.99,
    category: "home",
    stock: 40,
    featured: true,
    image: "/images/coffee-maker.jpg"
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 Connected to MongoDB');
    
    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');
    
    // Insert sample products
    await Product.insertMany(sampleProducts);
    console.log('✅ Sample products inserted successfully');
    
    console.log('🎉 Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
