# Jewellery Shop Management System

A full-stack **MERN (MongoDB, Express.js, React, Node.js)** application designed for modern jewellery businesses. The system digitizes daily shop operations including inventory management, billing, customer savings schemes, gold loans, supplier ledgers, expense tracking, business analytics, and AI-powered automation.

Built with **React** for the frontend and **Node.js + Express + MongoDB** for the backend, the application integrates **Groq LLMs** to automate repetitive business tasks such as bill parsing, customer follow-ups, business insights, and product description generation.

---

# Table of Contents

- Overview
- Motivation
- Features
- AI Features
- System Architecture
- Technology Stack
- Application Modules
- Database Models
- API Endpoints
- Installation
- Environment Variables
- Running the Project
- Project Structure
- Security Features
- Future Improvements
- License

---

# Overview

Traditional jewellery shops still rely heavily on handwritten ledgers, manual billing, paper-based gold loan records, and physical inventory registers. Managing customer savings schemes, daily gold rates, supplier accounts, and business reports becomes increasingly difficult as the business grows.

This Jewellery Shop Management System provides a complete digital solution by automating business workflows while ensuring secure role-based access for owners, staff, and customers.

The system combines business management with Artificial Intelligence to reduce manual work and improve operational efficiency.

---

# Motivation

Jewellery businesses deal with constantly changing gold prices, confidential profit margins, customer savings plans, gold loans, supplier transactions, and inventory management.

Without a centralized system:

- Billing becomes slow and error-prone.
- Inventory updates are performed manually.
- Gold loan calculations require handwritten records.
- Savings scheme payments are difficult to track.
- Staff may gain access to confidential pricing information.
- Business analytics require manual calculations.

This project eliminates these challenges by providing a secure, centralized, AI-powered business management platform.

---

# Features

## User Authentication & Authorization

Secure authentication using JWT tokens and encrypted passwords.

Supported roles:

- Owner
- Staff
- Customer

Role-based permissions ensure confidential information such as cost prices, margins, and business reports remain accessible only to authorized users.

---

## Inventory Management

Manage jewellery inventory with complete product information.

Each product stores:

- Category
- Metal Type
- Purity
- Weight Range
- Stock Quantity
- Images
- Selling Price
- Hidden Cost Price

Product images are securely uploaded and stored using Cloudinary.

---

## Billing & Sales

Generate professional invoices while automatically calculating:

- Total Amount
- Making Charges
- GST
- Profit
- Bargaining Amount
- Inventory Updates

Every sale is linked directly to inventory records for accurate stock management.

---

## Daily Gold & Silver Rates

Maintain one official gold and silver rate for each day.

Features include:

- Daily Rate Entry
- Historical Rate Tracking
- Rate Comparison
- AI-based Rate Suggestions

---

## Gold Loan Management

Manage customer gold loans digitally.

Track:

- Pledged Jewellery
- Weight
- Purity
- Loan Amount
- Interest
- Repayment History
- Remaining Balance
- Overdue Loans

---

## Savings Scheme Management

Customers can enroll in monthly jewellery savings plans.

The system tracks:

- Installment Payments
- Paid Months
- Pending Months
- Overdue Payments
- Bonus Eligibility

---

## Order Management

Manage customized jewellery orders.

Track:

- Customer Details
- Jewellery Description
- Expected Weight
- Delivery Date
- Order Status

---

## Agent Ledger

Maintain supplier accounts digitally.

Supports:

- Purchases
- Payments
- Returns
- Running Balance

---

## Expense Management

Separate business and personal expenses.

Expenses are categorized and organized monthly for financial reporting.

---

## Margin Configuration

Owner-only settings allow confidential configuration of:

- Gold Margin
- Silver Margin
- Stone Margin
- Making Charges
- GST

Staff members cannot view confidential business margins.

---

## Business Reports

Generate reports including:

- Profit & Loss
- Sales Analytics
- Gold Loan Summary
- Savings Scheme Summary
- Monthly Performance

---

## Customer Enquiries

Customers can enquire directly from the storefront.

