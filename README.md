# Finance Tracker - Personal Finance Management Application

A production-ready Personal Finance Tracker built with the MERN stack (MongoDB, Express.js, React.js, Node.js). Users can securely manage their finances with features including transaction tracking, category management, financial reports with Chart.js visualizations, Clerk authentication, and a responsive dark mode UI.

---

## Features

- **Authentication System**: Clerk sign-in/sign-up with session-based protection, plus legacy local auth support for existing data
- **Transaction Management**: Add, edit, delete, search, filter, and paginate transactions
- **Category Management**: Default and custom categories for income and expenses
- **Financial Reports**: Dashboard with summary cards, pie charts, bar charts, and line charts
- **Responsive Design**: Mobile-friendly with collapsible sidebar navigation
- **Dark Mode**: Toggle between light and dark themes
- **Export**: Export transactions to CSV and Excel formats
- **Toast Notifications**: User-friendly success/error notifications

---

## Tech Stack

### Frontend
- React.js (Vite)
- React Router v7
- Clerk React
- Axios
- Tailwind CSS
- Chart.js (react-chartjs-2)
- Lucide React (icons)

### Backend
- Node.js
- Express.js
- MongoDB Atlas / Local MongoDB
- Mongoose ODM
- Clerk Express middleware
- bcryptjs (password hashing)
- Helmet (security headers)
- Express Rate Limit
- CORS

---

## Project Structure

```
/
├── backend/              # Express.js backend
│   ├── config/           # Database configuration
│   │   └── db.js         # MongoDB connection
│   ├── middleware/       # Express middleware
│   │   ├── auth.js       # JWT authentication middleware
│   │   ├── validation.js # Input validation
│   │   └── errorHandler.js
│   ├── models/           # Mongoose models
│   │   ├── User.js
│   │   ├── Expense.js
│   │   └── Category.js
│   ├── routes/           # API routes
│   │   ├── auth.js       # Auth endpoints
│   │   ├── expenses.js   # Transaction CRUD
│   │   ├── categories.js # Category management
│   │   └── reports.js    # Analytics endpoints
│   └── server.js         # Entry point
├── src/                  # React frontend
│   ├── components/       # Reusable components
│   ├── context/          # React contexts (Auth, Theme, Toast)
│   ├── pages/            # Page components
│   ├── services/         # API service layer
│   ├── types/            # TypeScript types
│   ├── App.tsx           # Routes and layout
│   └── main.tsx          # Entry point
├── .env                  # Environment variables
├── package.json
├── vite.config.ts
└── README.md
```

---

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas account)

---

## Installation

### 1. Clone or extract the project

```bash
cd finance-tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# MongoDB Configuration
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/finance-tracker
# For MongoDB Atlas (replace with your credentials):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/finance-tracker?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key
CLERK_SECRET_KEY=your-clerk-secret-key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

### 4. Start MongoDB

**Local MongoDB:**
```bash
# Make sure MongoDB is running on your system
# On macOS with Homebrew:
brew services start mongodb-community

# On Ubuntu:
sudo systemctl start mongod

# On Windows:
net start MongoDB
```

**MongoDB Atlas:**
- Create a cluster at [MongoDB Atlas](https://www.mongodb.com/atlas)
- Whitelist your IP address
- Get your connection string and update `MONGODB_URI` in `.env`

---

## Running the Application

### Development Mode (Frontend + Backend)

```bash
npm run dev
```

This starts:
- Frontend at `http://localhost:3000`
- Backend at `http://localhost:5000`

### Run Backend Only

```bash
npm run server
```

### Run Frontend Only

```bash
npx vite
```

### Production Build

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

### Production Server

```bash
npm run server:prod
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get current user profile |
| PUT | `/api/auth/profile` | Update user profile |
| PUT | `/api/auth/password` | Change password |

### Transactions (Expenses)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/expenses` | Create transaction |
| GET | `/api/expenses` | Get all transactions (with filters) |
| GET | `/api/expenses/:id` | Get single transaction |
| PUT | `/api/expenses/:id` | Update transaction |
| DELETE | `/api/expenses/:id` | Delete transaction |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/categories` | Create category |
| GET | `/api/categories` | Get all categories |
| PUT | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/dashboard` | Dashboard summary |
| GET | `/api/reports/monthly` | Monthly income vs expenses |
| GET | `/api/reports/category` | Category breakdown |
| GET | `/api/reports/statistics` | Financial statistics |

---

## Default Categories

### Income
- Salary
- Freelancing
- Investment

### Expense
- Food
- Transport
- Shopping
- Entertainment
- Education
- Healthcare
- Bills

---

## Features Summary

| Feature | Description |
|---------|-------------|
| Authentication | JWT-based auth with secure password hashing |
| Dashboard | Summary cards, recent transactions, charts |
| Transactions | Full CRUD with search, filter, sort, pagination |
| Categories | Custom categories with icon selection |
| Reports | Pie charts, bar charts, line charts, statistics |
| Export | CSV and Excel export |
| Dark Mode | Toggle between light and dark themes |
| Responsive | Mobile-friendly design |
| Toast Notifications | Visual feedback for actions |

---

## Security

- JWT token authentication
- Password hashing with bcrypt (12 rounds)
- Rate limiting on auth endpoints
- Helmet security headers
- CORS configuration
- Input validation on all endpoints
- Error handling middleware

---

## License

MIT
