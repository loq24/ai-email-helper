import React, { useState } from "react";
import ConfigurationRequired from "./ConfigurationRequired";
import InstructionInput from "./InstructionInput";
import EmailContentDisplay from "./EmailContentDisplay";
import GenerateButton from "./GenerateButton";
import ResponseDisplay from "./ResponseDisplay";
import { useEmailContent } from "../../hooks/useEmailContent";
import { useOpenAI } from "../../hooks/useOpenAI";

interface EmailAssistantProps {
  isConfigured: boolean;
  settings: {
    openaiKey: string;
    instructions: string;
  };
  onSettingsChange: (settings: {
    openaiKey: string;
    instructions: string;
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
        settings.instructions,
        settings
      );
      setGeneratedResponse(response);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      alert(errorMessage);
    }
  };

  if (!isConfigured) {
    return <ConfigurationRequired />;
  }

  const handleInstructionChange = (instructions: string) => {
    onSettingsChange({
      ...settings,
      instructions
    });
  };

  return (
    <div className="space-y-6">
      <InstructionInput
        value={settings.instructions}
        onChange={handleInstructionChange}
      />

      <EmailContentDisplay emailContent={emailContent} />

      <GenerateButton
        onClick={handleGenerateResponse}
        isGenerating={isGenerating}
        isDisabled={isGenerating || !emailContent}
      />

      <ResponseDisplay generatedResponse={generatedResponse} />
    </div>
  );
};

export default EmailAssistant;
