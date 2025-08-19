import React from "react";

interface GenerateButtonProps {
  onClick: () => void;
  isGenerating: boolean;
  isDisabled: boolean;
}

const GenerateButton: React.FC<GenerateButtonProps> = ({
  onClick,
  isGenerating,
  isDisabled
}) => {
  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={`w-full py-4 px-6 rounded-xl font-semibold text-sm transition-all duration-200 ${
        isDisabled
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
  );
};

export default GenerateButton;
