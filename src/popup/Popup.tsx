import React, { useState, useEffect } from "react";
import Settings from "../components/settings/Settings";
import EmailAssistant from "../components/email-assistant/EmailAssistant";

const Popup = () => {
  const [currentTab, setCurrentTab] = useState("assistant");
  const [settings, setSettings] = useState({
    openaiKey: "",
    assistantId: ""
  });

  useEffect(() => {
    // Load settings from Chrome storage
    chrome.storage.sync.get(["openaiKey", "assistantId"], (result) => {
      setSettings({
        openaiKey: result.openaiKey || "",
        assistantId: result.assistantId || ""
      });
    });
  }, []);

  const saveSettings = (newSettings: {
    openaiKey: string;
    assistantId: string;
  }) => {
    setSettings(newSettings);
    chrome.storage.sync.set(newSettings);
  };

  const isConfigured = Boolean(settings.openaiKey && settings.assistantId);

  return (
    <div className="w-[420px] h-[580px] bg-gradient-to-br from-slate-50 to-blue-50 shadow-xl">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">
              🤖
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                VA Email Helper
              </h1>
              <p className="text-blue-100 text-sm">
                AI-powered email responses
              </p>
            </div>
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
          className={`flex-1 py-4 px-6 text-sm font-medium transition-all duration-200 relative ${
            currentTab === "assistant"
              ? "text-blue-700 bg-blue-50"
              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <span className="text-lg">🎯</span>
            <span>Assistant</span>
          </div>
          {currentTab === "assistant" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
          )}
        </button>
        <button
          onClick={() => setCurrentTab("settings")}
          className={`flex-1 py-4 px-6 text-sm font-medium transition-all duration-200 relative ${
            currentTab === "settings"
              ? "text-blue-700 bg-blue-50"
              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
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
          ) : (
            <EmailAssistant isConfigured={isConfigured} settings={settings} />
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
