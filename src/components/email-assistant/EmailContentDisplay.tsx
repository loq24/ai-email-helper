import React from "react";

interface EmailContentDisplayProps {
  emailContent: string;
}

const EmailContentDisplay: React.FC<EmailContentDisplayProps> = ({
  emailContent
}) => {
  if (!emailContent) {
    return (
      <div className="text-center py-8">
        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <span className="text-xl">📧</span>
        </div>
        <h3 className="font-medium text-gray-900 mb-1">No Email Detected</h3>
        <p className="text-sm text-gray-500">
          Open a Gmail conversation to detect email content
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
          <span className="text-green-600 text-sm">📧</span>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Email Content</h3>
          <p className="text-xs text-gray-500">Auto-detected from Gmail</p>
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-700 max-h-24 overflow-y-auto">
        {emailContent.substring(0, 300)}
        {emailContent.length > 300 && (
          <span className="text-gray-400">...</span>
        )}
      </div>
    </div>
  );
};

export default EmailContentDisplay;
