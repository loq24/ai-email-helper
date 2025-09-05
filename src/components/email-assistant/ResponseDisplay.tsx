import React from "react";

interface ChromeTab {
  id?: number;
  url?: string;
}

interface ResponseDisplayProps {
  generatedResponse: string;
  onClearResponse?: () => void;
}

const ResponseDisplay: React.FC<ResponseDisplayProps> = ({
  generatedResponse,
  onClearResponse
}) => {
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

  const clearResponse = () => {
    if (onClearResponse) {
      onClearResponse();
    }
  };

  if (!generatedResponse) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200 p-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <span className="text-green-600 text-sm">✨</span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Generated Response</h3>
            <p className="text-xs text-gray-500">AI-powered email reply</p>
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-800 max-h-40 overflow-y-auto mb-4 leading-relaxed">
          {generatedResponse}
        </div>

        <div className="flex gap-2">
          <button
            id="copy-button"
            onClick={copyResponse}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-3 rounded-lg font-medium text-sm transition-all duration-200 border border-gray-300 hover:border-gray-400"
          >
            <span className="flex items-center justify-center gap-1">
              <span>📋</span>
              Copy
            </span>
          </button>
          <button
            onClick={clearResponse}
            className="bg-red-100 hover:bg-red-200 text-red-700 py-3 px-3 rounded-lg font-medium text-sm transition-all duration-200 border border-red-300 hover:border-red-400"
          >
            <span className="flex items-center justify-center gap-1">
              <span>🗑️</span>
              Clear
            </span>
          </button>
          <button
            onClick={insertResponse}
            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-3 px-3 rounded-lg font-medium text-sm transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <span className="flex items-center justify-center gap-1">
              <span>📨</span>
              Insert
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResponseDisplay;
