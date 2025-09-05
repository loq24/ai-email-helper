import React, { useState } from "react";
import ApiKeyInput from "./ApiKeyInput";
import ActionButtons from "./ActionButtons";
import SetupGuide from "./SetupGuide";
import { InstructionsData } from "../instructions/Instructions";

interface SettingsProps {
  settings: { openaiKey: string; instructions: InstructionsData };
  onSave: (settings: {
    openaiKey: string;
    instructions: InstructionsData;
  }) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const [formData, setFormData] = useState({ openaiKey: settings.openaiKey });
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  const handleApiKeyChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      openaiKey: value
    }));
  };

  const handleSave = () => {
    onSave({ ...settings, openaiKey: formData.openaiKey });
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
