#!/bin/bash

# Recipe Collection Setup Script
echo "🍳 Recipe Collection Setup Script"
echo "================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
print_status "Checking prerequisites..."

# Check Node.js
if command_exists node; then
    NODE_VERSION=$(node --version)
    print_success "Node.js found: $NODE_VERSION"
else
    print_error "Node.js not found. Please install Node.js (v14 or higher)"
    exit 1
fi

# Check npm
if command_exists npm; then
    NPM_VERSION=$(npm --version)
    print_success "npm found: $NPM_VERSION"
else
    print_error "npm not found. Please install npm"
    exit 1
fi

# Check MongoDB
if command_exists mongod; then
    print_success "MongoDB found"
else
    print_warning "MongoDB not found in PATH. Please ensure MongoDB is installed and running"
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    print_status "Creating .env file..."
    cat > .env << EOL
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/recipes_db

# Server Configuration
PORT=5000

# Data File Path
JSON_FILE_PATH=./US_recipes.json
EOL
    print_success ".env file created"
else
    print_warning ".env file already exists"
fi

# Install backend dependencies
print_status "Installing backend dependencies..."
if npm install; then
    print_success "Backend dependencies installed"
else
    print_error "Failed to install backend dependencies"
    exit 1
fi

# Install frontend dependencies
print_status "Installing frontend dependencies..."
cd frontend
if npm install; then
    print_success "Frontend dependencies installed"
else
    print_error "Failed to install frontend dependencies"
    exit 1
fi
cd ..

# Check for US_recipes.json file
if [ ! -f "US_recipes.json" ]; then
    print_warning "US_recipes.json not found in project root"
    print_status "Please place your US_recipes.json file in the project root directory"
    
    # Ask if user wants to continue without setting up database
    read -p "Do you want to continue without setting up the database? (y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_status "Please add US_recipes.json and run the setup again"
        exit 1
    fi
else
    print_success "US_recipes.json found"
    
    # Ask if user wants to set up database
    read -p "Do you want to set up the database now? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_status "Setting up database..."
        
        # Check if MongoDB is running
        if ! pgrep -x "mongod" > /dev/null; then
            print_warning "MongoDB doesn't appear to be running"
            print_status "Please start MongoDB and run: npm run setup"
        else
            if npm run setup; then
                print_success "Database setup completed"
            else
                print_error "Database setup failed"
                print_status "You can run 'npm run setup' later to set up the database"
            fi
        fi
    else
        print_status "Database setup skipped. Run 'npm run setup' when ready."
    fi
fi

# Create run scripts
print_status "Creating convenience scripts..."

# Backend start script
cat > start-backend.sh << 'EOL'
#!/bin/bash
echo "Starting Recipe API Backend..."
npm start
EOL
chmod +x start-backend.sh

# Frontend start script
cat > start-frontend.sh << 'EOL'
#!/bin/bash
echo "Starting Recipe Frontend..."
cd frontend && npm start
EOL
chmod +x start-frontend.sh

# Development start script
cat > start-dev.sh << 'EOL'
#!/bin/bash
echo "Starting Recipe App in Development Mode..."
echo "Starting backend..."
npm run dev &
BACKEND_PID=$!

echo "Waiting for backend to start..."
sleep 3

echo "Starting frontend..."
cd frontend && npm start &
FRONTEND_PID=$!

echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup background processes
cleanup() {
    echo "Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Trap Ctrl+C
trap cleanup INT

# Wait for both processes
wait $BACKEND_PID
wait $FRONTEND_PID
EOL
chmod +x start-dev.sh

print_success "Convenience scripts created:"
print_status "  ./start-backend.sh  - Start backend only"
print_status "  ./start-frontend.sh - Start frontend only"
print_status "  ./start-dev.sh      - Start both in development mode"

# Final instructions
echo ""
echo "🎉 Setup completed successfully!"
echo ""
print_status "Next steps:"
echo "1. Ensure MongoDB is running"
echo "2. Place US_recipes.json in the project root (if not done already)"
echo "3. Run database setup: npm run setup"
echo "4. Start the application:"
echo "   - Development: ./start-dev.sh"
echo "   - Production: ./start-backend.sh (in one terminal) and ./start-frontend.sh (in another)"
echo ""
print_status "API will be available at: http://localhost:5000"
print_status "Frontend will be available at: http://localhost:3000"
echo ""
print_status "For API testing examples, see: api-test-examples.md"
print_status "For detailed documentation, see: README.md"
