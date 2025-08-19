import React from "react";

const ConfigurationRequired: React.FC = () => {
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
};

export default ConfigurationRequired;
