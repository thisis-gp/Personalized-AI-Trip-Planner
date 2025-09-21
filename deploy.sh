#!/bin/bash

echo "🚀 Deploying TripGenie AI to Vercel..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Installing..."
    if ! npm install -g vercel; then
        echo "❌ Failed to install Vercel CLI. Please install manually or run with elevated privileges."
        exit 1
    fi
    echo "✅ Vercel CLI installed successfully."
fi

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found. Are you in the correct directory?"
    exit 1
fi

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found. Please install Node.js and npm."
    exit 1
fi

# Build the project
echo "📦 Building project..."
if ! npm run build; then
    echo "❌ Build failed. Please fix build errors before deploying."
    exit 1
fi

echo "✅ Build completed successfully."

# Deploy to Vercel
echo "🌐 Deploying to Vercel..."
if ! vercel --prod; then
    echo "❌ Deployment failed. Please check Vercel configuration and try again."
    exit 1
fi

echo "✅ Deployment complete!"
echo "🔗 Your app is now live on Vercel!"