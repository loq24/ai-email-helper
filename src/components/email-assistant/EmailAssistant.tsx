import React, { useState, useEffect } from "react";
import ConfigurationRequired from "./ConfigurationRequired";
import EmailContentDisplay from "./EmailContentDisplay";
import GenerateButton from "./GenerateButton";
import ResponseDisplay from "./ResponseDisplay";
import { useEmailContent } from "../../hooks/useEmailContent";
import { useOpenAI } from "../../hooks/useOpenAI";
import { InstructionsData } from "../instructions/Instructions";

interface EmailAssistantProps {
  isConfigured: boolean;
  settings: {
    openaiKey: string;
    instructions: InstructionsData;
  };
  onSettingsChange: (settings: {
    openaiKey: string;
    instructions: InstructionsData;
  }) => void;
}

const EmailAssistant: React.FC<EmailAssistantProps> = ({
  isConfigured,
  settings,
  onSettingsChange
}) => {
  const [generatedResponse, setGeneratedResponse] = useState("");
  const emailContent = useEmailContent();
  const { isGenerating, generateResponse } = useOpenAI();

  // Load persisted response on component mount
  useEffect(() => {
    chrome.storage.local.get(["generatedResponse"], (result) => {
      if (result.generatedResponse) {
        setGeneratedResponse(result.generatedResponse);
      }
    });
  }, []);

  // Helper function to persist response to storage
  const persistResponse = (response: string) => {
    setGeneratedResponse(response);
    chrome.storage.local.set({ generatedResponse: response });
  };

  // Helper function to clear response from storage
  const clearResponse = () => {
    setGeneratedResponse("");
    chrome.storage.local.remove(["generatedResponse"]);
  };

  const handleGenerateResponse = async () => {
    if (!isConfigured) {
      alert("Please configure your OpenAI settings first");
      return;
    }

    if (!emailContent) {
      alert("No email content found. Please open a Gmail conversation.");
      return;
    }

    try {
      const response = await generateResponse(
        emailContent,
        settings.instructions.email,
        settings
      );
      persistResponse(response);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      alert(errorMessage);
    }
  };

  if (!isConfigured) {
    return <ConfigurationRequired />;
  }

  return (
    <div className="space-y-6">
      <EmailContentDisplay emailContent={emailContent} />

      <GenerateButton
        onClick={handleGenerateResponse}
        isGenerating={isGenerating}
        isDisabled={isGenerating || !emailContent}
      />

      <ResponseDisplay
        generatedResponse={generatedResponse}
        onClearResponse={clearResponse}
      />
    </div>
  );
};

export default EmailAssistant;
