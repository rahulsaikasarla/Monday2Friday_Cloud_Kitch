# Cloud Kitchen Application - Local Setup Guide

## Prerequisites

1. **Node.js** (v18 or higher) - Download from https://nodejs.org/
2. **PostgreSQL** (v14 or higher) - Download from https://www.postgresql.org/download/
3. **Git** (optional) - For cloning the repository

## Project Structure

Your project folder should contain:
```
cloud-kitchen/
├── client/               # Frontend React application
│   ├── src/
│   └── index.html
├── server/               # Backend Express server
│   ├── index.ts
│   ├── routes.ts
│   ├── storage.ts
│   └── db.ts
├── shared/               # Shared schemas between frontend and backend
│   └── schema.ts
├── attached_assets/      # Generated food images (copy this folder)
├── package.json
├── drizzle.config.ts
├── database-seed.sql     # Database seed file with all menu data
└── .env                  # Environment variables (create this)
```

## Step-by-Step Setup

### 1. Download the Project Files

Download all project files from Replit to your local machine. Make sure to include the `attached_assets` folder with all the generated food images.

### 2. Install Dependencies

Open terminal in the project folder and run:
```bash
npm install
```

### 3. Setup PostgreSQL Database

Create a new PostgreSQL database:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE cloud_kitchen;

# Connect to the new database
\c cloud_kitchen
```

### 4. Create Environment Variables

Create a `.env` file in the project root with:
```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/cloud_kitchen
PGDATABASE=cloud_kitchen
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=your_password
```
Replace `your_password` with your PostgreSQL password.

### 5. Setup Database Schema

First, push the database schema:
```bash
npm run db:push
```

### 6. Seed the Database

Load the menu data into your database:
```bash
# Connect to your database and run the seed file
psql -U postgres -d cloud_kitchen -f database-seed.sql
```

### 7. Run the Application

Start the development server:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5000
- Backend API: http://localhost:5000/api

## Available Features

### Customer Portal (http://localhost:5000)
- Browse menu by meal type (Breakfast, Lunch, Dinner)
- Add items to cart
- Place orders with delivery details
- View food images and descriptions

### Kitchen Dashboard (http://localhost:5000/kitchen)
- View incoming orders
- Update order status (Pending → Preparing → Ready → Delivered)
- View order statistics
- Filter orders by status

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check your DATABASE_URL in .env file
- Ensure the database `cloud_kitchen` exists

### Images Not Loading
- Copy the entire `attached_assets` folder from Replit
- Place it in the project root directory
- The folder structure should be: `attached_assets/generated_images/*.png`

### Port Already in Use
If port 5000 is already in use, you can change it in `server/index.ts`:
```typescript
const PORT = process.env.PORT || 5000;
```

### Missing Dependencies
If you encounter module not found errors:
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## NPM Scripts

- `npm run dev` - Start development server (frontend + backend)
- `npm run build` - Build production version
- `npm run db:push` - Push schema changes to database
- `npm run db:studio` - Open Drizzle Studio to view database

## API Endpoints

- `GET /api/categories` - Get all categories with menu items
- `GET /api/categories/:mealType` - Get categories by meal type
- `GET /api/menu-items` - Get all menu items
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get all orders
- `PATCH /api/orders/:id/status` - Update order status
- `GET /api/stats` - Get order statistics

## Support

If you encounter any issues:
1. Check the browser console for frontend errors
2. Check the terminal for backend errors
3. Verify all environment variables are set correctly
4. Ensure PostgreSQL is running and accessible