# User Authentication System

A full stack signup and login application built with React, Express, MongoDB, JWT and bcrypt.

Live demo: https://user-authentication-system-1nj6.onrender.com

Users can create an account, log in with email and password, see their own details on a protected
dashboard and log out. Passwords are hashed with bcrypt and every protected request is checked
against a signed JSON Web Token.

## Features

- User registration with server side validation
- Passwords hashed with bcrypt, never stored in plain text
- Login with email and password
- JWT generated on successful login
- Protected dashboard routes guarded by JWT middleware
- Logout that clears the session on the client and the cookie on the server
- Dashboard shows the logged in user's name, email, role, join date and last login
- Bonus: tokens expire after 15 minutes and the dashboard shows a live countdown
- Bonus: role based authorization with an admin only route that lists all users

## Tech stack

| Layer    | Technology                   |
| -------- | ---------------------------- |
| Frontend | React 18, React Router, Vite |
| Backend  | Node.js, Express             |
| Database | MongoDB with Mongoose        |
| Auth     | JSON Web Token, bcryptjs     |

## Project structure

```
User-Authentication-System/
├── client/                     React frontend
│   ├── src/
│   │   ├── components/         AuthLayout, ProtectedRoute, Logo
│   │   ├── context/            AuthContext (login, register, logout, session restore)
│   │   ├── pages/              Login, Signup, Dashboard
│   │   ├── api.js              fetch wrapper that attaches the JWT
│   │   └── styles.css
│   └── vite.config.js
├── server/                     Express backend
│   ├── src/
│   │   ├── config/db.js        MongoDB connection
│   │   ├── models/User.js      Mongoose user schema
│   │   ├── middleware/auth.js  protect and authorize middleware
│   │   ├── routes/             authRoutes, userRoutes
│   │   └── index.js
│   └── .env.example
└── package.json
```

## Running it locally

You need Node.js 18 or newer and MongoDB running on your machine, or a MongoDB Atlas connection
string.

1. Install dependencies:

```bash
npm run install-all
```

2. Create the environment file and edit it:

```bash
cp server/.env.example server/.env
```

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/user-auth-system
JWT_SECRET=any-long-random-string
JWT_EXPIRES_IN=15m
CLIENT_URL=http://localhost:5173
```

3. Start the API and the React dev server in two terminals:

```bash
npm run server     # http://localhost:5000
npm run client     # http://localhost:5173
```

Vite proxies `/api` calls to the Express server, so open http://localhost:5173.

To run the production build as a single server:

```bash
npm run build
npm start          # serves the API and the built React app on http://localhost:5000
```

## API endpoints

| Method | Endpoint             | Access         | Description                                   |
| ------ | -------------------- | -------------- | --------------------------------------------- |
| POST   | `/api/auth/register` | Public         | Create an account, returns a JWT              |
| POST   | `/api/auth/login`    | Public         | Log in with email and password, returns a JWT |
| POST   | `/api/auth/logout`   | Public         | Clear the auth cookie                         |
| GET    | `/api/users/me`      | Logged in user | Current user's profile                        |
| GET    | `/api/users`         | Admin only     | List of users (role based authorization)      |
| GET    | `/api/health`        | Public         | Health check                                  |

Protected routes accept the token as `Authorization: Bearer <token>` or from the `token` cookie.

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Rupesh Raj","email":"rupesh@example.com","password":"secret123"}'
```

## How the authentication works

1. On registration or login the password is hashed with bcrypt and the user document is saved.
2. The server signs a JWT that contains the user id and role, with a 15 minute expiry.
3. The client stores the token and sends it in the `Authorization` header on protected requests.
4. The `protect` middleware verifies the token, loads the user and attaches it to the request.
5. Expired or tampered tokens are rejected with a 401 response and the user is sent back to login.
6. The `authorize` middleware checks the role before an admin route runs.

## Author

Rupesh Raj
