import React from "react";

interface SettingsData {
  openaiKey: string;
}

interface ActionButtonsProps {
  formData: SettingsData;
  onSave: () => void;
  onTestConnection: () => void;
  isTestingConnection?: boolean;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  formData,
  onSave,
  onTestConnection,
  isTestingConnection = false
}) => {
  return (
    <div className="flex gap-3">
      <button
        onClick={onTestConnection}
        disabled={isTestingConnection}
        className={`flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all duration-200 border ${
          isTestingConnection
            ? "bg-gray-300 text-gray-500 border-gray-300 cursor-not-allowed"
            : "bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300 hover:border-gray-400"
        }`}
      >
        <span className="flex items-center justify-center gap-2">
          <span>{isTestingConnection ? "⏳" : "🔍"}</span>
          {isTestingConnection ? "Loading..." : "Test Connection"}
        </span>
      </button>
      <button
        id="save-button"
        onClick={onSave}
        className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 px-4 rounded-lg font-medium text-sm transition-all duration-200 shadow-lg hover:shadow-xl"
      >
        <span className="flex items-center justify-center gap-2">
          <span>💾</span>
          Save Settings
        </span>
      </button>
    </div>
  );
};

export default ActionButtons;
