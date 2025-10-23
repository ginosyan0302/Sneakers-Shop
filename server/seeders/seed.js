const fs = require('fs').promises;
const path = require('path');
const { connectDB } = require('../config/db');
const { Product, User, Admin, Order } = require('../models');

// Կարդալ JSON ֆայլը
const readJSON = async (filename) => {
  try {
    const filePath = path.join(__dirname, '../../data', filename);
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`❌ Error reading ${filename}:`, error.message);
    return [];
  }
};

// Seeding functions
const seedProducts = async () => {
  try {
    console.log('📦 Seeding Products...');
    const products = await readJSON('products.json');
    
    if (products.length === 0) {
      console.log('⚠️  No products found in products.json');
      return;
    }

    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');

    // Insert products
    await Product.insertMany(products, { ordered: false });

    console.log(`✅ Successfully seeded ${products.length} products`);
  } catch (error) {
    console.error('❌ Error seeding products:', error.message);
    throw error;
  }
};

const seedUsers = async () => {
  try {
    console.log('👥 Seeding Users...');
    const users = await readJSON('users.json');
    
    if (users.length === 0) {
      console.log('⚠️  No users found in users.json');
      return;
    }

    // Clean up users data (remove empty lines)
    const cleanUsers = users.filter(user => user && user._id);

    // Clear existing users
    await User.deleteMany({});
    console.log('🗑️  Cleared existing users');

    // Insert users
    await User.insertMany(cleanUsers, { ordered: false });

    console.log(`✅ Successfully seeded ${cleanUsers.length} users`);
  } catch (error) {
    console.error('❌ Error seeding users:', error.message);
    throw error;
  }
};

const seedAdmins = async () => {
  try {
    console.log('👨‍💼 Seeding Admins...');
    const admins = await readJSON('admins.json');
    
    if (admins.length === 0) {
      console.log('⚠️  No admins found in admins.json');
      return;
    }

    // Clear existing admins
    await Admin.deleteMany({});
    console.log('🗑️  Cleared existing admins');

    // Insert admins
    await Admin.insertMany(admins, { ordered: false });

    console.log(`✅ Successfully seeded ${admins.length} admins`);
  } catch (error) {
    console.error('❌ Error seeding admins:', error.message);
    throw error;
  }
};

const seedOrders = async () => {
  try {
    console.log('📋 Seeding Orders...');
    const orders = await readJSON('orders.json');
    
    if (orders.length === 0) {
      console.log('⚠️  No orders found in orders.json');
      return;
    }

    // Clear existing orders
    await Order.deleteMany({});
    console.log('🗑️  Cleared existing orders');

    // Insert orders
    await Order.insertMany(orders, { ordered: false });

    console.log(`✅ Successfully seeded ${orders.length} orders`);
  } catch (error) {
    console.error('❌ Error seeding orders:', error.message);
    throw error;
  }
};

// Main seeding function
const runSeeds = async () => {
  try {
    console.log('\n========================================');
    console.log('🌱 Starting Database Seeding Process');
    console.log('========================================\n');

    // Connect to database
    await connectDB();

    console.log('🔄 MongoDB connected, starting to seed data...\n');

    // Run all seeders
    await seedProducts();
    await seedUsers();
    await seedAdmins();
    await seedOrders();

    console.log('\n========================================');
    console.log('✅ Database Seeding Completed Successfully!');
    console.log('========================================');
    console.log('');
    console.log('📊 Database Summary:');
    console.log(`   Products: ${await Product.countDocuments()}`);
    console.log(`   Users: ${await User.countDocuments()}`);
    console.log(`   Admins: ${await Admin.countDocuments()}`);
    console.log(`   Orders: ${await Order.countDocuments()}`);
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('\n========================================');
    console.error('❌ Database Seeding Failed!');
    console.error('========================================');
    console.error('Error:', error.message);
    console.error('');
    console.error('💡 Troubleshooting:');
    console.error('   1. Make sure MongoDB is running: net start MongoDB');
    console.error('   2. Check your config.env MONGODB_URI');
    console.error('   3. Run: npm run db:test');
    console.error('');
    process.exit(1);
  }
};

// Run seeder if called directly
if (require.main === module) {
  runSeeds();
}

module.exports = { runSeeds, seedProducts, seedUsers, seedAdmins, seedOrders };
