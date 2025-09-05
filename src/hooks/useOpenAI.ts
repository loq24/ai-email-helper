import { useState } from "react";
import { InstructionsData } from "../components/instructions/Instructions";

interface OpenAISettings {
  openaiKey: string;
  instructions: InstructionsData;
}

interface UseOpenAIReturn {
  isGenerating: boolean;
  generateResponse: (
    emailContent: string,
    instructions: string,
    settings: OpenAISettings
  ) => Promise<string>;
}

export const useOpenAI = (): UseOpenAIReturn => {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateResponse = async (
    emailContent: string,
    instructions: string,
    settings: OpenAISettings
  ): Promise<string> => {
    setIsGenerating(true);
    try {
      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${settings.openaiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content:
                  instructions ||
                  "You are a professional email assistant. Generate polite, professional, and helpful email responses. Keep responses concise but comprehensive. Maintain a friendly but professional tone. Don't inlude the subject line or the signature just the message body. Don't include any other text or commentary. Don't include quotation marks."
              },
              {
                role: "user",
                content: `Please generate a professional email response to the following email:\n\n${emailContent}`
              }
            ],
            max_tokens: 1000,
            temperature: 0.7
          })
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || "Failed to generate response");
      }

      const data = await response.json();
      const generatedText = data.choices?.[0]?.message?.content;

      if (!generatedText) {
        throw new Error("No response generated");
      }

      return generatedText;
    } catch (error) {
      console.error("Error generating response:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      throw new Error(`Error generating response: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    isGenerating,
    generateResponse
  };
};
