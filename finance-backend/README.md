# Finance Dashboard Backend API

This is the backend service for the Finance Dashboard. It provides a RESTful API to manage users, authentications, and financial transactions. It is built using **Node.js**, **Express.js**, and uses **Prisma ORM** with a **PostgreSQL** database.

## 🚀 Technologies Used

- **Node.js** & **Express.js** - Server framework
- **Prisma** - Next-generation ORM for Node.js and TypeScript
- **PostgreSQL** - Relational database
- **JWT (JSON Web Tokens)** - For secure authentication
- **Bcrypt.js** - For password hashing
- **Express Validator** - For request data validation
- **Helmet** & **CORS** - For API security

## 📁 Project Structure

```
finance-backend/
├── prisma/             # Prisma schema and migrations
├── src/
│   ├── controllers/    # Route handlers
│   ├── middleware/    # Custom middlewares (auth, errorHandler)
│   ├── routes/         # Express routes definitions
│   ├── services/       # Business logic (optional)
│   ├── utils/          # Helper functions
│   ├── app.js          # Express app setup and middleware configuration
│   └── prismaClient.js # Prisma client instantiation
├── .env.example       # Example environment variables
└── package.json       # Project dependencies and scripts
```

## 🛠️ Getting Started Locally

### Prerequisites

- Node.js (v18+)
- PostgreSQL installed and running locally (or a cloud DB like Neon/Supabase)

### 1. Installation

Clone the repository and install the dependencies:

```bash
cd finance-backend
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory based on the provided `.env.example`:

```bash
cp .env.example .env
```

Fill in your specific database URL and a JWT secret.

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/finance_db"
JWT_SECRET="your_secret_key"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173 
```

### 3. Database Setup

Run the Prisma migrations to create the tables in your database:

```bash
npm run db:migrate
```

(Optional) If you have a seed script set up, you can populate initial data:

```bash
npm run db:seed
```

### 4. Running the Server

Start the development server using nodemon for hot-reloading:

```bash
npm run dev
```

The server will start on `http://localhost:3000`.

## 📦 Deployment

### Deploying to Render

This application is configured to be easily deployed to [Render.com](https://render.com/).

1. Connect your GitHub repository to Render and create a new **Web Service**.
2. **Build Command**: `npm install && npm run build` (This runs `prisma generate`)
3. **Start Command**: `npm start`
4. Make sure to set all your environment variables in the Render dashboard, including `DATABASE_URL` and `FRONTEND_URL` (pointing to your deployed frontend, e.g., Vercel).

## 🔑 Demo Access

To quickly test the application functionality, you can use the following pre-configured admin credentials:

- **Role**: Admin
- **Email**: `ritik_test@gmail.com`
- **Password**: `zorvyn@123`

## 🔒 Security

- Passwords are securely hashed before storing.
- JWT is implemented for stateless, protected routes.
- CORS policy restricts access to specified origins in production.
