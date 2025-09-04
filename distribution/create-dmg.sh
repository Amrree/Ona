#!/bin/bash

# Create DMG installer for MedAI Assistant

set -e

APP_NAME="MedAI Assistant"
APP_PATH="src-tauri/target/release/bundle/macos/${APP_NAME}.app"
DMG_NAME="MedAI-Assistant-v1.0.0"
VOLUME_NAME="MedAI Assistant Installer"

echo "📦 Creating DMG installer for ${APP_NAME}..."

# Check if app exists
if [ ! -d "$APP_PATH" ]; then
    echo "❌ App not found at $APP_PATH"
    echo "Please build the app first using: npm run tauri:build"
    exit 1
fi

# Create temporary directory
TEMP_DIR=$(mktemp -d)
echo "📁 Using temporary directory: $TEMP_DIR"

# Copy app to temp directory
cp -R "$APP_PATH" "$TEMP_DIR/"

# Create Applications symlink
ln -s /Applications "$TEMP_DIR/Applications"

# Create DMG
echo "🔨 Creating DMG..."
hdiutil create -volname "$VOLUME_NAME" \
    -srcfolder "$TEMP_DIR" \
    -ov -format UDZO \
    "distribution/${DMG_NAME}.dmg"

# Cleanup
rm -rf "$TEMP_DIR"

echo "✅ DMG created successfully: distribution/${DMG_NAME}.dmg"

# Get DMG size
DMG_SIZE=$(du -sh "distribution/${DMG_NAME}.dmg" | cut -f1)
echo "📏 DMG size: $DMG_SIZE"

# Create checksum
echo "🔐 Creating checksum..."
shasum -a 256 "distribution/${DMG_NAME}.dmg" > "distribution/${DMG_NAME}.dmg.sha256"

echo "✅ Installation package ready for distribution!"
echo "📍 Files created:"
echo "   - distribution/${DMG_NAME}.dmg"
echo "   - distribution/${DMG_NAME}.dmg.sha256"