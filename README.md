# Recipe Collection API and Frontend

A full-stack application for managing and displaying recipe data with advanced search and filtering capabilities.

## Features

- **Backend API**: RESTful API built with Node.js and Express
- **Database**: MongoDB for flexible data storage
- **Frontend**: React application with responsive design
- **Search & Filter**: Advanced filtering by cuisine, rating, time, calories, and title
- **Pagination**: Configurable results per page (15-50)
- **Recipe Details**: Expandable drawer with full recipe information
- **Star Ratings**: Visual rating display using react-rating-stars-component
- **Responsive Design**: Mobile-friendly interface using Tailwind CSS

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with MongoDB Node.js Driver
- CORS for cross-origin requests
- dotenv for environment configuration

### Frontend
- React 18
- Axios for API calls
- react-rating-stars-component for star ratings
- Tailwind CSS for styling

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd recipe-collection
```

### 2. Backend Setup

```bash
# Install backend dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env file with your configuration
# Default values:
# MONGODB_URI=mongodb://localhost:27017/recipes_db
# PORT=5000
# JSON_FILE_PATH=./US_recipes.json
```

### 3. Database Setup

Ensure MongoDB is running on your system, then:

```bash
# Place your US_recipes.json file in the project root
# Run the database setup script
npm run setup
```

This script will:
- Connect to MongoDB
- Parse the JSON file and clean the data
- Handle NaN values by converting them to null
- Insert recipes into the database
- Create performance indexes

### 4. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install frontend dependencies
npm install

# Start the development server
npm start
```

The frontend will be available at `http://localhost:3000`

### 5. Start the Backend

```bash
# In the project root directory
npm start

# For development with auto-restart
npm run dev
```

The API will be available at `http://localhost:5000`
