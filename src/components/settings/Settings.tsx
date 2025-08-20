import React, { useState } from "react";
import ApiKeyInput from "./ApiKeyInput";
import AssistantIdInput from "./AssistantIdInput";
import ActionButtons from "./ActionButtons";
import SetupGuide from "./SetupGuide";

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

  const handleApiKeyChange = (value: string) => {
    setFormData((prev: SettingsData) => ({
      ...prev,
      openaiKey: value
    }));
  };

  const handleAssistantIdChange = (value: string) => {
    setFormData((prev: SettingsData) => ({
      ...prev,
      assistantId: value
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
      <ApiKeyInput value={formData.openaiKey} onChange={handleApiKeyChange} />

      <AssistantIdInput
        value={formData.assistantId}
        onChange={handleAssistantIdChange}
      />

      <ActionButtons
        formData={formData}
        onSave={handleSave}
        onTestConnection={handleTestConnection}
      />

      <SetupGuide />
    </div>
  );
};

export default Settings;
