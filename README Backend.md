# E-Commerce Clothing Store Backend

## Setup Instructions

1. **Clone the repository**
   ```powershell
   git clone <your-repo-url>
   cd E-Commerce/backend
   ```

2. **Install dependencies**
  ```powershell
  npm install express mongoose dotenv bcryptjs jsonwebtoken nodemailer
  ```

3. **Configure environment variables**
   - Create a `.env` file in the `backend` folder:
     ```env
     MONGO_URI=mongodb://localhost:27017/ecommerce
     PORT=5000
     JWT_SECRET=your_jwt_secret
     EMAIL_USER=your_email@gmail.com
     EMAIL_PASS=your_email_password
     ```

4. **Seed demo products**
   ```powershell
   node seedProducts.js
   ```

5. **Start the server**
   ```powershell
   npm start
   ```

---

## API Endpoints

### User Authentication
- **POST /api/auth/register**
  - Register a new user (name, email, password)
  - Example request:
    ```json
    {
      "name": "John Doe",
      "email": "john@example.com",
      "password": "password123"
    }
    ```
  - Example response:
    ```json
    {
      "message": "User registered successfully."
    }
    ```
- **POST /api/auth/login**
  - Log in and receive JWT token
  - Example request:
    ```json
    {
      "email": "john@example.com",
      "password": "password123"
    }
    ```
  - Example response:
    ```json
    {
      "token": "<jwt_token>",
      "user": {
        "id": "<user_id>",
        "name": "John Doe",
        "email": "john@example.com"
      }
    }
    ```

### Product Catalog
- **GET /api/products**
  - Get all products
  - Example response:
    ```json
    [
      {
        "_id": "<product_id>",
        "name": "Classic T-shirt",
        "description": "Soft cotton T-shirt for everyday wear.",
        "price": 15.99,
        "imageUrl": "https://example.com/images/tshirt.jpg",
        "category": "Men",
        "sizes": ["S", "M", "L", "XL"]
      }
    ]
    ```
- **GET /api/products/:id**
  - Get product details by ID
  - Example response:
    ```json
    {
      "_id": "<product_id>",
      "name": "Classic T-shirt",
      "description": "Soft cotton T-shirt for everyday wear.",
      "price": 15.99,
      "imageUrl": "https://example.com/images/tshirt.jpg",
      "category": "Men",
      "sizes": ["S", "M", "L", "XL"]
    }
    ```
**GET /api/products/search?query=&category=&size=&minPrice=&maxPrice=&page=&limit=**
  - Search, filter, and paginate products (use `/api/products/search`)
  - Example request (query params):
    ```http
    GET /api/products/search?page=1&limit=10&category=Men&size=M&minPrice=10&maxPrice=50&query=shirt
    ```
  - Example request (JSON body, if using POST):
    ```json
    {
      "query": "shirt",
      "category": "Men",
      "size": "M",
      "minPrice": 10,
      "maxPrice": 50,
      "page": 1,
      "limit": 10
    }
    ```
  - Example response:
    ```json
    {
      "products": [ ... ],
      "total": 20,
      "page": 1,
      "pages": 2
    }
    ```

### Shopping Cart
**POST /api/cart**
  - Add item to cart (product, size, quantity, userId for guest, productName optional)
  - Example request:
    ```json
    {
      "product": "<product_id>",
      "size": "M",
      "quantity": 2,
      "userId": "<user_id>", // optional for guest
      "productName": "T-shirt" // optional, for display
    }
    ```
  - Example response:
    ```json
    {
      "message": "Item added to cart.",
      "cart": { ... }
    }
    ```
**PUT /api/cart/:itemId**
  - Update cart item quantity/size
  - Example request:
    ```json
    {
      "quantity": 3,
      "size": "L",
      "userId": "<user_id>" // optional for guest
    }
    ```
**DELETE /api/cart/:itemId**
  - Remove item from cart
  - Example response:
    ```json
    {
      "message": "Item removed from cart."
    }
    ```
**GET /api/cart?userId=<user_id>**
  - Get current user's cart (or guest cart)
  - Example response:
    ```json
    {
      "items": [
        {
          "product": "<product_id>",
          "productName": "T-shirt",
          "size": "M",
          "quantity": 2
        }
      ]
    }
    ```

### Orders
**POST /api/orders**
  - Create a new order (checkout)
  - Example request:
    ```json
    {
      "items": [
        { "product": "<product_id>", "size": "M", "quantity": 2 }
      ],
      "totalPrice": 31.98,
      "userId": "<user_id>",
      "email": "john@example.com" // for confirmation email
    }
    ```
  - Example response:
    ```json
    {
      "message": "Order placed successfully.",
      "order": {
        "_id": "<order_id>",
        "items": [ ... ],
        "totalPrice": 31.98,
        "orderDate": "2025-09-22T12:34:56.789Z"
      }
    }
    ```
- **GET /api/orders/:id**
  - Get order details by ID
  - Example response:
    ```json
    {
      "_id": "<order_id>",
      "items": [ ... ],
      "totalPrice": 31.98,
      "orderDate": "2025-09-22T12:34:56.789Z"
    }
    ```
- **GET /api/orders/user/:userId**
  - Get all orders for a user
  - Example response:
    ```json
    [ ... ]
    ```

---

## Features
- User registration & login (JWT authentication)
- Secure password storage (bcrypt)
- Clothing catalog with seeded demo items
- Product search, filters, and pagination
-- Shopping cart (per user or guest)
-- Order creation and storage
-- Order confirmation email (Nodemailer, sent after checkout)

---

## Notes
- Ensure MongoDB is running locally or update `MONGO_URI` for your setup.
- For email confirmation, use valid SMTP credentials in `.env`.
- All protected routes require JWT token in `Authorization` header: `Bearer <token>`

---

## License
MIT
