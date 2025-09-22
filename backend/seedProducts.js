const mongoose = require('mongoose');
const Product = require('./models/product');
require('dotenv').config();

const demoProducts = [
  { name: "Classic T-shirt", description: "Soft cotton T-shirt for everyday wear.", price: 15.99, imageUrl: "https://example.com/images/tshirt.jpg", category: "Men", sizes: ["S", "M", "L", "XL"] },
  { name: "Denim Jeans", description: "Slim fit blue jeans.", price: 39.99, imageUrl: "https://example.com/images/jeans.jpg", category: "Men", sizes: ["S", "M", "L", "XL"] },
  { name: "Leather Jacket", description: "Stylish black leather jacket.", price: 89.99, imageUrl: "https://example.com/images/jacket.jpg", category: "Men", sizes: ["M", "L", "XL"] },
  { name: "Summer Dress", description: "Floral print summer dress.", price: 29.99, imageUrl: "https://example.com/images/dress.jpg", category: "Women", sizes: ["S", "M", "L"] },
  { name: "Hoodie", description: "Warm fleece hoodie.", price: 25.99, imageUrl: "https://example.com/images/hoodie.jpg", category: "Women", sizes: ["S", "M", "L", "XL"] },
  { name: "Kids T-shirt", description: "Colorful T-shirt for kids.", price: 12.99, imageUrl: "https://example.com/images/kids-tshirt.jpg", category: "Kids", sizes: ["S", "M", "L"] },
  { name: "Kids Jeans", description: "Comfortable jeans for kids.", price: 19.99, imageUrl: "https://example.com/images/kids-jeans.jpg", category: "Kids", sizes: ["S", "M", "L"] },
  { name: "Polo Shirt", description: "Classic polo shirt.", price: 22.99, imageUrl: "https://example.com/images/polo.jpg", category: "Men", sizes: ["S", "M", "L", "XL"] },
  { name: "Sweatpants", description: "Cozy sweatpants for lounging.", price: 18.99, imageUrl: "https://example.com/images/sweatpants.jpg", category: "Women", sizes: ["S", "M", "L", "XL"] },
  { name: "Denim Skirt", description: "Trendy denim skirt.", price: 24.99, imageUrl: "https://example.com/images/skirt.jpg", category: "Women", sizes: ["S", "M", "L"] },
  { name: "Bomber Jacket", description: "Lightweight bomber jacket.", price: 49.99, imageUrl: "https://example.com/images/bomber.jpg", category: "Men", sizes: ["M", "L", "XL"] },
  { name: "Kids Hoodie", description: "Soft hoodie for kids.", price: 16.99, imageUrl: "https://example.com/images/kids-hoodie.jpg", category: "Kids", sizes: ["S", "M", "L"] },
  { name: "Tank Top", description: "Sleeveless tank top.", price: 13.99, imageUrl: "https://example.com/images/tanktop.jpg", category: "Women", sizes: ["S", "M", "L"] },
  { name: "Cargo Shorts", description: "Durable cargo shorts.", price: 21.99, imageUrl: "https://example.com/images/shorts.jpg", category: "Men", sizes: ["S", "M", "L", "XL"] },
  { name: "Kids Dress", description: "Cute dress for kids.", price: 17.99, imageUrl: "https://example.com/images/kids-dress.jpg", category: "Kids", sizes: ["S", "M", "L"] },
  { name: "Long Sleeve Shirt", description: "Comfortable long sleeve shirt.", price: 19.99, imageUrl: "https://example.com/images/longsleeve.jpg", category: "Men", sizes: ["S", "M", "L", "XL"] },
  { name: "Blouse", description: "Elegant blouse for women.", price: 27.99, imageUrl: "https://example.com/images/blouse.jpg", category: "Women", sizes: ["S", "M", "L"] },
  { name: "Kids Shorts", description: "Light shorts for kids.", price: 11.99, imageUrl: "https://example.com/images/kids-shorts.jpg", category: "Kids", sizes: ["S", "M", "L"] },
  { name: "Sweater", description: "Warm knitted sweater.", price: 34.99, imageUrl: "https://example.com/images/sweater.jpg", category: "Women", sizes: ["S", "M", "L", "XL"] },
  { name: "Track Jacket", description: "Sporty track jacket.", price: 44.99, imageUrl: "https://example.com/images/trackjacket.jpg", category: "Men", sizes: ["M", "L", "XL"] }
];

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    await Product.deleteMany({}); // Clear existing products
    await Product.insertMany(demoProducts);
    console.log('Demo products seeded successfully.');
    process.exit();
  })
  .catch((error) => {
    console.error('Error seeding products:', error);
    process.exit(1);
  });