Enquiries are automatically stored for staff follow-up and can redirect customers to WhatsApp for immediate communication.

---

# AI Features

The application integrates **Groq LLMs** to automate repetitive business tasks.

---

## Smart Bill Parser

Users can enter billing information in natural language.

Example:

```
22kt chain 8g making 2400
```

The AI automatically extracts:

- Product Type
- Purity
- Weight
- Making Charges
- Gold Rate
- Final Billing Fields

---

## Gold Rate Suggestions

Analyzes recent gold price history and suggests today's expected rate while recommending verification against the live market price.

---

## Loan Summary Generator

Converts raw loan records into easy-to-read summaries.

Supports:

- English
- Telugu

Highlights overdue loans and recommends priority actions.

---

## Savings Scheme Reminder Generator

Automatically drafts polite WhatsApp reminder messages for customers with overdue installment payments.

---

## Monthly Business Insights

Analyzes:

- Sales
- Expenses
- Loans
- Schemes

Generates a natural language business performance summary.

---

## Product Description Generator

Automatically creates customer-friendly product descriptions based on item specifications.

Supports:

- English
- Telugu

---

# System Architecture

```
                  Customer / Staff / Owner

                           │

                           ▼

                 React Frontend (Dashboard)

                           │

                    REST API Requests

                           ▼

               Node.js + Express Backend

      ┌────────────────────┼─────────────────────┐
      │                    │                     │

      ▼                    ▼                     ▼

 Authentication      Business Logic       AI Services

      │                    │                     │

      ▼                    ▼                     ▼

 MongoDB           Cloudinary Storage      Groq API

      │

      ▼

 Reports & Analytics
```

---

# Technology Stack

| Layer | Technology |
|--------|------------|
| Frontend | React 19 |
| Backend | Node.js |
| Framework | Express.js |
| Database | MongoDB |
| ORM | Mongoose |
| Authentication | JWT |
| Password Hashing | bcryptjs |
| Image Storage | Cloudinary |
| AI | Groq API |
| Animation | Framer Motion |
| HTTP Client | Axios |
| Payments | PhonePe (Scaffolded) |

---

# Application Modules

The application consists of several independent modules.

- User Management
- Inventory Management
- Billing System
- Gold Loan Management
- Savings Schemes
- Order Management
- Supplier Ledger
- Expense Management
- Gold Rate Management
- Business Analytics
- AI Assistant
- Customer Enquiries

---

# Database Models

## User

Stores

- Name
- Phone Number
- Password
- Role
- Account Status

---

## Product

Stores

- Category
- Metal Type
- Purity
- Weight
- Images
- Selling Price
- Cost Price
- Stock

---

## Sale

Stores

- Bill Number
- Customer
- Purchased Items
- Profit
- Bargain Amount
- Payment Details

---

## Daily Rate

Stores

- Gold Rate
- Silver Rate
- Date

---

## Loan

Stores

- Customer
- Pledged Jewellery
- Interest
- Repayments
- Outstanding Balance

---

## Savings Scheme

Stores

- Scheme Details
- Duration
- Monthly Installments
- Customer Enrollment

---

## Order

Stores

- Customer
- Product Description
- Expected Weight
- Delivery Status

---

## Agent

Stores supplier ledger information including purchases, payments, and returns.

---

## Expense

Stores

- Expense Type
- Amount
- Category
- Date

---

## Margin Settings

Stores confidential pricing configuration accessible only by the owner.

---

## Enquiry

Stores customer product enquiries generated through the storefront.

---

# API Endpoints

Base URL

```
/api
```

---

## Authentication

| Method | Endpoint |
|---------|----------|
| POST | /auth/register |
| POST | /auth/login |
| GET | /auth/me |
| PUT | /auth/update-profile |
| GET | /auth/users |
| PUT | /auth/users/:id/toggle-status |

---

## Products

| Method | Endpoint |
|---------|----------|
| GET | /products |
| GET | /products/:id |
| POST | /products |
| PUT | /products/:id |
| PATCH | /products/:id/stock |
| PATCH | /products/:id/toggle-visibility |
| DELETE | /products/:id |

