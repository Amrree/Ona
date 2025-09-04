import React, { useState, useEffect } from 'react'
import { Upload, Database, ToggleLeft, ToggleRight, Download, CheckCircle, Circle } from 'lucide-react'
import { DatasetModule } from '../types'
import { invoke } from '@tauri-apps/api/tauri'
import { open } from '@tauri-apps/api/dialog'

const DatasetManager: React.FC = () => {
  const [modules, setModules] = useState<DatasetModule[]>([])
  const [uploading, setUploading] = useState(false)
  const [installingModule, setInstallingModule] = useState<string | null>(null)

  useEffect(() => {
    loadModules()
  }, [])

  const loadModules = async () => {
    try {
      const availableModules = await invoke<string[]>('get_available_modules')
      const moduleData: DatasetModule[] = availableModules.map(name => ({
        name,
        description: getModuleDescription(name),
        enabled: name === 'Sample Documents (Test)', // Enable test module by default
        size: getModuleSize(name),
        price: name === 'Sample Documents (Test)' ? undefined : 20 // Test module is free
      }))
      setModules(moduleData)
    } catch (error) {
      console.error('Failed to load modules:', error)
    }
  }

  const getModuleDescription = (name: string): string => {
    const descriptions: Record<string, string> = {
      'Pernicious Anemia Research': 'Comprehensive collection of research papers and clinical studies on pernicious anemia, B12 deficiency, and related conditions.',
      'Diabetes Studies': 'Latest research on diabetes management, treatment protocols, and clinical outcomes from major medical journals.',
      'Cardiovascular Research': 'Cutting-edge cardiovascular research including heart disease, stroke prevention, and cardiac interventions.',
      'Oncology Papers': 'Comprehensive oncology research database covering cancer treatment, immunotherapy, and clinical trials.',
      'Sample Documents (Test)': 'Test dataset with sample medical research documents for demonstration purposes. Includes pernicious anemia and diabetes content.'
    }
    return descriptions[name] || 'Medical research dataset'
  }

  const getModuleSize = (name: string): string => {
    const sizes: Record<string, string> = {
      'Pernicious Anemia Research': '2.1 GB',
      'Diabetes Studies': '3.8 GB',
      'Cardiovascular Research': '4.2 GB',
      'Oncology Papers': '5.6 GB',
      'Sample Documents (Test)': '2.5 KB'
    }
    return sizes[name] || '1.0 GB'
  }

  const toggleModule = async (moduleName: string, enabled: boolean) => {
    try {
      if (enabled && !modules.find(m => m.name === moduleName)?.enabled) {
        // Installing/enabling module
        setInstallingModule(moduleName)
        
        // Simulate installation time for paid modules
        const module = modules.find(m => m.name === moduleName)
        if (module?.price) {
          await new Promise(resolve => setTimeout(resolve, 2000)) // 2 second delay
        }
      }
      
      await invoke('toggle_module', { moduleName, enabled })
      setModules(prev => prev.map(module => 
        module.name === moduleName ? { ...module, enabled } : module
      ))
    } catch (error) {
      console.error('Failed to toggle module:', error)
    } finally {
      setInstallingModule(null)
    }
  }

  const uploadFile = async () => {
    try {
      setUploading(true)
      const selected = await open({
        multiple: false,
        filters: [{
          name: 'Documents',
          extensions: ['pdf', 'txt', 'docx', 'csv']
        }]
      })

      if (selected && typeof selected === 'string') {
        await invoke('upload_dataset', { filePath: selected })
        // Show success message
        console.log('File uploaded successfully')
      }
    } catch (error) {
      console.error('Failed to upload file:', error)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="w-80 bg-white border-l border-gray-200 p-4 overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          <Database className="mr-2" size={20} />
          Dataset Manager
        </h2>

        {/* Upload Section */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Upload Documents</h3>
          <button
            onClick={uploadFile}
            disabled={uploading}
            className="w-full flex items-center justify-center space-x-2 p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors disabled:opacity-50"
          >
            <Upload size={20} className={uploading ? 'animate-spin' : ''} />
            <span>{uploading ? 'Uploading...' : 'Upload PDF, TXT, DOCX, CSV'}</span>
          </button>
          <p className="text-xs text-gray-500 mt-1">
            Upload your own research documents for analysis
          </p>
        </div>

        {/* Module Statistics */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Module Status</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-500">Active:</span>
              <span className="ml-1 font-medium text-green-600">
                {modules.filter(m => m.enabled).length}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Available:</span>
              <span className="ml-1 font-medium text-gray-700">
                {modules.length}
              </span>
            </div>
          </div>
        </div>

        {/* Modules Section */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Research Modules</h3>
          <div className="space-y-3">
            {modules.map((module) => (
              <div key={module.name} className="border border-gray-200 rounded-lg p-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium text-gray-800 text-sm">{module.name}</h4>
                      {module.enabled ? (
                        <CheckCircle size={16} className="text-green-600" />
                      ) : (
                        <Circle size={16} className="text-gray-400" />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{module.description}</p>
                  </div>
                  <button
                    onClick={() => toggleModule(module.name, !module.enabled)}
                    className="ml-2 text-gray-400 hover:text-gray-600"
                    title={module.enabled ? 'Disable module' : 'Enable module'}
                  >
                    {module.enabled ? (
                      <ToggleRight size={20} className="text-blue-600" />
                    ) : (
                      <ToggleLeft size={20} />
                    )}
                  </button>
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{module.size}</span>
                  {module.price && (
                    <span className="font-medium">£{module.price}</span>
                  )}
                </div>
                
                {!module.enabled && (
                  <button 
                    onClick={() => toggleModule(module.name, true)}
                    disabled={installingModule === module.name}
                    className="w-full mt-2 flex items-center justify-center space-x-1 p-2 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {installingModule === module.name ? (
                      <>
                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                        <span>Installing...</span>
                      </>
                    ) : (
                      <>
                        <Download size={14} />
                        <span>
                          {module.price ? 'Purchase & Install' : 'Install'}
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="mt-6 p-3 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-medium text-blue-800 mb-1">About Modules</h4>
          <p className="text-xs text-blue-700">
            Research modules are curated datasets of medical literature that enhance MedAI's knowledge in specific areas. All processing happens locally on your Mac.
          </p>
        </div>
      </div>
    </div>
  )
}

export default DatasetManager