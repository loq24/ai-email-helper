import React, { useState } from "react";

export type InstructionType = "email" | "correction";

export interface InstructionsData {
  email: string;
  correction: string;
}

interface InstructionsProps {
  instructions: InstructionsData;
  onSave: (instructions: InstructionsData) => void;
}

const Instructions: React.FC<InstructionsProps> = ({
  instructions,
  onSave
}) => {
  const [selectedType, setSelectedType] = useState<InstructionType>("email");
  const [formData, setFormData] = useState(instructions);

  const instructionTemplates = {
    email:
      "You are a professional email assistant. Generate polite, professional, and helpful email responses. Keep responses concise but comprehensive. Maintain a friendly but professional tone. Don't include the subject line or the signature just the message body. Don't include any other text or commentary. Don't include quotation marks.",
    correction:
      "You are a professional writing assistant. Improve the given text by correcting grammar, spelling, and style while maintaining the original meaning and tone. Return only the corrected text without any additional commentary or quotation marks."
  };

  const instructionLabels = {
    email: "📧 Email Response",
    correction: "✏️ Text Correction"
  };

  const handleInstructionsChange = (value: string) => {
    setFormData({ ...formData, [selectedType]: value });
  };

  const handleSave = () => {
    onSave(formData);
    // Show success message
    const button = document.getElementById("save-instructions-button");
    if (button) {
      const originalText = button.textContent;
      button.textContent = "Saved!";
      button.classList.add("bg-green-600");
      setTimeout(() => {
        if (button) {
          button.textContent = originalText;
          button.classList.remove("bg-green-600");
        }
      }, 2000);
    }
  };

  const handleReset = () => {
    const resetValue = instructionTemplates[selectedType];
    setFormData({ ...formData, [selectedType]: resetValue });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-800">
            📝 AI Instructions
          </h3>
        </div>

        {/* Instruction Type Selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Instruction Type
          </label>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as InstructionType)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            {Object.entries(instructionLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div>
              <h4 className="text-sm font-medium text-blue-900 mb-1">
                💡 Tips for {instructionLabels[selectedType]}
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                {selectedType === "email" && (
                  <>
                    <li>
                      • Be specific about tone (professional, friendly, formal)
                    </li>
                    <li>
                      • Include desired response length (brief, detailed, etc.)
                    </li>
                    <li>• Mention any specific formatting preferences</li>
                    <li>• Define the assistant's role and expertise level</li>
                  </>
                )}
                {selectedType === "correction" && (
                  <>
                    <li>• Specify what types of corrections to focus on</li>
                    <li>• Define the level of formality desired</li>
                    <li>• Mention if original tone should be preserved</li>
                    <li>• Include any style guide preferences</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>

        <textarea
          value={formData[selectedType]}
          onChange={(e) => handleInstructionsChange(e.target.value)}
          placeholder={
            instructionTemplates[selectedType] ||
            `Enter your ${selectedType} instructions...`
          }
          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200 text-sm"
          rows={6}
        />

        {formData[selectedType] && (
          <div className="flex justify-between items-center">
            <div className="text-xs text-gray-500">
              Character count: {formData[selectedType].length}
            </div>
            <div className="text-xs text-gray-400">
              Recommended: 100-500 characters
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <button
          id="save-instructions-button"
          onClick={handleSave}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Save All Instructions
        </button>
        <button
          onClick={handleReset}
          className="px-4 py-3 border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
        >
          Reset Current Type
        </button>
      </div>
    </div>
  );
};

export default Instructions;
