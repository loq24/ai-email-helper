import React from "react";

const SetupGuide: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-5">
      <div className="flex items-start gap-3">
        <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
          <span className="text-amber-600 text-xs">💡</span>
        </div>
        <div>
          <h4 className="font-semibold text-amber-800 mb-2">
            Quick Setup Guide
          </h4>
          <ol className="text-sm text-amber-700 space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-amber-500 font-bold text-xs mt-0.5">
                1.
              </span>
              <span>Get your OpenAI API key from the platform</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 font-bold text-xs mt-0.5">
                2.
              </span>
              <span>Create a new Assistant with your desired instructions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 font-bold text-xs mt-0.5">
                3.
              </span>
              <span>Copy the Assistant ID (starts with "asst_")</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 font-bold text-xs mt-0.5">
                4.
              </span>
              <span>Paste both values above and save</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default SetupGuide;
