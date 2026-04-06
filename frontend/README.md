# Finance Dashboard Frontend

This is the frontend user interface for the Finance Application. It is built using **React 19**, bootstrapped with **Vite**, and uses modern libraries for rendering interactive and beautiful financial charts.

## 🚀 Technologies Used

- **React 19** - UI Library
- **Vite** - Next Generation Frontend Tooling
- **React Router DOM** - For declarative routing and navigation
- **Recharts** - A composable charting library built on React components
- **Lucide React** - Beautiful and consistent icon set
- **Axios** - Promise-based HTTP client for the browser and node.js

## 📁 Project Structure

```
frontend/
├── public/             # Static assets
├── src/
│   ├── api/            # Axios API client setup and interceptors
│   ├── assets/         # Images, icons, etc.
│   ├── components/     # Reusable UI components
│   ├── context/        # React context for global state (e.g., Auth)
│   ├── pages/          # Full page views (Dashboard, Login, etc.)
│   ├── App.jsx         # Main application routes
│   └── main.jsx        # Entry point of the React app
├── .env.production     # Production environment variables
├── vite.config.js      # Vite configuration (includes dev proxy)
└── package.json        # Dependencies and scripts
```

## 🛠️ Getting Started Locally

### Prerequisites

- Node.js (v18+)
- Backend API running locally (typically on port 3000)

### 1. Installation

Clone the repository and install the dependencies:

```bash
cd frontend
npm install
```

### 2. Environment Variables

During local development, API requests are automatically proxied to `http://localhost:3000` via `vite.config.js`. You don't need a `.env` file just for local development unless you have other keys.

### 3. Running the App

Start the development server:

```bash
npm run dev
```

The app will typically start running on `http://localhost:5173`.

## 📦 Deployment

### Deploying to Vercel

This frontend is designed to be hosted on Vercel. Because the proxy in `vite.config.js` does not work in Vercel's production environment, the app uses an environment variable for the production API URL.

1. Create a new project on Vercel and import this repository.
2. Under **Environment Variables** in Vercel, set:
   - `VITE_API_URL` = `https://your-backend-url.onrender.com/api/v1`
3. Hit Deploy! Vercel will automatically run `npm run build` and serve the static files from the `dist` folder.

> **Note:** The `src/api/client.js` is automatically configured to use `VITE_API_URL` if it exists, and fallback to `/api/v1` for local development.

## 🔑 Demo Access

To quickly log in and test the dashboard interfaces, you can use the following test admin account:

- **Role**: Admin
- **Email**: `ritik_test@gmail.com`
- **Password**: `zorvyn@123`

## 🛡️ Authentication Flow

The app uses JWT-based authentication. 
- On successful login, the token is stored in `localStorage`.
- The Axios interceptor automatically attaches the `Bearer` token to all outgoing requests.
- If the backend returns a 401 Unauthorized, the frontend clears local storage and redirects the user to the login page.
