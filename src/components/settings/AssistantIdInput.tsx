import React from "react";

interface AssistantIdInputProps {
  value: string;
  onChange: (value: string) => void;
}

const AssistantIdInput: React.FC<AssistantIdInputProps> = ({
  value,
  onChange
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
          <span className="text-purple-600 text-sm">🤖</span>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Assistant ID</h3>
          <p className="text-xs text-gray-500">Your custom OpenAI assistant</p>
        </div>
      </div>

      <input
        type="text"
        name="assistantId"
        value={value}
        onChange={handleChange}
        placeholder="asst_..."
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50 focus:bg-white transition-colors"
      />

      <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
        <span>🎛️</span>
        Create an assistant in the{" "}
        <a
          href="https://platform.openai.com/assistants"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 font-medium underline decoration-dotted"
        >
          OpenAI Playground
        </a>
      </p>
    </div>
  );
};

export default AssistantIdInput;
