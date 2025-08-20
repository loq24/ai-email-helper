import React, { useState } from "react";

interface ApiKeyInputProps {
  value: string;
  onChange: (value: string) => void;
}

const ApiKeyInput: React.FC<ApiKeyInputProps> = ({ value, onChange }) => {
  const [showKey, setShowKey] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <span className="text-blue-600 text-sm">🔑</span>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">OpenAI API Key</h3>
          <p className="text-xs text-gray-500">
            Your personal API key for OpenAI
          </p>
        </div>
      </div>

      <div className="relative">
        <input
          type={showKey ? "text" : "password"}
          name="openaiKey"
          value={value}
          onChange={handleChange}
          placeholder="sk-proj-..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50 focus:bg-white transition-colors"
        />
        <button
          type="button"
          onClick={() => setShowKey(!showKey)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          {showKey ? "🙈" : "👁️"}
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
        <span>📋</span>
        Get your API key from{" "}
        <a
          href="https://platform.openai.com/api-keys"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 font-medium underline decoration-dotted"
        >
          OpenAI Platform
        </a>
      </p>
    </div>
  );
};

export default ApiKeyInput;
