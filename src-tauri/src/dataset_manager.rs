use anyhow::Result;
use sled::Db;
use std::collections::HashMap;
use std::path::PathBuf;
use crate::embeddings::EmbeddingEngine;
use crate::file_parser::{parse_pdf, parse_docx, parse_txt, parse_csv};

pub struct DatasetManager {
    db: Db,
    embedding_engine: EmbeddingEngine,
    modules: HashMap<String, bool>, // module_name -> enabled
    data_path: PathBuf,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct DocumentChunk {
    pub id: String,
    pub content: String,
    pub source: String,
    pub module: Option<String>,
    pub embedding: Vec<f32>,
}

impl DatasetManager {
    pub fn new() -> Self {
        let data_path = dirs::data_dir()
            .unwrap_or_else(|| PathBuf::from("."))
            .join("MedAI Assistant")
            .join("data");
        
        std::fs::create_dir_all(&data_path).unwrap();
        
        let db_path = data_path.join("documents.db");
        let db = sled::open(db_path).unwrap();
        
        Self {
            db,
            embedding_engine: EmbeddingEngine::new(),
            modules: HashMap::new(),
            data_path,
        }
    }
    
    pub async fn ingest_file(&mut self, file_path: &str) -> Result<()> {
        println!("Ingesting file: {}", file_path);
        
        let content = match file_path.split('.').last().unwrap_or("").to_lowercase().as_str() {
            "pdf" => parse_pdf(file_path).await?,
            "docx" => parse_docx(file_path).await?,
            "txt" => parse_txt(file_path).await?,
            "csv" => parse_csv(file_path).await?,
            _ => return Err(anyhow::anyhow!("Unsupported file format")),
        };
        
        // Split content into chunks
        let chunks = self.split_into_chunks(&content, 512);
        
        // Generate embeddings and store
        for (i, chunk) in chunks.iter().enumerate() {
            let embedding = self.embedding_engine.generate_embedding(chunk).await?;
            
            let doc_chunk = DocumentChunk {
                id: format!("{}_{}", file_path, i),
                content: chunk.clone(),
                source: file_path.to_string(),
                module: None, // User-uploaded files don't belong to modules
                embedding,
            };
            
            let serialized = serde_json::to_vec(&doc_chunk)?;
            self.db.insert(doc_chunk.id.as_bytes(), serialized)?;
        }
        
        self.db.flush()?;
        println!("File ingested successfully: {} chunks created", chunks.len());
        Ok(())
    }
    
    pub async fn install_module(&mut self, module_name: &str, module_data: Vec<u8>) -> Result<()> {
        // Install a curated dataset module
        println!("Installing module: {}", module_name);
        
        // In a real implementation, this would:
        // 1. Extract the module package
        // 2. Parse the included documents
        // 3. Generate embeddings
        // 4. Store in database with module tag
        
        self.modules.insert(module_name.to_string(), true);
        Ok(())
    }
    
    pub async fn toggle_module(&mut self, module_name: &str, enabled: bool) -> Result<()> {
        self.modules.insert(module_name.to_string(), enabled);
        println!("Module {} {}", module_name, if enabled { "enabled" } else { "disabled" });
        Ok(())
    }
    
    pub async fn get_available_modules(&self) -> Vec<String> {
        // Return list of available modules with their status
        let mut modules = vec![
            "Pernicious Anemia Research".to_string(),
            "Diabetes Studies".to_string(),
            "Cardiovascular Research".to_string(),
            "Oncology Papers".to_string(),
        ];
        
        // Add sample documents for testing
        modules.push("Sample Documents (Test)".to_string());
        
        modules
    }
    
