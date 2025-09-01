import React, { useState } from "react";
import ApiKeyInput from "./ApiKeyInput";
import ActionButtons from "./ActionButtons";
import SetupGuide from "./SetupGuide";

interface SettingsData {
  openaiKey: string;
  instructions: string;
}

interface SettingsProps {
  settings: SettingsData;
  onSave: (settings: SettingsData) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const [formData, setFormData] = useState(settings);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  const handleApiKeyChange = (value: string) => {
    setFormData((prev: SettingsData) => ({
      ...prev,
      openaiKey: value
    }));
  };

  const handleInstructionsChange = (value: string) => {
    setFormData((prev: SettingsData) => ({
      ...prev,
      instructions: value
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
    if (!formData.openaiKey) {
      setConnectionStatus({
        type: "error",
        message: "Please enter your OpenAI API Key"
      });
      return;
    }

    setIsTestingConnection(true);
    setConnectionStatus({ type: null, message: "" });

    try {
      const response = await fetch("https://api.openai.com/v1/models", {
        headers: {
          Authorization: `Bearer ${formData.openaiKey}`
        }
      });

      if (response.ok) {
        setConnectionStatus({
          type: "success",
          message: "✓ Connection successful! Your API key is working correctly."
        });
      } else {
        const error = await response.json();
        setConnectionStatus({
          type: "error",
          message: `Connection failed: ${
            error.error?.message || "Unknown error"
          }`
        });
      }
    } catch (error) {
      setConnectionStatus({
        type: "error",
        message: `Connection failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      });
    } finally {
      setIsTestingConnection(false);
    }
  };

  return (
    <div className="space-y-6">
      <ApiKeyInput value={formData.openaiKey} onChange={handleApiKeyChange} />

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium text-gray-700">
            📝 Default AI Instructions
          </h3>
          <div className="group relative">
            <div className="w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center cursor-help">
              <span className="text-xs font-bold text-gray-600">?</span>
            </div>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-3 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              <div className="font-medium mb-1">Default AI Instructions</div>
              <div>
                Set the default AI system prompt that defines how the assistant
                behaves. You can override this on a per-email basis in the
                Assistant tab.
              </div>
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
            </div>
          </div>
        </div>

        <textarea
          value={formData.instructions}
          onChange={(e) => handleInstructionsChange(e.target.value)}
          placeholder="You are a professional email assistant. Generate polite, professional, and helpful email responses..."
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200 text-sm"
          rows={3}
        />

        {formData.instructions && (
          <div className="text-xs text-gray-500">
            Character count: {formData.instructions.length}
          </div>
        )}
      </div>

      <ActionButtons
        formData={formData}
        onSave={handleSave}
        onTestConnection={handleTestConnection}
        isTestingConnection={isTestingConnection}
      />

      {connectionStatus.type && (
        <div
          className={`p-4 rounded-lg border ${
            connectionStatus.type === "success"
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <p className="text-sm font-medium">{connectionStatus.message}</p>
        </div>
      )}

      <SetupGuide />
    </div>
  );
};

export default Settings;
