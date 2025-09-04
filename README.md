# MedAI Assistant

A local, offline AI-powered medical research companion built with Tauri and React.

## Features

- **Offline First**: Runs completely offline on your Mac with no internet required after installation
- **GPT OSS Integration**: Uses GPT OSS 20GB model for advanced medical reasoning
- **Document Ingestion**: Upload and analyze PDF, TXT, DOCX, and CSV files
- **Modular Datasets**: Optional curated medical research modules (£20 each)
- **Chat Interface**: Clean, modern chat interface with session management
- **Native macOS App**: Built with Tauri for optimal performance and integration

## Supported Formats

- **PDF**: Research papers, clinical studies
- **TXT**: Plain text documents
- **DOCX**: Microsoft Word documents
- **CSV**: Data tables and spreadsheets

## Research Modules

- **Pernicious Anemia Research** (£20) - 2.1 GB
- **Diabetes Studies** (£20) - 3.8 GB  
- **Cardiovascular Research** (£20) - 4.2 GB
- **Oncology Papers** (£20) - 5.6 GB

## System Requirements

- macOS 10.13 or later
- Intel or Apple Silicon Mac
- 8GB RAM minimum (16GB recommended)
- 25GB free storage space (for base app + GPT OSS model)

## Development

### Prerequisites

- Node.js 18+
- Rust 1.60+
- Tauri CLI

### Setup

```bash
# Install dependencies
npm install

# Install Tauri CLI
npm install -g @tauri-apps/cli

# Run in development mode
npm run tauri:dev

# Build for production
npm run tauri:build
```

### Project Structure

```
src/                    # React frontend
├── components/         # React components
├── types.ts           # TypeScript type definitions
└── main.tsx          # Application entry point

src-tauri/             # Rust backend
├── src/
│   ├── main.rs       # Main application
│   ├── ai_engine.rs  # GPT OSS integration
│   ├── dataset_manager.rs  # Document processing
│   ├── embeddings.rs # Text embeddings
│   └── file_parser.rs # File format parsers
└── Cargo.toml        # Rust dependencies
```

## Architecture

### Frontend (React + TypeScript)
- Modern React with TypeScript
- Tailwind CSS for styling
- React Router for navigation
- Tauri API integration

### Backend (Rust)
- Tauri framework for native app packaging
- GPT OSS model integration
- Local document storage with Sled database
- File parsing for multiple formats
- Embedding generation for semantic search

### AI Pipeline
1. **Document Ingestion**: Parse uploaded files
2. **Text Chunking**: Split documents into manageable pieces
3. **Embedding Generation**: Create vector embeddings for semantic search
4. **Context Retrieval**: Find relevant chunks for user queries
5. **Response Generation**: Use GPT OSS with retrieved context

## Privacy & Security

- All processing happens locally on your Mac
- No data is sent to external servers
- Chat history stored locally
- Documents processed and stored locally
- Complete offline functionality

## Business Model

- **Base App**: £20 one-time purchase
- **Research Modules**: £20 each (optional)
- **Personal Documents**: Free upload and analysis

## License

MIT License - see LICENSE file for details

## Quick Start

### Testing the Application
1. **Start Development Server**
   ```bash
   npm install
   npm run dev
   ```
   
2. **Access the Interface**
   - Open your browser to the provided URL
   - Create a new chat session
   - Try sample queries about medical topics

3. **Test Features**
   - Enable the "Sample Documents (Test)" module
   - Upload your own documents
   - Adjust AI settings
   - Export chat history

### Sample Queries
- "Tell me about pernicious anemia treatment"
- "What are the symptoms of vitamin B12 deficiency?"
- "Explain diabetes management approaches"

## Current Status

This is a **functional prototype** demonstrating the MedAI Assistant concept:

✅ **Working Features:**
- Modern chat interface with session management
- Document upload and processing (PDF, TXT, DOCX, CSV)
- Semantic search with enhanced embeddings
- Module management system
- Responsive design
- Local data storage

🚧 **Production Enhancements Needed:**
- Integration of actual GPT OSS 20GB model
- Production-grade embedding models
- Advanced document parsing libraries
- Code signing for macOS distribution
- Comprehensive error handling

## Testing

See [TESTING.md](TESTING.md) for detailed testing instructions.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for build and distribution instructions.

## Support

This is a prototype implementation. For questions about the codebase or architecture, refer to the documentation files.

---

**Medical Disclaimer**: MedAI Assistant is designed for research and educational purposes only. The information provided should not replace professional medical advice, diagnosis, or treatment. Always consult with qualified healthcare professionals for medical decisions.