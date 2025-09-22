# Clothing Brand E-Commerce Web App (MERN Stack)

## Overview
This is a full-stack e-commerce application built with the MERN stack for a fictional clothing brand. It includes user authentication, product browsing with search and filters, shopping cart management, and mock checkout with order confirmation email.

## Prerequisites
- Node.js
- MongoDB
- Gmail account for sending emails (or other SMTP)

## Installation
1. Clone the repo: `git clone <repo-url>`
2. Install server dependencies: `cd server && npm install`
3. Install client dependencies: `cd ../client && npm install`
4. Create `.env` in server with variables from `.env.example`
5. Seed products: `npm run seed` in server

## Running the App
1. Start server: `npm start` in server
2. Start client: `npm start` in client
3. Open http://localhost:3000

## Features
- User registration and login
- Browse products with search, filters (category, size, price), pagination
- Add to cart (guest or logged in)
- Update/remove cart items
- Mock checkout (requires login)
- Order confirmation email via Nodemailer

## Notes
- Frontend is basic React with no advanced styling.
- For guest cart, uses localStorage; for logged in, uses MongoDB.
- Merge cart on login is not implemented; can be added.
- Email setup requires app password if using Gmail.