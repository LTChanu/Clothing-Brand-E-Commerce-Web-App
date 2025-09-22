const nodemailer = require('nodemailer');

async function sendOrderConfirmationEmail({ to, order }) {
  // Configure transporter (use your SMTP credentials)
  const transporter = nodemailer.createTransport({ // FIXED: createTransport, not createTransporter
    service: 'gmail', // or your email provider
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  // Verify transporter connection (optional)
  await transporter.verify()
    .then(() => console.log('✅ Email transporter ready'))
    .catch((error) => console.error('❌ Email transporter error:', error));

  // Calculate total items
  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
  
  // Format order date
  const orderDate = new Date(order.orderDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    timeZoneName: 'short'
  });

  // Build order items HTML with better styling
  const itemsHtml = order.items.map(item => {
    const itemTotal = (item.productPrice * item.quantity).toFixed(2);
    return `
      <tr style="border-bottom: 1px solid #e9ecef;">
        <td style="padding: 12px 0; vertical-align: top;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <img src="${item.imageUrl || 'https://via.placeholder.com/80x80?text=Product'}" 
                 alt="${item.productName}" 
                 style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px; border: 1px solid #e9ecef;">
            <div style="flex: 1;">
              <div style="font-weight: 600; margin-bottom: 4px; color: #333;">
                ${item.productName}
              </div>
              <div style="font-size: 14px; color: #666; margin-bottom: 2px;">
                Size: <span style="font-weight: 500;">${item.size}</span>
              </div>
              <div style="font-size: 14px; color: #666;">
                Qty: <span style="font-weight: 500;">${item.quantity}</span>
              </div>
            </div>
          </div>
        </td>
        <td style="padding: 12px 0; text-align: right; font-weight: 600; color: #28a745;">
          Unit: $${item.productPrice.toFixed(2)}<br>
          <strong>Total: $${itemTotal}</strong>
        </td>
      </tr>
    `;
  }).join('');

  // Main HTML email template
  const htmlEmail = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Confirmation - Clothing Store</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          line-height: 1.6;
          color: #333;
          background-color: #f4f4f4;
        }
        .container {
          max-width: 600px;
          margin: 20px auto;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
          overflow: hidden;
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-align: center;
          padding: 40px 20px;
        }
        .logo {
          font-size: 2.2em;
          font-weight: 700;
          margin-bottom: 8px;
          letter-spacing: -0.5px;
        }
        .tagline {
          font-size: 1.1em;
          opacity: 0.9;
          margin-bottom: 20px;
        }
        .success-icon {
          font-size: 4.5em;
          margin: 20px 0;
          display: block;
        }
        .content {
          padding: 40px 30px;
        }
        .order-id {
          background: #e3f2fd;
          border-left: 4px solid #2196f3;
          padding: 20px;
          margin: 30px 0;
          border-radius: 0 8px 8px 0;
        }
        .order-id strong {
          color: #1976d2;
          font-size: 1.3em;
        }
        .order-meta {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 20px;
          margin: 30px 0;
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
        }
        .meta-item {
          text-align: center;
        }
        .meta-value {
          font-size: 1.4em;
          font-weight: 700;
          color: #333;
          margin-bottom: 4px;
        }
        .meta-label {
          font-size: 0.85em;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .order-details {
          margin: 30px 0;
        }
        .order-details h3 {
          color: #333;
          margin-bottom: 20px;
          font-size: 1.3em;
          border-bottom: 2px solid #e9ecef;
          padding-bottom: 8px;
        }
        .items-table {
          width: 100%;
          border-collapse: collapse;
          background: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          margin-bottom: 20px;
        }
        .items-table th {
          background: #f8f9fa;
          padding: 15px;
          text-align: left;
          font-weight: 600;
          color: #555;
          border-bottom: 2px solid #e9ecef;
        }
        .items-table td {
          padding: 15px;
          vertical-align: top;
          border-bottom: 1px solid #f0f0f0;
        }
        .item-image {
          width: 60px;
          height: 60px;
          object-fit: cover;
          border-radius: 6px;
          border: 1px solid #e9ecef;
        }
        .item-name {
          font-weight: 600;
          color: #333;
          margin-bottom: 6px;
        }
        .item-meta {
          font-size: 0.9em;
          color: #666;
          margin-bottom: 4px;
        }
        .item-meta strong {
          color: #333;
        }
        .item-price {
          font-weight: 700;
          color: #28a745;
          text-align: right;
          font-size: 1.1em;
        }
        .total-row {
          background: #f8f9fa;
          border-top: 2px solid #dee2e6;
        }
        .total-row td {
          padding: 20px 15px;
          font-size: 1.3em;
        }
        .total-row .meta-value {
          color: #28a745;
        }
        .address-section {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          margin: 20px 0;
        }
        .address-header {
          font-weight: 600;
          color: #28a745;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .address-content {
          line-height: 1.6;
          color: #555;
        }
        .cta-section {
          text-align: center;
          margin: 40px 0;
        }
        .cta-button {
          display: inline-block;
          padding: 14px 28px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-decoration: none;
          border-radius: 50px;
          font-weight: 600;
          font-size: 1em;
          margin: 0 10px;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }
        .cta-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }
        .cta-button.secondary {
          background: #6c757d;
          box-shadow: 0 4px 15px rgba(108, 117, 125, 0.3);
        }
        .cta-button.secondary:hover {
          background: #5a6268;
          box-shadow: 0 6px 20px rgba(108, 117, 125, 0.4);
        }
        .footer {
          background: #f8f9fa;
          padding: 30px 20px;
          text-align: center;
          border-top: 1px solid #e9ecef;
        }
        .footer p {
          color: #666;
          margin-bottom: 8px;
        }
        .support-info {
          background: #e9ecef;
          padding: 15px;
          border-radius: 6px;
          margin-top: 20px;
        }
        .support-info strong {
          color: #333;
        }
        @media (max-width: 600px) {
          .container { margin: 10px; }
          .content { padding: 20px 15px; }
          .order-meta { 
            grid-template-columns: repeat(2, 1fr); 
            gap: 15px; 
          }
          .items-table th, .items-table td { 
            padding: 12px 8px; 
            font-size: 0.9em; 
          }
          .item-image { width: 50px; height: 50px; }
          .cta-button { 
            display: block; 
            margin: 10px auto; 
            text-align: center; 
          }
        }
        @media (max-width: 400px) {
          .order-meta { grid-template-columns: 1fr; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <h1 class="logo">Clothing Store</h1>
          <p class="tagline">Your style, delivered with care</p>
          <div style="font-size: 5em; margin: 20px 0; color: #28a745;">✓</div>
          <h2 style="margin: 0 0 10px 0; font-size: 1.8em;">Order Confirmed!</h2>
          <p style="font-size: 1.1em; opacity: 0.9;">
            Thank you for shopping with us! Your order is confirmed and being processed.
          </p>
        </div>

        <!-- Content -->
        <div class="content">
          <!-- Order ID -->
          <div class="order-id">
            <strong>Order Confirmation #${order._id.slice(-8).toUpperCase()}</strong>
            <p style="margin: 8px 0 0 0; color: #666; font-size: 0.95em;">
              Placed on ${orderDate}
            </p>
          </div>

          <!-- Order Summary Stats -->
          <div class="order-meta">
            <div class="meta-item">
              <div class="meta-value" style="color: #007bff;">${totalItems}</div>
              <div class="meta-label">Items Ordered</div>
            </div>
            <div class="meta-item">
              <div class="meta-value" style="color: #28a745;">$${order.totalPrice.toFixed(2)}</div>
              <div class="meta-label">Order Total</div>
            </div>
            <div class="meta-item">
              <div class="meta-value" style="color: #17a2b8;">${order.paymentMethod.replace('-', ' ').toUpperCase()}</div>
              <div class="meta-label">Payment Method</div>
            </div>
          </div>

          <!-- Order Items -->
          <div class="order-details">
            <h3>What's in your order</h3>
            <table class="items-table">
              <thead>
                <tr>
                  <th>Product Details</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
                <tr class="total-row">
                  <td style="padding-left: 0;"><strong>Total (${totalItems} item${totalItems !== 1 ? 's' : ''})</strong></td>
                  <td style="padding-right: 0;"><strong style="color: #28a745;">$${order.totalPrice.toFixed(2)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Shipping Address -->
          <div class="address-section">
            <div class="address-header">
              📦 <span>Shipping Address</span>
            </div>
            <div class="address-content">
              ${order.shippingAddress ? `
                <strong>${order.shippingAddress.fullName}</strong><br>
                ${order.shippingAddress.address}<br>
                ${order.shippingAddress.city}, ${order.shippingAddress.state}<br>
                ${order.shippingAddress.zipCode} ${order.shippingAddress.country}
              ` : `
                <em>Shipping details will be confirmed soon</em>
              `}
            </div>
          </div>

          ${order.billingAddress && (order.billingAddress.address !== order.shippingAddress?.address) ? `
          <!-- Billing Address -->
          <div class="address-section">
            <div class="address-header">
              💳 <span>Billing Address</span>
            </div>
            <div class="address-content">
              <strong>${order.billingAddress.fullName}</strong><br>
              ${order.billingAddress.address}<br>
              ${order.billingAddress.city}, ${order.billingAddress.state}<br>
              ${order.billingAddress.zipCode} ${order.billingAddress.country}
            </div>
          </div>
          ` : ''}

          <!-- Next Steps -->
          <div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin: 30px 0; border-left: 4px solid #ffc107;">
            <h3 style="color: #856404; margin: 0 0 10px 0;">📋 Next Steps</h3>
            <ul style="color: #856404; margin: 0; padding-left: 20px;">
              <li>We'll process your order within <strong>24 hours</strong></li>
              <li>Expected delivery: <strong>3-5 business days</strong></li>
              <li>You'll receive a shipping confirmation email soon</li>
              <li>Track your order anytime in your <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/orders" style="color: #007bff;">account</a></li>
            </ul>
          </div>

          <!-- Call to Action -->
          <div class="cta-section">
            <p style="color: #666; margin-bottom: 25px; font-size: 1.1em; text-align: center;">
              While you wait, why not check out our new arrivals?
            </p>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" class="cta-button">🛍️ Continue Shopping</a>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/orders" class="cta-button secondary">📦 Track Orders</a>
          </div>

          <!-- Support -->
          <div class="support-info">
            <p style="margin: 0 0 10px 0;"><strong>Need help?</strong> We're here for you 24/7!</p>
            <div style="display: flex; justify-content: center; gap: 20px; flex-wrap: wrap; margin-top: 10px;">
              <div style="text-align: center;">
                <a href="mailto:support@clothingstore.com" style="color: #007bff; text-decoration: none; font-weight: 500;">
                  📧 support@clothingstore.com
                </a>
              </div>
              <div style="text-align: center;">
                <a href="tel:+1234567890" style="color: #007bff; text-decoration: none; font-weight: 500;">
                  📞 (123) 456-7890
                </a>
              </div>
            </div>
            <p style="font-size: 0.9em; margin-top: 10px; opacity: 0.8;">
              🕒 Available Mon-Fri 9AM-6PM EST
            </p>
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <div style="margin-bottom: 20px;">
            <p>Thank you for choosing <strong style="color: #007bff;">Clothing Store</strong></p>
            <p style="font-size: 0.9em; color: #999;">
              Your style, our passion ✨ | Fashion that fits your life
            </p>
          </div>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e9ecef;">
          <p style="font-size: 0.8em; color: #bbb; margin: 0;">
            © 2025 Clothing Store. All rights reserved. | 
            <a href="#" style="color: #999;">Privacy Policy</a> | 
            <a href="#" style="color: #999;">Terms of Service</a>
          </p>
          <p style="font-size: 0.75em; color: #ccc; margin-top: 10px;">
            This is an automated confirmation. Please don't reply directly to this email.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  // Plain text version for email clients that don't support HTML
  const textEmail = `
Order Confirmation #${order._id.slice(-8).toUpperCase()}

Thank you for your purchase with Clothing Store! 🎉

Order Details:
├── Order ID: ${order._id.slice(-8).toUpperCase()}
├── Date: ${orderDate}
└── Payment: ${order.paymentMethod.replace('-', ' ').toUpperCase()}

Order Summary:
${order.items.map(item => `  
  ├─ ${item.productName} (Size: ${item.size})
  │  ├─ Quantity: ${item.quantity}
  │  └─ $${(item.productPrice * item.quantity).toFixed(2)}
`).join('\n')}

Total: $${order.totalPrice.toFixed(2)} (${totalItems} item${totalItems !== 1 ? 's' : ''})

Shipping Address:
${order.shippingAddress ? `
${order.shippingAddress.fullName}
${order.shippingAddress.address}
${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}
${order.shippingAddress.country}
` : 'Shipping details will be confirmed soon'}

Next Steps:
• Processing within 24 hours
• Expected delivery: 3-5 business days  
• Shipping confirmation email coming soon
• Track anytime in your account

Need help? We're here for you:
📧 support@clothingstore.com
📞 (123) 456-7890
🕒 Mon-Fri 9AM-6PM EST

Thank you for choosing Clothing Store!
Your style, our passion ✨

© 2025 Clothing Store. All rights reserved.
  `;

  const mailOptions = {
    from: `"Clothing Store" <${process.env.EMAIL_USER}>`,
    to,
    subject: `✅ Order Confirmed - #${order._id.slice(-8).toUpperCase()} | Clothing Store`,
    html: htmlEmail,
    text: textEmail,
    headers: {
      'X-Mailer': 'Clothing Store Order System v2.0'
    }
  };

  console.log('📧 Sending confirmation email to:', to);
  console.log('📦 Order details:', { totalItems, totalPrice: order.totalPrice });
  
  const info = await transporter.sendMail(mailOptions);
  
  console.log('✅ Email sent successfully!');
  console.log('📨 Message ID:', info.messageId);
  
  return info;
}

module.exports = sendOrderConfirmationEmail;