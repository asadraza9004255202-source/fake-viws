# InstaView Demo

A demo-only package selection and admin submission dashboard. It does **not** deliver Instagram views, verify Instagram accounts, or connect to Instagram.

## Requirements
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup (Windows PowerShell)
1. Extract this ZIP.
2. Open the project folder in VS Code / PowerShell.
3. Copy `server/.env.example` to `server/.env`.
4. Edit `server/.env`: set a strong `ADMIN_PASSWORD` (at least 16 characters), a long random `JWT_SECRET`, and your MongoDB URI if using Atlas.
5. Install dependencies from the project root:
   ```powershell
   npm install
   npm run install:all
   ```
6. Start the backend and frontend:
   ```powershell
   npm run dev
   ```
7. Open `http://localhost:5173`. Admin panel: `http://localhost:5173/admin`.

## Admin
Default username is `admin` unless `ADMIN_USERNAME` is changed in `server/.env`. Use the password you set in `ADMIN_PASSWORD`. Do not publish the example credentials.

## Deploy notes
Deploy the `server` and `client` separately. Set the server environment variables in your hosting provider. In the client build environment, set `VITE_API_URL` to the deployed API URL. Set `CLIENT_ORIGIN` on the server to the deployed frontend origin. Use HTTPS and a managed MongoDB database in production.