    pub async fn load_sample_documents(&mut self) -> Result<()> {
        println!("Loading sample documents for testing...");
        
        // Create sample content directly for testing
        let sample_research = r#"
Pernicious Anemia: A Comprehensive Review

Abstract
Pernicious anemia is an autoimmune condition that affects the body's ability to absorb vitamin B12. This review examines the current understanding of the pathophysiology, diagnosis, and treatment of pernicious anemia.

Pathophysiology
The condition results from autoimmune destruction of gastric parietal cells, leading to:
- Reduced production of intrinsic factor
- Impaired vitamin B12 absorption
- Development of megaloblastic anemia
- Potential neurological complications

Treatment
Standard treatment involves:
- Intramuscular vitamin B12 injections
- High-dose oral vitamin B12 supplements
- Regular monitoring of B12 levels
- Lifelong treatment is typically required
"#;

        let diabetes_data = r#"
Diabetes Management Study Results

Patient cohort analysis shows:
- Metformin remains first-line treatment for Type 2 diabetes
- Combination therapy improves glycemic control
- Diet and exercise interventions show significant benefits
- Regular HbA1c monitoring is essential for treatment optimization
- Patient education improves treatment adherence

Key findings:
- 70% of patients showed improved glucose control with combination therapy
- Early intervention prevents long-term complications
- Lifestyle modifications complement pharmacological treatment
"#;
        
        self.ingest_text_content(sample_research, "sample_research.txt", Some("Sample Documents (Test)".to_string())).await?;
        self.ingest_text_content(diabetes_data, "diabetes_study.txt", Some("Sample Documents (Test)".to_string())).await?;
        
        // Enable the sample module by default
        self.modules.insert("Sample Documents (Test)".to_string(), true);
        
        println!("Sample documents loaded successfully");
        Ok(())
    }
    
    async fn ingest_text_content(&mut self, content: &str, source: &str, module: Option<String>) -> Result<()> {
        // Split content into chunks
        let chunks = self.split_into_chunks(content, 512);
        
        // Generate embeddings and store
        for (i, chunk) in chunks.iter().enumerate() {
            let embedding = self.embedding_engine.generate_embedding(chunk).await?;
            
            let doc_chunk = DocumentChunk {
                id: format!("{}_{}", source, i),
                content: chunk.clone(),
                source: source.to_string(),
                module: module.clone(),
                embedding,
            };
            
            let serialized = serde_json::to_vec(&doc_chunk)?;
            self.db.insert(doc_chunk.id.as_bytes(), serialized)?;
        }
        
        self.db.flush()?;
        println!("Content ingested: {} chunks from {}", chunks.len(), source);
        Ok(())
    }
    
    pub async fn get_relevant_context(&mut self, query: &str) -> Result<String> {
        // Generate embedding for the query
        let query_embedding = self.embedding_engine.generate_embedding(query).await?;
        
        // Find most similar document chunks
        let mut similarities = Vec::new();
        
        for result in self.db.iter() {
            let (_, value) = result?;
            let doc_chunk: DocumentChunk = serde_json::from_slice(&value)?;
            
            // Skip disabled modules
            if let Some(module) = &doc_chunk.module {
                if let Some(&enabled) = self.modules.get(module) {
                    if !enabled {
                        continue;
                    }
                }
            }
            
            let similarity = self.cosine_similarity(&query_embedding, &doc_chunk.embedding);
            similarities.push((similarity, doc_chunk));
        }
        
        // Sort by similarity and take top 5
        similarities.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap());
        similarities.truncate(5);
        
        // Combine top chunks into context
        let context = similarities
            .iter()
            .map(|(_, chunk)| chunk.content.clone())
            .collect::<Vec<_>>()
            .join("\n\n");
        
        Ok(context)
    }
    
    fn split_into_chunks(&self, text: &str, chunk_size: usize) -> Vec<String> {
        let words: Vec<&str> = text.split_whitespace().collect();
        let mut chunks = Vec::new();
        
        for chunk_words in words.chunks(chunk_size) {
            chunks.push(chunk_words.join(" "));
        }
        
        chunks
    }
    
    fn cosine_similarity(&self, a: &[f32], b: &[f32]) -> f32 {
        let dot_product: f32 = a.iter().zip(b.iter()).map(|(x, y)| x * y).sum();
        let norm_a: f32 = a.iter().map(|x| x * x).sum::<f32>().sqrt();
        let norm_b: f32 = b.iter().map(|x| x * x).sum::<f32>().sqrt();
        
        if norm_a == 0.0 || norm_b == 0.0 {
            0.0
        } else {
            dot_product / (norm_a * norm_b)
        }
    }
}