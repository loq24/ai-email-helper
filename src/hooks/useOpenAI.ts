import { useState } from "react";

interface OpenAISettings {
  openaiKey: string;
  assistantId: string;
}

interface UseOpenAIReturn {
  isGenerating: boolean;
  currentThread: string | null;
  generateResponse: (
    emailContent: string,
    settings: OpenAISettings
  ) => Promise<string>;
}

export const useOpenAI = (): UseOpenAIReturn => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentThread, setCurrentThread] = useState<string | null>(null);

  const generateResponse = async (
    emailContent: string,
    settings: OpenAISettings
  ): Promise<string> => {
    setIsGenerating(true);
    try {
      // Create a new thread or use existing one
      let threadId = currentThread;
      if (!threadId) {
        const threadResponse = await fetch(
          "https://api.openai.com/v1/threads",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${settings.openaiKey}`,
              "Content-Type": "application/json",
              "OpenAI-Beta": "assistants=v2"
            }
          }
        );
        const thread = await threadResponse.json();
        threadId = thread.id;
        setCurrentThread(threadId);
      }

      // Add message to thread
      await fetch(`https://api.openai.com/v1/threads/${threadId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${settings.openaiKey}`,
          "Content-Type": "application/json",
          "OpenAI-Beta": "assistants=v2"
        },
        body: JSON.stringify({
          role: "user",
          content: `Please generate a professional email response to the following email:\n\n${emailContent}`
        })
      });

      // Create and poll run
      const runResponse = await fetch(
        `https://api.openai.com/v1/threads/${threadId}/runs`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${settings.openaiKey}`,
            "Content-Type": "application/json",
            "OpenAI-Beta": "assistants=v2"
          },
          body: JSON.stringify({
            assistant_id: settings.assistantId
          })
        }
      );

      const run = await runResponse.json();

      // Poll for completion
      let runStatus = run.status;
      while (runStatus === "in_progress" || runStatus === "queued") {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const statusResponse = await fetch(
          `https://api.openai.com/v1/threads/${threadId}/runs/${run.id}`,
          {
            headers: {
              Authorization: `Bearer ${settings.openaiKey}`,
              "OpenAI-Beta": "assistants=v2"
            }
          }
        );
        const statusData = await statusResponse.json();
        runStatus = statusData.status;
      }

      if (runStatus === "completed") {
        // Get messages
        const messagesResponse = await fetch(
          `https://api.openai.com/v1/threads/${threadId}/messages`,
          {
            headers: {
              Authorization: `Bearer ${settings.openaiKey}`,
              "OpenAI-Beta": "assistants=v2"
            }
          }
        );
        const messages = await messagesResponse.json();
        const assistantMessage = messages.data.find(
          (msg: any) => msg.role === "assistant"
        );

        if (assistantMessage && assistantMessage.content[0]?.text) {
          return assistantMessage.content[0].text.value;
        }
      } else {
        throw new Error(`Run failed with status: ${runStatus}`);
      }

      throw new Error("No response generated");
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
    currentThread,
    generateResponse
  };
};
