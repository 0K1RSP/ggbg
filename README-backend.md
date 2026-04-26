# Phone Idle Simulator - Backend

## Environment Variables

Create a `.env` file in the `server` directory with the following variables:

```
MONGO_URI=mongodb+srv://your-mongodb-connection-string
JWT_SECRET=your-secret-key-change-this-in-production
CLIENT_URL=http://localhost:8080
PORT=3000
```

## Installation

```bash
cd server
npm install
```

## Running Locally

```bash
npm start
```

The server will start on port 3000 by default.

## Deployment on Render

1. Push your code to GitHub
2. Create a new Web Service on Render
3. Connect your GitHub repository
4. Set the root directory to `server`
5. Add the environment variables:
   - `MONGO_URI`: Your MongoDB connection string
   - `JWT_SECRET`: A secure random string
   - `CLIENT_URL`: Your Netlify frontend URL
   - `PORT`: 3000
6. Click "Deploy"

## Default Admin Account

A default admin account is automatically created on first startup:
- Username: `ansaru`
- Password: `ansarudev`

## API Endpoints

### Auth
- POST `/auth/signup` - Create a new account
- POST `/auth/login` - Login
- GET `/auth/me` - Get current user
- POST `/auth/logout` - Logout

### Game
- GET `/game/data` - Get game data
- POST `/game/update` - Save game data
- POST `/game/buy/phone` - Buy a phone
- POST `/game/equip/phone` - Equip a phone
- POST `/game/buy/upgrade` - Buy an upgrade
- POST `/game/buy/pet-crate` - Buy a pet crate
- POST `/game/prestige` - Perform prestige
- POST `/game/ascend` - Perform ascension
- POST `/game/claim-quest` - Claim a quest reward
- GET `/game/leaderboard` - Get leaderboard

### Admin (requires admin role)
- GET `/admin/users` - List all users
- GET `/admin/user/:id` - Get user details
- PUT `/admin/user/:id` - Update user
- POST `/admin/user/:id/give-pet` - Give a pet to user
- POST `/admin/user/:id/give-phone` - Give a phone to user
- DELETE `/admin/user/:id` - Delete user
- GET `/admin/events` - List events
- POST `/admin/events` - Create event
- POST `/admin/events/:id/toggle` - Toggle event active state
