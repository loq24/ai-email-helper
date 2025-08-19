import React, { useState } from "react";

interface SettingsData {
  openaiKey: string;
  assistantId: string;
}

interface SettingsProps {
  settings: SettingsData;
  onSave: (settings: SettingsData) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const [formData, setFormData] = useState(settings);
  const [showKey, setShowKey] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev: SettingsData) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    onSave(formData);
    // Show success message
    const button = document.getElementById("save-button");
    if (button) {
      const originalText = button.textContent;
      button.textContent = "Saved!";
      button.classList.add("bg-green-600");
      setTimeout(() => {
        if (button) {
          button.textContent = originalText;
          button.classList.remove("bg-green-600");
        }
      }, 2000);
    }
  };

  const handleTestConnection = async () => {
    if (!formData.openaiKey || !formData.assistantId) {
      alert("Please enter both OpenAI API Key and Assistant ID");
      return;
    }

    try {
      const response = await fetch(
        "https://api.openai.com/v1/assistants/" + formData.assistantId,
        {
          headers: {
            Authorization: `Bearer ${formData.openaiKey}`,
            "OpenAI-Beta": "assistants=v2"
          }
        }
      );

      if (response.ok) {
        alert("✓ Connection successful!");
      } else {
        const error = await response.json();
        alert(`Connection failed: ${error.error?.message || "Unknown error"}`);
      }
    } catch (error) {
      alert(
        `Connection failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* API Key Section */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <span className="text-blue-600 text-sm">🔑</span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">OpenAI API Key</h3>
            <p className="text-xs text-gray-500">
              Your personal API key for OpenAI
            </p>
          </div>
        </div>

        <div className="relative">
          <input
            type={showKey ? "text" : "password"}
            name="openaiKey"
            value={formData.openaiKey}
            onChange={handleInputChange}
            placeholder="sk-proj-..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50 focus:bg-white transition-colors"
          />
          <button
            type="button"
            onClick={() => setShowKey(!showKey)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showKey ? "🙈" : "👁️"}
          </button>
        </div>

        <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
          <span>📋</span>
          Get your API key from{" "}
          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 font-medium underline decoration-dotted"
          >
            OpenAI Platform
          </a>
        </p>
      </div>

      {/* Assistant ID Section */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
            <span className="text-purple-600 text-sm">🤖</span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Assistant ID</h3>
            <p className="text-xs text-gray-500">
              Your custom OpenAI assistant
            </p>
          </div>
        </div>

        <input
          type="text"
          name="assistantId"
          value={formData.assistantId}
          onChange={handleInputChange}
          placeholder="asst_..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50 focus:bg-white transition-colors"
        />

        <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
          <span>🎛️</span>
          Create an assistant in the{" "}
          <a
            href="https://platform.openai.com/assistants"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 font-medium underline decoration-dotted"
          >
            OpenAI Playground
          </a>
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleTestConnection}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium text-sm transition-all duration-200 border border-gray-300 hover:border-gray-400"
        >
          <span className="flex items-center justify-center gap-2">
            <span>🔍</span>
            Test Connection
          </span>
        </button>
        <button
          id="save-button"
          onClick={handleSave}
          className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 px-4 rounded-lg font-medium text-sm transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          <span className="flex items-center justify-center gap-2">
            <span>💾</span>
            Save Settings
          </span>
        </button>
      </div>

      {/* Setup Guide */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-amber-600 text-xs">💡</span>
          </div>
          <div>
            <h4 className="font-semibold text-amber-800 mb-2">
              Quick Setup Guide
            </h4>
            <ol className="text-sm text-amber-700 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-amber-500 font-bold text-xs mt-0.5">
                  1.
                </span>
                <span>Get your OpenAI API key from the platform</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 font-bold text-xs mt-0.5">
                  2.
                </span>
                <span>
                  Create a new Assistant with your desired instructions
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 font-bold text-xs mt-0.5">
                  3.
                </span>
                <span>Copy the Assistant ID (starts with "asst_")</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500 font-bold text-xs mt-0.5">
                  4.
                </span>
                <span>Paste both values above and save</span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
