// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{CustomMenuItem, Manager, SystemTray, SystemTrayEvent, SystemTrayMenu, SystemTrayMenuItem};
use std::sync::Arc;
use tokio::sync::Mutex;

mod ai_engine;
mod dataset_manager;
mod embeddings;
mod file_parser;

use ai_engine::AIEngine;
use dataset_manager::DatasetManager;

#[derive(Clone, serde::Serialize)]
struct ChatMessage {
    id: String,
    content: String,
    role: String, // "user" or "assistant"
    timestamp: i64,
}

#[derive(Clone, serde::Serialize)]
struct ChatSession {
    id: String,
    title: String,
    messages: Vec<ChatMessage>,
    created_at: i64,
}

struct AppState {
    ai_engine: Arc<Mutex<AIEngine>>,
    dataset_manager: Arc<Mutex<DatasetManager>>,
    chat_sessions: Arc<Mutex<Vec<ChatSession>>>,
}

#[tauri::command]
async fn send_message(
    message: String,
    session_id: String,
    state: tauri::State<'_, AppState>,
) -> Result<String, String> {
    let ai_engine = state.ai_engine.lock().await;
    let mut dataset_manager = state.dataset_manager.lock().await;
    
    // Get relevant context from datasets
    let context = dataset_manager.get_relevant_context(&message).await
        .map_err(|e| format!("Failed to get context: {}", e))?;
    
    // Generate response using AI engine
    let response = ai_engine.generate_response(&message, &context).await
        .map_err(|e| format!("Failed to generate response: {}", e))?;
    
    Ok(response)
}

#[tauri::command]
async fn create_chat_session(
    title: String,
    state: tauri::State<'_, AppState>,
) -> Result<String, String> {
    let session_id = uuid::Uuid::new_v4().to_string();
    let session = ChatSession {
        id: session_id.clone(),
        title,
        messages: Vec::new(),
        created_at: chrono::Utc::now().timestamp(),
    };
    
    let mut sessions = state.chat_sessions.lock().await;
    sessions.push(session);
    
    Ok(session_id)
}

#[tauri::command]
async fn get_chat_sessions(
    state: tauri::State<'_, AppState>,
) -> Result<Vec<ChatSession>, String> {
    let sessions = state.chat_sessions.lock().await;
    Ok(sessions.clone())
}

#[tauri::command]
async fn upload_dataset(
    file_path: String,
    state: tauri::State<'_, AppState>,
) -> Result<String, String> {
    let mut dataset_manager = state.dataset_manager.lock().await;
    dataset_manager.ingest_file(&file_path).await
        .map_err(|e| format!("Failed to upload dataset: {}", e))?;
    
    Ok("Dataset uploaded successfully".to_string())
}

#[tauri::command]
async fn get_available_modules(
    state: tauri::State<'_, AppState>,
) -> Result<Vec<String>, String> {
    let dataset_manager = state.dataset_manager.lock().await;
    Ok(dataset_manager.get_available_modules().await)
}

#[tauri::command]
async fn toggle_module(
    module_name: String,
    enabled: bool,
    state: tauri::State<'_, AppState>,
) -> Result<(), String> {
    let mut dataset_manager = state.dataset_manager.lock().await;
    dataset_manager.toggle_module(&module_name, enabled).await
        .map_err(|e| format!("Failed to toggle module: {}", e))?;
    
    Ok(())
}

fn main() {
    let quit = CustomMenuItem::new("quit".to_string(), "Quit");
    let hide = CustomMenuItem::new("hide".to_string(), "Hide");
    let tray_menu = SystemTrayMenu::new()
        .add_item(hide)
        .add_native_item(SystemTrayMenuItem::Separator)
        .add_item(quit);

    let system_tray = SystemTray::new().with_menu(tray_menu);

    tauri::Builder::default()
        .system_tray(system_tray)
        .on_system_tray_event(|app, event| match event {
            SystemTrayEvent::LeftClick {
                position: _,
                size: _,
                ..
            } => {
                let window = app.get_window("main").unwrap();
                window.show().unwrap();
            }
            SystemTrayEvent::MenuItemClick { id, .. } => match id.as_str() {
                "quit" => {
                    std::process::exit(0);
                }
                "hide" => {
                    let window = app.get_window("main").unwrap();
                    window.hide().unwrap();
                }
                _ => {}
            },
            _ => {}
        })
        .setup(|app| {
            let app_handle = app.handle();
            
            // Initialize AI engine and dataset manager
            let mut ai_engine = AIEngine::new();
            let mut dataset_manager = DatasetManager::new();
            
            // Initialize AI engine in background
            let ai_engine_clone = Arc::new(Mutex::new(ai_engine));
            let dataset_manager_clone = Arc::new(Mutex::new(dataset_manager));
            
            // Load sample documents for testing
            let dataset_manager_init = dataset_manager_clone.clone();
            tokio::spawn(async move {
                if let Ok(mut dm) = dataset_manager_init.try_lock() {
                    if let Err(e) = dm.load_sample_documents().await {
                        eprintln!("Failed to load sample documents: {}", e);
                    }
                }
            });
            
            let chat_sessions = Arc::new(Mutex::new(Vec::new()));
            
            app.manage(AppState {
                ai_engine: ai_engine_clone,
                dataset_manager: dataset_manager_clone,
                chat_sessions,
            });
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            send_message,
            create_chat_session,
            get_chat_sessions,
            upload_dataset,
            get_available_modules,
            toggle_module
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}