import React, { useState, useEffect } from "react";

interface EmailAssistantProps {
  isConfigured: boolean;
  settings: {
    openaiKey: string;
    assistantId: string;
  };
}

interface ChromeTab {
  id?: number;
  url?: string;
}

interface ChromeMessage {
  action: string;
  response?: string;
}

interface MessageResponse {
  content?: string;
}

const EmailAssistant: React.FC<EmailAssistantProps> = ({
  isConfigured,
  settings
}) => {
  const [emailContent, setEmailContent] = useState("");
  const [generatedResponse, setGeneratedResponse] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentThread, setCurrentThread] = useState<string | null>(null);

  useEffect(() => {
    // Check if we're on Gmail and try to get email content
    chrome.tabs.query(
      { active: true, currentWindow: true },
      (tabs: ChromeTab[]) => {
        const currentTab = tabs[0];
        if (currentTab?.url?.includes("mail.google.com") && currentTab.id) {
          chrome.tabs.sendMessage(
            currentTab.id,
            { action: "getEmailContent" },
            (response: MessageResponse) => {
              if (response && response.content) {
                setEmailContent(response.content);
              }
            }
          );
        }
      }
    );
  }, []);

  const generateResponse = async () => {
    if (!isConfigured) {
      alert("Please configure your OpenAI settings first");
      return;
    }

    if (!emailContent) {
      alert("No email content found. Please open a Gmail conversation.");
      return;
    }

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
          setGeneratedResponse(assistantMessage.content[0].text.value);
        }
      } else {
        throw new Error(`Run failed with status: ${runStatus}`);
      }
    } catch (error) {
      console.error("Error generating response:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      alert(`Error generating response: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const insertResponse = () => {
    if (!generatedResponse) return;

    chrome.tabs.query(
      { active: true, currentWindow: true },
      (tabs: ChromeTab[]) => {
        const currentTab = tabs[0];
        if (currentTab?.id) {
          chrome.tabs.sendMessage(currentTab.id, {
            action: "insertResponse",
            response: generatedResponse
          });
        }
      }
    );
  };

  const copyResponse = () => {
    navigator.clipboard.writeText(generatedResponse);
    const button = document.getElementById("copy-button");
    if (button) {
      const originalText = button.textContent;
      button.textContent = "Copied!";
      setTimeout(() => {
        if (button) {
          button.textContent = originalText;
        }
      }, 2000);
    }
  };

  if (!isConfigured) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">⚙️</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Setup Required
        </h3>
        <p className="text-sm text-gray-600 mb-4 max-w-xs mx-auto">
          Please configure your OpenAI settings in the Settings tab to get
          started.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mx-auto max-w-xs">
          <p className="text-xs text-blue-700">
            💡 You'll need an OpenAI API key and Assistant ID to continue
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Email Content Section */}
      {emailContent ? (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-green-600 text-sm">📧</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Email Content</h3>
              <p className="text-xs text-gray-500">Auto-detected from Gmail</p>
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-700 max-h-24 overflow-y-auto">
            {emailContent.substring(0, 300)}
            {emailContent.length > 300 && (
              <span className="text-gray-400">...</span>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-xl">📧</span>
          </div>
          <h3 className="font-medium text-gray-900 mb-1">No Email Detected</h3>
          <p className="text-sm text-gray-500">
            Open a Gmail conversation to detect email content
          </p>
        </div>
      )}

      {/* Generate Button */}
      <button
        onClick={generateResponse}
        disabled={isGenerating || !emailContent}
        className={`w-full py-4 px-6 rounded-xl font-semibold text-sm transition-all duration-200 ${
          isGenerating || !emailContent
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        }`}
      >
        <span className="flex items-center justify-center gap-3">
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Generating Response...
            </>
          ) : (
            <>
              <span>✨</span>
              Generate AI Response
            </>
          )}
        </span>
      </button>

      {/* Generated Response Section */}
      {generatedResponse && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200 p-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-sm">✨</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  Generated Response
                </h3>
                <p className="text-xs text-gray-500">AI-powered email reply</p>
              </div>
            </div>
          </div>

          <div className="p-5">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-800 max-h-40 overflow-y-auto mb-4 leading-relaxed">
              {generatedResponse}
            </div>

            <div className="flex gap-3">
              <button
                id="copy-button"
                onClick={copyResponse}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium text-sm transition-all duration-200 border border-gray-300 hover:border-gray-400"
              >
                <span className="flex items-center justify-center gap-2">
                  <span>📋</span>
                  Copy
                </span>
              </button>
              <button
                onClick={insertResponse}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-3 px-4 rounded-lg font-medium text-sm transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <span className="flex items-center justify-center gap-2">
                  <span>📨</span>
                  Insert to Gmail
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailAssistant;
