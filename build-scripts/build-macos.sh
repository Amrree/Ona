#!/bin/bash

# MedAI Assistant macOS Build Script

set -e

echo "🏗️  Building MedAI Assistant for macOS..."

# Check if we're on macOS
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ This script must be run on macOS"
    exit 1
fi

# Check dependencies
echo "📋 Checking dependencies..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed"
    exit 1
fi

if ! command -v cargo &> /dev/null; then
    echo "❌ Rust is required but not installed"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm is required but not installed"
    exit 1
fi

echo "✅ Dependencies check passed"

# Install npm dependencies
echo "📦 Installing npm dependencies..."
npm install

# Install Tauri CLI if not present
if ! command -v cargo-tauri &> /dev/null; then
    echo "📦 Installing Tauri CLI..."
    cargo install tauri-cli
fi

# Build the frontend
echo "🔨 Building frontend..."
npm run build

# Build the Tauri app
echo "🔨 Building Tauri application..."
npm run tauri:build

echo "✅ Build completed successfully!"
echo "📱 Application bundle created in src-tauri/target/release/bundle/"

# Check if the app was built successfully
if [ -d "src-tauri/target/release/bundle/macos/MedAI Assistant.app" ]; then
    echo "✅ MedAI Assistant.app created successfully"
    echo "📍 Location: src-tauri/target/release/bundle/macos/MedAI Assistant.app"
    
    # Get app size
    APP_SIZE=$(du -sh "src-tauri/target/release/bundle/macos/MedAI Assistant.app" | cut -f1)
    echo "📏 App size: $APP_SIZE"
    
    echo ""
    echo "🚀 To install the app:"
    echo "   1. Copy 'MedAI Assistant.app' to your Applications folder"
    echo "   2. Right-click and select 'Open' to bypass Gatekeeper (first run only)"
    echo "   3. The app will be available in Launchpad and Spotlight"
    
else
    echo "❌ Build failed - app bundle not found"
    exit 1
fi