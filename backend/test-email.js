require('dotenv').config();
const path = require('path');
const { fileURLToPath } = require('url');
const sendOrderConfirmationEmail = require('./utils/sendOrderConfirmationEmail.js');

async function testEmail() {
  try {
    console.log('🧪 Testing email configuration...');
    console.log('📧 EMAIL_USER:', process.env.EMAIL_USER ? 'Set ✅' : 'NOT SET ❌');
    console.log('📧 EMAIL_PASS:', process.env.EMAIL_PASS ? 'Set ✅' : 'NOT SET ❌');
    
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('❌ Please set EMAIL_USER and EMAIL_PASS in your .env file');
      console.log('\n📝 Example .env configuration:');
      console.log('EMAIL_USER=your-email@gmail.com');
      console.log('EMAIL_PASS=your-16-character-app-password');
      return;
    }

    // Test order data
    const testOrder = {
      _id: '64f123456789012345678901',
      items: [
        {
          product: { 
            name: 'Classic White T-Shirt', 
            price: 19.99, 
            imageUrl: 'https://via.placeholder.com/80x80/ffffff/333333?text=T-Shirt' 
          },
          productName: 'Classic White T-Shirt',
          productPrice: 19.99,
          size: 'M',
          quantity: 2
        },
        {
          product: { 
            name: 'Slim Fit Jeans', 
            price: 49.99, 
            imageUrl: 'https://via.placeholder.com/80x80/001f3f/ffffff?text=Jeans' 
          },
          productName: 'Slim Fit Jeans',
          productPrice: 49.99,
          size: '32W/32L',
          quantity: 1
        }
      ],
      totalPrice: 89.97,
      shippingAddress: {
        fullName: 'John Doe',
        address: '123 Fashion Street, Apt 4B',
        city: 'Style City',
        state: 'SC',
        zipCode: '90210',
        country: 'USA'
      },
      billingAddress: {
        fullName: 'John Doe',
        address: '123 Fashion Street, Apt 4B',
        city: 'Style City',
        state: 'SC',
        zipCode: '90210',
        country: 'USA'
      },
      orderDate: new Date(),
      paymentMethod: 'credit-card',
      email: process.env.EMAIL_USER
    };

    console.log('\n📦 Creating test order...');
    console.log(`🛍️  Items: ${testOrder.items.length}`);
    console.log(`💰 Total: $${testOrder.totalPrice}`);
    console.log(`📧 Sending to: ${testOrder.email}`);

    const result = await sendOrderConfirmationEmail({
      to: 'tchanu210@gmail.com',
      order: testOrder
    });

    console.log('\n🎉 SUCCESS!');
    console.log('✅ Test email sent successfully!');
    console.log('📨 Message ID:', result.messageId);
    console.log('📧 Check your inbox (including spam folder)!');
    
  } catch (error) {
    console.error('\n❌ TEST FAILED:');
    console.error('Error message:', error.message);
    
    if (error.code === 'EAUTH') {
      console.error('\n🔐 Authentication Error:');
      console.error('• Check your EMAIL_USER and EMAIL_PASS in .env');
      console.error('• For Gmail: Use App Password (not regular password)');
      console.error('• Enable 2FA and generate App Password: https://myaccount.google.com/apppasswords');
    } else if (error.code === 'ECONNECTION') {
      console.error('\n🌐 Connection Error:');
      console.error('• Check your internet connection');
      console.error('• Verify EMAIL_HOST and EMAIL_PORT in .env');
    }
    
    console.error('\n📝 Your .env should look like:');
    console.error('EMAIL_USER=your-email@gmail.com');
    console.error('EMAIL_PASS=abcd efgh ijkl mnop  # 16-character App Password');
  }
}

// Run the test
testEmail();