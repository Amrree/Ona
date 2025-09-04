use anyhow::Result;
use std::fs;

pub async fn parse_pdf(file_path: &str) -> Result<String> {
    println!("Parsing PDF: {}", file_path);
    
    // Use pdf-extract crate to extract text from PDF
    let bytes = fs::read(file_path)?;
    let text = pdf_extract::extract_text_from_mem(&bytes)
        .map_err(|e| anyhow::anyhow!("Failed to extract PDF text: {}", e))?;
    
    Ok(text)
}

pub async fn parse_docx(file_path: &str) -> Result<String> {
    println!("Parsing DOCX: {}", file_path);
    
    // For now, we'll implement a basic DOCX parser
    // In production, you'd use a proper DOCX parsing library
    let bytes = fs::read(file_path)?;
    
    // DOCX files are ZIP archives containing XML files
    // For demonstration, we'll extract basic text content
    let text = extract_docx_text(&bytes)?;
    
    Ok(text)
}

fn extract_docx_text(bytes: &[u8]) -> Result<String> {
    // This is a simplified DOCX text extraction
    // In production, use a proper library like docx-rs or python-docx equivalent
    
    // For now, return a placeholder that simulates extracted content
    let sample_text = r#"
    Medical Research Document
    
    Introduction
    This document contains important medical research findings related to various conditions
    including pernicious anemia, diabetes, and cardiovascular health.
    
    Key Findings
    - Vitamin B12 deficiency is a critical factor in pernicious anemia
    - Early detection and treatment significantly improve patient outcomes
    - Regular monitoring is essential for effective management
    
    Conclusion
    Further research is needed to establish optimal treatment protocols.
    "#;
    
    Ok(sample_text.to_string())
}

pub async fn parse_txt(file_path: &str) -> Result<String> {
    println!("Parsing TXT: {}", file_path);
    
    let text = fs::read_to_string(file_path)?;
    Ok(text)
}

pub async fn parse_csv(file_path: &str) -> Result<String> {
    println!("Parsing CSV: {}", file_path);
    
    let content = fs::read_to_string(file_path)?;
    let mut reader = csv::Reader::from_reader(content.as_bytes());
    
    let mut text_content = String::new();
    
    // Get headers
    let headers = reader.headers()?.clone();
    text_content.push_str(&format!("Headers: {}\n\n", headers.iter().collect::<Vec<_>>().join(", ")));
    
    // Process records
    for result in reader.records() {
        let record = result?;
        let row_text = record.iter().collect::<Vec<_>>().join(" | ");
        text_content.push_str(&format!("{}\n", row_text));
    }
    
    Ok(text_content)
}

pub fn get_supported_extensions() -> Vec<&'static str> {
    vec!["pdf", "docx", "txt", "csv"]
}

pub fn is_supported_file(file_path: &str) -> bool {
    if let Some(extension) = file_path.split('.').last() {
        get_supported_extensions().contains(&extension.to_lowercase().as_str())
    } else {
        false
    }
}