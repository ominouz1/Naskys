# Naskys - Dessert Shop E-Commerce Application

A modern, full-stack e-commerce application for a dessert shop built with React, Express, and Oracle Database.

## 📋 Project Structure

```
naskys/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js          # Oracle connection pool setup
│   │   │   └── database-schema.sql  # Database schema (tables, sequences, indexes)
│   │   ├── routes/                  # API route definitions
│   │   │   ├── auth.js
│   │   │   ├── products.js
│   │   │   ├── cart.js
│   │   │   ├── orders.js
│   │   │   └── admin.js
│   │   ├── controllers/             # Business logic
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── cartController.js
│   │   │   ├── orderController.js
│   │   │   └── adminController.js
│   │   ├── middleware/              # Express middleware
│   │   │   ├── errorHandler.js
│   │   │   └── authentication.js
│   │   ├── utils/                   # Utility functions
│   │   └── server.js                # Main Express server
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── pages/                   # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── AdminPanel.jsx
│   │   │   └── NotFound.jsx
│   │   ├── components/              # Reusable components
│   │   │   ├── Layout.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── context/                 # State management (Zustand stores)
│   │   │   ├── authStore.js
│   │   │   └── cartStore.js
│   │   ├── utils/
│   │   │   ├── api.js               # API client configuration
│   │   │   └── helpers.js           # Utility functions
│   │   ├── styles/                  # CSS stylesheets
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── index.css
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## 🔧 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Oracle Database
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **HTTP Client**: Axios

### Frontend
- **Library**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Styling**: CSS (modern CSS features)

## 🗄️ Database Schema

### Core Tables
- **users**: User accounts (customers, staff, admin)
- **categories**: Product categories
- **products**: Dessert products
- **inventory**: Product stock management
- **cart_items**: Shopping cart items
- **orders**: Customer orders
- **order_items**: Individual items in orders
- **payments**: Payment transactions
- **reviews**: Product reviews and ratings
- **user_addresses**: Delivery addresses
- **activity_logs**: User activity tracking
- **sales_reports**: Sales analytics

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- Oracle Database 21c or higher
- Oracle Instant Client (for thick mode connection)

### Backend Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your Oracle credentials:
   ```
   DB_USER=your_oracle_user
   DB_PASSWORD=your_oracle_password
   DB_CONNECT_STRING=localhost:1521/XE
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   ```

3. **Create database schema**
   - Connect to Oracle and run the SQL script:
   ```bash
   sqlplus username/password@database @src/config/database-schema.sql
   ```

4. **Start the server**
   ```bash
   npm run dev
   ```
   
   Server runs on `http://localhost:5000`

### Frontend Setup

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```
   
   App runs on `http://localhost:3000`

3. **Build for production**
   ```bash
   npm run build
   ```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/change-password` - Change password

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/category/:categoryId` - Get products by category
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Cart
- `GET /api/cart` - Get cart items
- `POST /api/cart/add` - Add to cart
- `PUT /api/cart/:itemId` - Update cart item
- `DELETE /api/cart/:itemId` - Remove from cart
- `DELETE /api/cart` - Clear cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/cancel` - Cancel order

### Admin
- `GET /api/admin/dashboard` - Dashboard overview
- `GET /api/admin/products` - All products
- `GET /api/admin/categories` - All categories
- `GET /api/admin/inventory` - Inventory status
- `GET /api/admin/reports/sales` - Sales report
- `GET /api/admin/reports/products` - Product report
- `GET /api/admin/reports/revenue` - Revenue report

## 🔐 Authentication

The application uses JWT tokens for authentication. After login/register:
- Token is stored in `localStorage`
- Token is sent in `Authorization: Bearer <token>` header
- Protected routes require valid token
- Admin routes require `role: 'admin'`

## 🎨 Features

### Customer Features
- User registration and authentication
- Browse products by category
- Shopping cart management
- Order placement
- Order tracking
- Product reviews
- Profile management

### Admin Features
- Dashboard with sales overview
- Product management (CRUD)
- Category management
- Inventory management
- Order management
- Sales reports
- User management
- Revenue analytics

## 🔄 State Management

### Zustand Stores
- **authStore**: User authentication state
- **cartStore**: Shopping cart state

Both stores use localStorage for persistence.

## 🛠️ Development

### Code Organization
- Controllers handle business logic
- Routes define API endpoints
- Middleware handles cross-cutting concerns
- Components are reusable and focused
- Stores manage global state

### Adding New Features
1. Create database tables if needed
2. Create API routes and controllers
3. Create React components/pages
4. Add store slices if needed
5. Update API client if needed
6. Add styling

## 📝 Environment Variables

### Backend (.env)
```
DB_USER=
DB_PASSWORD=
DB_CONNECT_STRING=
JWT_SECRET=
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
PAYSTACK_PUBLIC_KEY=
PAYSTACK_SECRET_KEY=
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## 📦 Dependencies

### Backend
- express: Web framework
- oracledb: Oracle database driver
- cors: Cross-origin support
- dotenv: Environment variables
- jsonwebtoken: JWT authentication
- bcryptjs: Password hashing
- axios: HTTP client

### Frontend
- react: UI library
- react-dom: React DOM rendering
- react-router-dom: Client-side routing
- zustand: State management
- axios: HTTP client
- @vitejs/plugin-react: Vite React plugin
- vite: Build tool

## 🚦 Running the Application

### Development Mode
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Visit `http://localhost:3000` to access the application.

### Production Build
```bash
# Backend - uses npm start
npm start

# Frontend - build and preview
npm run build
npm run preview
```

## 📊 Database Initialization

The database schema includes:
- 12 main tables
- 12 sequences for auto-increment
- 10 indexes for performance optimization
- Referential integrity with foreign keys
- Check constraints for data validation

## 🔍 API Response Format

### Success Response
```json
{
  "data": {...},
  "message": "Success message"
}
```

### Error Response
```json
{
  "error": "Error message",
  "details": {...}
}
```

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project for educational purposes.

## 📞 Support

For issues or questions, please create an issue in the repository.

---

**Built with ❤️ by the Naskys Team**