---

## Sales

Standard CRUD operations under:

```
/sales
```

---

## Gold Loans

Supports:

- Create Loan
- Repayment
- Outstanding Balance
- Interest Calculation

Endpoints under:

```
/loans
```

---

## Savings Schemes

Endpoints under

```
/schemes
```

and

```
/scheme-applications
```

---

## Orders

Endpoints under

```
/orders
```

---

## Agents

Supplier ledger management under

```
/agents
```

---

## Expenses

Expense management under

```
/expenses
```

---

## Daily Rates

Daily gold and silver rates under

```
/daily-rates
```

---

## Margin Settings

Owner-only endpoints under

```
/margins
```

---

## Reports

Available reports include

- Dashboard
- Profit & Loss
- Sales Analytics
- Loan Summary
- Savings Scheme Summary

---

## AI Endpoints

| Endpoint | Description |
|-----------|-------------|
| POST /ai/parse-bill | Smart bill parsing |
| GET /ai/suggest-rate | Gold rate prediction |
| GET /ai/loan-summary | Loan analysis |
| GET /ai/scheme-alerts | Reminder generation |
| GET /ai/monthly-insights | Business insights |
| POST /ai/generate-description | Product description |

---

# Installation

Clone the repository

```bash
git clone https://github.com/yourusername/Jewellery-Shop-Management-System.git

cd Jewellery-Shop-Management-System
```

---

# Backend Setup

Navigate to backend

```bash
cd jewellery-project
```

Install dependencies

```bash
npm install
```

Run development server

```bash
npm run dev
```

or

```bash
npm start
```

---

# Frontend Setup

Navigate to frontend

```bash
cd jewellery-frontend
```

Install dependencies

```bash
npm install
```

Run React application

```bash
npm start
```

Frontend

```
http://localhost:3000
```

Backend

```
http://localhost:5000
```

---

# Environment Variables

Create a

```
.env
```

file inside the backend.

```env
PORT=5000

NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key

JWT_EXPIRE=30d

CLOUDINARY_CLOUD_NAME=

CLOUDINARY_API_KEY=

CLOUDINARY_API_SECRET=

GROQ_API_KEY=

GROQ_MODEL=llama-3.3-70b-versatile

PHONEPE_MERCHANT_ID=

PHONEPE_SALT_KEY=

PHONEPE_SALT_INDEX=1

PHONEPE_BASE_URL=

SHOP_WHATSAPP_NUMBER=

FRONTEND_URL=http://localhost:3000
```

---

# Project Structure

```
Jewellery-Shop-Management-System/

│

├── jewellery-project/

│   ├── config/

│   ├── controllers/

│   ├── middleware/

│   ├── models/

│   ├── routes/

│   ├── utils/

│   ├── seedData.js

│   └── server.js

│

└── jewellery-frontend/

    └── src/

        ├── components/

        ├── context/

        ├── pages/

        │   ├── admin/

        │   └── customer/

        └── utils/
```

---

# Security Features

The application follows several security best practices.

- JWT Authentication
- bcrypt Password Encryption
- Role-Based Authorization
- Protected API Routes
- Hidden Cost Prices
- Owner-only Margin Configuration
- Secure Cloudinary Uploads
- Environment Variable Configuration
- Input Validation
- Error Handling Middleware

---

# Future Improvements

Possible enhancements include:

- PhonePe Payment Integration
- Razorpay Support
- Barcode & QR Code Billing
- GST Invoice PDF Generation
- SMS Notifications
- Email Receipts
- Inventory Forecasting
- Multi-Branch Management
- Offline Billing Support
- Customer Loyalty Points
- Real-Time Inventory Synchronization
- Voice-Based Billing
- AI Demand Forecasting
- AI Jewellery Recommendation System
- Mobile Application
- Dashboard Data Visualization

---

# License

This project was developed for a real jewellery business.

No open-source license has been added yet.

All rights remain reserved by the author until a license is explicitly included.
