import React, { useState, useEffect } from "react";
import Settings from "../components/settings/Settings";
import EmailAssistant from "../components/email-assistant/EmailAssistant";
import Instructions, {
  InstructionsData
} from "../components/instructions/Instructions";

const Popup = () => {
  const [currentTab, setCurrentTab] = useState("assistant");
  const [settings, setSettings] = useState({
    openaiKey: "",
    instructions: {
      email:
        "You are a professional email assistant. Generate polite, professional, and helpful email responses. Keep responses concise but comprehensive. Maintain a friendly but professional tone. Don't include the subject line or the signature just the message body. Don't include any other text or commentary. Don't include quotation marks.",
      correction:
        "You are a professional writing assistant. Improve the given text by correcting grammar, spelling, and style while maintaining the original meaning and tone. Return only the corrected text without any additional commentary or quotation marks."
    } as InstructionsData
  });

  useEffect(() => {
    // Load settings from Chrome storage
    chrome.storage.sync.get(["openaiKey", "instructions"], (result) => {
      // Handle migration from old single instruction format
      let instructionsData: InstructionsData;

      if (result.instructions && typeof result.instructions === "string") {
        // Migrate from old format
        instructionsData = {
          email: result.instructions,
          correction:
            "You are a professional writing assistant. Improve the given text by correcting grammar, spelling, and style while maintaining the original meaning and tone. Return only the corrected text without any additional commentary or quotation marks."
        };
      } else if (
        result.instructions &&
        typeof result.instructions === "object"
      ) {
        // New format
        instructionsData = result.instructions as InstructionsData;
      } else {
        // Default values
        instructionsData = {
          email:
            "You are a professional email assistant. Generate polite, professional, and helpful email responses. Keep responses concise but comprehensive. Maintain a friendly but professional tone. Don't include the subject line or the signature just the message body. Don't include any other text or commentary. Don't include quotation marks.",
          correction:
            "You are a professional writing assistant. Improve the given text by correcting grammar, spelling, and style while maintaining the original meaning and tone. Return only the corrected text without any additional commentary or quotation marks."
        };
      }

      setSettings({
        openaiKey: result.openaiKey || "",
        instructions: instructionsData
      });
    });
  }, []);

  const saveSettings = (newSettings: {
    openaiKey: string;
    instructions: InstructionsData;
  }) => {
    setSettings(newSettings);
    chrome.storage.sync.set(newSettings);
  };

  const saveInstructions = (instructions: InstructionsData) => {
    const newSettings = { ...settings, instructions };
    setSettings(newSettings);
    chrome.storage.sync.set(newSettings);
  };

  const isConfigured = Boolean(settings.openaiKey);

  return (
    <div className="w-[420px] h-auto bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
        <div className="relative z-10">
          <div className="flex flex-col mb-2">
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <img
                src="assets/ai-email-helper-logo.png"
                alt="AI Email Helper"
                className="w-6 h-6"
              />
              AI Email Helper
            </h1>
            <p className="text-blue-100 text-sm">AI-powered email responses</p>
          </div>

          {/* Status indicator in header */}
          <div className="flex items-center gap-2 mt-3">
            <div
              className={`w-2 h-2 rounded-full ${
                isConfigured ? "bg-green-400" : "bg-yellow-400"
              }`}
            ></div>
            <span className="text-xs text-blue-100">
              {isConfigured ? "Ready to assist" : "Setup required"}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex bg-white border-b border-gray-200 shadow-sm">
        <button
          onClick={() => setCurrentTab("assistant")}
          className={`flex-1 py-4 px-4 text-sm font-medium transition-all duration-200 relative ${
            currentTab === "assistant"
              ? "text-blue-700 bg-blue-50"
              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            <span className="text-lg">🎯</span>
            <span>Assistant</span>
          </div>
          {currentTab === "assistant" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
          )}
        </button>
        <button
          onClick={() => setCurrentTab("instructions")}
          className={`flex-1 py-4 px-4 text-sm font-medium transition-all duration-200 relative ${
            currentTab === "instructions"
              ? "text-blue-700 bg-blue-50"
              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            <span className="text-lg">📝</span>
            <span>Instructions</span>
          </div>
          {currentTab === "instructions" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
          )}
        </button>
        <button
          onClick={() => setCurrentTab("settings")}
          className={`flex-1 py-4 px-4 text-sm font-medium transition-all duration-200 relative ${
            currentTab === "settings"
              ? "text-blue-700 bg-blue-50"
              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            <span className="text-lg">⚙️</span>
            <span>Settings</span>
          </div>
          {currentTab === "settings" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full p-6 overflow-y-auto">
          {currentTab === "settings" ? (
            <Settings settings={settings} onSave={saveSettings} />
          ) : currentTab === "instructions" ? (
            <Instructions
              instructions={settings.instructions}
              onSave={saveInstructions}
            />
          ) : (
            <EmailAssistant
              isConfigured={isConfigured}
              settings={settings}
              onSettingsChange={saveSettings}
            />
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isConfigured ? "bg-green-500 animate-pulse" : "bg-amber-500"
              }`}
            ></div>
            <span className="text-xs text-gray-600 font-medium">
              {isConfigured ? "Connected" : "Configuration needed"}
            </span>
          </div>
          <div className="text-xs text-gray-400">v1.0.0</div>
        </div>
      </div>
    </div>
  );
};

export default Popup;
