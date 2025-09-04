# MedAI Assistant Testing Guide

## Quick Start Testing

### 1. Development Server
```bash
npm run dev
```
Access at: http://localhost:1420

### 2. Test Features

#### Chat Interface
- Create new chat session
- Send test messages about medical topics
- Try queries like:
  - "Tell me about pernicious anemia"
  - "What is vitamin B12 deficiency?"
  - "Explain diabetes management"

#### Dataset Manager
- Upload test documents (PDF, TXT, DOCX, CSV)
- Enable/disable the "Sample Documents (Test)" module
- Verify module status indicators

#### Settings
- Adjust AI temperature (0.1 - 1.0)
- Change max tokens (256 - 4096)
- Modify system prompt

### 3. Expected Behavior

#### Sample Module Enabled
When "Sample Documents (Test)" is enabled, queries about pernicious anemia or diabetes should return more detailed, context-aware responses.

#### Sample Module Disabled
With the module disabled, responses should be more general without specific research context.

## Architecture Testing

### Frontend (React)
- ✅ Modern React with TypeScript
- ✅ Tailwind CSS styling
- ✅ Responsive design
- ✅ Component-based architecture

### Backend (Rust/Tauri)
- ✅ Native macOS integration
- ✅ Local file system access
- ✅ Document parsing (PDF, TXT, DOCX, CSV)
- ✅ Embedding generation
- ✅ Vector similarity search

### AI Pipeline
- ✅ Document ingestion and chunking
- ✅ Embedding generation for semantic search
- ✅ Context retrieval for queries
- ✅ Enhanced response generation

## Test Scenarios

### Basic Functionality
1. **Chat Creation**: Create new chat sessions
2. **Message Sending**: Send and receive messages
3. **Session Management**: Switch between chat sessions
4. **Settings Persistence**: Verify settings are saved

### Document Processing
1. **File Upload**: Upload various document formats
2. **Text Extraction**: Verify content is properly extracted
3. **Embedding Generation**: Check semantic search works
4. **Context Retrieval**: Relevant chunks are found for queries

### Module Management
1. **Module Toggle**: Enable/disable research modules
2. **Status Indicators**: Visual feedback for module state
3. **Installation Simulation**: Progress indicators work
4. **Context Integration**: Enabled modules affect responses

## Performance Expectations

### Response Times
- Chat messages: < 2 seconds
- Document upload: < 10 seconds for typical files
- Module toggle: < 1 second
- Settings save: Immediate

### Memory Usage
- Base application: ~100-200 MB
- With loaded documents: +50-100 MB per large document
- AI processing: Additional 200-500 MB during inference

### Storage
- Base app: ~50 MB
- Sample documents: ~3 KB
- Chat history: ~1 KB per session
- User documents: Variable based on uploads

## Known Limitations

### Current Implementation
- **AI Model**: Uses enhanced rule-based responses (GPT OSS integration is prepared but not fully implemented)
- **Embeddings**: Uses sophisticated hash-based approach (production would use proper transformer models)
- **File Parsing**: Basic implementations (production would use specialized libraries)

### Production Readiness
For production deployment, enhance:
1. **AI Engine**: Integrate actual GPT OSS 20GB model
2. **Embeddings**: Use sentence-transformers or similar
3. **File Parsing**: Implement robust document parsers
4. **Error Handling**: Add comprehensive error recovery
5. **Security**: Implement proper data encryption

## Browser Compatibility

The development server works in modern browsers:
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Mobile Testing

While designed for desktop, the interface is responsive:
- ✅ Tablet landscape: Full functionality
- ⚠️ Tablet portrait: Sidebar collapses
- ⚠️ Mobile: Limited functionality (desktop recommended)

## Feedback Areas

Please test and provide feedback on:

1. **User Experience**
   - Interface intuitiveness
   - Navigation flow
   - Visual design
   - Responsiveness

2. **Functionality**
   - Chat interface usability
   - Document upload process
   - Module management clarity
   - Settings effectiveness

3. **Performance**
   - Response times
   - Memory usage
   - Stability
   - Error handling

4. **Content Quality**
   - AI response relevance
   - Context integration
   - Medical accuracy
   - Disclaimer clarity

## Reporting Issues

When reporting issues, please include:
- Browser/OS version
- Steps to reproduce
- Expected vs actual behavior
- Console errors (if any)
- Screenshots (if relevant)

---

Thank you for testing MedAI Assistant! Your feedback is valuable for improving the application.