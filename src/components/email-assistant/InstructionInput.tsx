import React from "react";

interface InstructionInputProps {
  value: string;
  onChange: (value: string) => void;
}

const InstructionInput: React.FC<InstructionInputProps> = ({
  value,
  onChange
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-medium text-gray-700">
          📝 AI Instructions
        </h3>
        <div className="group relative">
          <div className="w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center cursor-help">
            <span className="text-xs font-bold text-gray-600">?</span>
          </div>
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-3 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
            <div className="font-medium mb-1">AI System Instructions</div>
            <div>
              Define how the AI should behave and compose email responses. This
              replaces the default system prompt. For example: "You are a
              helpful assistant that writes formal business emails" or customize
              the tone and style.
            </div>
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
          </div>
        </div>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="You are a professional email assistant. Generate polite, professional, and helpful email responses..."
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200 text-sm"
        rows={3}
      />

      {value && (
        <div className="text-xs text-gray-500">
          Character count: {value.length}
        </div>
      )}
    </div>
  );
};

export default InstructionInput;
