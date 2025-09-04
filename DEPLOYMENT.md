# MedAI Assistant Deployment Guide

## Prerequisites

### Development Environment
- macOS 10.13+ (for building macOS apps)
- Node.js 18+
- Rust 1.60+
- Xcode Command Line Tools

### Installation
```bash
# Install Node.js dependencies
npm install

# Install Rust (if not already installed)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Tauri CLI
cargo install tauri-cli

# Install Xcode Command Line Tools
xcode-select --install
```

## Build Process

### 1. Development Build
```bash
# Start development server
npm run tauri:dev
```

### 2. Production Build
```bash
# Build frontend
npm run build

# Build Tauri application
npm run tauri:build
```

### 3. Automated Build (macOS)
```bash
# Use the build script
./build-scripts/build-macos.sh
```

## Distribution

### Creating DMG Installer
```bash
# After successful build, create DMG
./distribution/create-dmg.sh
```

This creates:
- `MedAI-Assistant-v1.0.0.dmg` - Installer package
- `MedAI-Assistant-v1.0.0.dmg.sha256` - Checksum file

### Code Signing (Production)

For App Store or notarized distribution:

```bash
# Sign the application
codesign --force --deep --sign "Developer ID Application: Your Name" \
  "src-tauri/target/release/bundle/macos/MedAI Assistant.app"

# Create signed DMG
hdiutil create -volname "MedAI Assistant" \
  -srcfolder "src-tauri/target/release/bundle/macos/MedAI Assistant.app" \
  -ov -format UDZO "MedAI-Assistant-Signed.dmg"

# Sign the DMG
codesign --sign "Developer ID Application: Your Name" "MedAI-Assistant-Signed.dmg"

# Notarize with Apple
xcrun notarytool submit "MedAI-Assistant-Signed.dmg" \
  --keychain-profile "notarytool-profile" --wait
```

## File Structure

```
MedAI Assistant.app/
├── Contents/
│   ├── Info.plist
│   ├── MacOS/
│   │   └── medai-assistant
│   ├── Resources/
│   │   ├── icon.icns
│   │   └── assets/
│   └── _CodeSignature/
```

## Configuration

### Bundle Settings
Edit `src-tauri/tauri.conf.json`:

```json
{
  "package": {
    "productName": "MedAI Assistant",
    "version": "1.0.0"
  },
  "tauri": {
    "bundle": {
      "identifier": "com.medai.assistant",
      "targets": ["dmg", "app"],
      "macOS": {
        "minimumSystemVersion": "10.13"
      }
    }
  }
}
```

### App Permissions
Required entitlements for full functionality:

```xml
<!-- src-tauri/entitlements.plist -->
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>com.apple.security.files.user-selected.read-write</key>
    <true/>
    <key>com.apple.security.files.downloads.read-write</key>
    <true/>
    <key>com.apple.security.network.client</key>
    <true/>
</dict>
</plist>
```

## Testing

### Pre-Release Testing
1. **Functionality Testing**
   - Chat interface
   - Document upload
   - Module management
   - Settings persistence

2. **Performance Testing**
   - Memory usage
   - CPU utilization
   - Storage requirements
   - Response times

3. **Compatibility Testing**
   - Intel Macs
   - Apple Silicon Macs
   - Different macOS versions

### Automated Testing
```bash
# Run frontend tests
npm test

# Run Rust tests
cd src-tauri && cargo test
```

## Release Process

### Version Management
1. Update version in `package.json`
2. Update version in `src-tauri/Cargo.toml`
3. Update version in `src-tauri/tauri.conf.json`
4. Create git tag: `git tag v1.0.0`

### Release Checklist
- [ ] All tests passing
- [ ] Version numbers updated
- [ ] Build successful on target platforms
- [ ] DMG installer created and tested
- [ ] Code signed (if applicable)
- [ ] Release notes prepared
- [ ] Documentation updated

### Distribution Channels
1. **Direct Download**
   - Host DMG on website
   - Provide SHA256 checksums
   - Include installation instructions

2. **App Store** (Future)
   - Requires Apple Developer Program
   - Additional review process
   - Sandboxing requirements

## Troubleshooting

### Common Build Issues

**Rust compilation errors:**
```bash
# Update Rust toolchain
rustup update

# Clean build cache
cargo clean
```

**Node.js dependency issues:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Tauri build failures:**
```bash
# Update Tauri CLI
cargo install tauri-cli --force

# Check Tauri configuration
npm run tauri info
```

### Performance Optimization

**Reduce bundle size:**
- Enable tree shaking in Vite
- Optimize images and assets
- Use dynamic imports for large modules

**Improve startup time:**
- Lazy load non-critical components
- Optimize Rust binary size
- Preload essential data

## Security Considerations

### Code Protection
- Obfuscate sensitive algorithms
- Use secure storage for API keys
- Implement integrity checks

### User Data Protection
- Encrypt local databases
- Secure file permissions
- Clear sensitive data on uninstall

## Monitoring and Analytics

### Error Reporting
- Implement crash reporting
- Log critical errors
- Monitor performance metrics

### Usage Analytics
- Track feature usage (with user consent)
- Monitor performance bottlenecks
- Collect feedback data

## Support and Maintenance

### Update Mechanism
- Implement auto-update functionality
- Provide manual update instructions
- Maintain backward compatibility

### Documentation
- Keep README updated
- Maintain API documentation
- Provide troubleshooting guides

---

For questions about deployment, contact the development team or refer to the Tauri documentation.