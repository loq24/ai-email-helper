import { useState, useEffect } from "react";

interface ChromeTab {
  id?: number;
  url?: string;
}

interface MessageResponse {
  content?: string;
}

export const useEmailContent = () => {
  const [emailContent, setEmailContent] = useState("");

  useEffect(() => {
    // Check if we're on Gmail and try to get email content
    chrome.tabs.query(
      { active: true, currentWindow: true },
      (tabs: ChromeTab[]) => {
        const currentTab = tabs[0];
        if (currentTab?.url?.includes("mail.google.com") && currentTab.id) {
          chrome.tabs.sendMessage(
            currentTab.id,
            { action: "getEmailContent" },
            (response: MessageResponse) => {
              if (response && response.content) {
                setEmailContent(response.content);
              }
            }
          );
        }
      }
    );
  }, []);

  return emailContent;
};
