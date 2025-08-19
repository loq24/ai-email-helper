import React, { useState } from "react";
import ConfigurationRequired from "./ConfigurationRequired";
import EmailContentDisplay from "./EmailContentDisplay";
import GenerateButton from "./GenerateButton";
import ResponseDisplay from "./ResponseDisplay";
import { useEmailContent } from "../../hooks/useEmailContent";
import { useOpenAI } from "../../hooks/useOpenAI";

interface EmailAssistantProps {
  isConfigured: boolean;
  settings: {
    openaiKey: string;
    assistantId: string;
  };
}

const EmailAssistant: React.FC<EmailAssistantProps> = ({
  isConfigured,
  settings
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
      const response = await generateResponse(emailContent, settings);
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

  return (
    <div className="space-y-6">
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
