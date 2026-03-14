#!/bin/bash

echo "🚀 Setting up Student Management System Frontend..."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create directories
echo "📁 Creating directory structure..."
mkdir -p src/{components/{common,layout,student,qr},pages/{auth,dashboard,students,qr,courses,marks,reports},services,store,types,utils,hooks}

# Create .env file
echo "⚙️  Creating environment file..."
cat > .env << EOF
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_NAME=Student Management System
VITE_UNIVERSITY_NAME=Periyar University
EOF

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Copy all code from artifacts to their respective files"
echo "2. npm run dev"
echo "3. Open http://localhost:5173"
