import React, { useState } from 'react'
import { Save, Folder, Info } from 'lucide-react'
import { AISettings } from '../types'

const Settings: React.FC = () => {
  const [settings, setSettings] = useState<AISettings>({
    temperature: 0.7,
    maxTokens: 2048,
    systemPrompt: 'You are MedAI Assistant, a helpful AI assistant specialized in medical research and analysis. Provide accurate, evidence-based responses while emphasizing that your responses should not replace professional medical advice.'
  })

  const [storageLocation] = useState('/Users/username/Library/Application Support/MedAI Assistant')

  const handleSave = () => {
    // In a real implementation, this would save settings to the backend
    console.log('Saving settings:', settings)
    // Show success message
  }

  const selectStorageLocation = () => {
    // In a real implementation, this would open a folder picker
    console.log('Select storage location')
  }

  return (
    <div className="flex-1 bg-white p-6 overflow-y-auto">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Settings</h1>

        {/* AI Model Settings */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">AI Model Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Temperature ({settings.temperature})
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => setSettings(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Controls randomness in responses. Lower values make responses more focused and deterministic.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Tokens
              </label>
              <input
                type="number"
                min="256"
                max="4096"
                step="256"
                value={settings.maxTokens}
                onChange={(e) => setSettings(prev => ({ ...prev, maxTokens: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Maximum length of AI responses. Higher values allow longer responses but use more resources.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                System Prompt
              </label>
              <textarea
                value={settings.systemPrompt}
                onChange={(e) => setSettings(prev => ({ ...prev, systemPrompt: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Instructions that guide the AI's behavior and responses.
              </p>
            </div>
          </div>
        </div>

        {/* Storage Settings */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Storage Settings</h2>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data Storage Location
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={storageLocation}
                readOnly
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
              />
              <button
                onClick={selectStorageLocation}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
              >
                <Folder size={16} />
                <span>Browse</span>
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Location where models, datasets, and chat history are stored.
            </p>
          </div>
        </div>

        {/* App Information */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">About MedAI Assistant</h2>
          
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Info className="text-blue-600 mt-1" size={20} />
              <div>
                <h3 className="font-medium text-gray-800">Version 1.0.0</h3>
                <p className="text-sm text-gray-600 mt-1">
                  MedAI Assistant is a local, offline AI-powered medical research companion. 
                  All processing happens on your Mac, ensuring privacy and security.
                </p>
                <div className="mt-3 text-xs text-gray-500">
                  <p>• GPT OSS 20GB model for advanced reasoning</p>
                  <p>• Local document processing and embeddings</p>
                  <p>• Modular research datasets</p>
                  <p>• Complete offline functionality</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Save size={16} />
            <span>Save Settings</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Settings