// Content script for Gmail interaction
console.log("AI Email Helper content script loaded");

// Prevent multiple instances
if ((window as any).vaEmailHelperLoaded) {
  console.log("AI Email Helper already loaded, skipping initialization");
} else {
  (window as any).vaEmailHelperLoaded = true;

  class GmailHelper {
    private isGmail: boolean;

    constructor() {
      this.isGmail = window.location.hostname === "mail.google.com";
      this.init();
    }

    init() {
      if (!this.isGmail) return;

      // Listen for messages from popup and background
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === "getEmailContent") {
          const content = this.getEmailContent();
          sendResponse({ content });
        } else if (request.action === "insertResponse") {
          this.insertResponse(request.response);
          sendResponse({ success: true });
        } else if (request.action === "correctSelectedText") {
          this.correctSelectedText(request.selectedText).then((result) => {
            sendResponse(result);
          });
          return true; // Keep message channel open for async response
        }
        return true; // Keep message channel open for async response
      });

      // Add global floating button
      this.addFloatingButton();
    }

    getEmailContent() {
      // Try different selectors for email content
      const selectors = [
        '[role="main"] [role="listitem"]:last-child .ii.gt .a3s.aiL', // Main conversation view
        '[role="main"] .h7 .a3s.aiL', // Thread view
        ".adn.ads .a3s.aiL", // Another thread view format
        ".ii.gt .a3s.aiL", // General email content
        "[jscontroller] .a3s.aiL" // Alternative selector
      ];

      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          // Get the last email in the conversation (most recent)
          const lastEmail = elements[elements.length - 1] as HTMLElement;
          const content = lastEmail.innerText || lastEmail.textContent;
          if (content && content.trim().length > 10) {
            return content.trim();
          }
        }
      }

      // Fallback: try to get any email content
      const allEmails = document.querySelectorAll(".a3s.aiL");
      if (allEmails.length > 0) {
        const content = (allEmails[allEmails.length - 1] as HTMLElement)
          .innerText;
        if (content && content.trim().length > 10) {
          return content.trim();
        }
      }

      return null;
    }

    insertResponse(response: string) {
      // Find compose area
      const composeSelectors = [
        '[role="textbox"][aria-label*="compose" i]',
        '[role="textbox"][aria-label*="message" i]',
        ".Am.Al.editable",
        '.editable[role="textbox"]',
        'div[contenteditable="true"][role="textbox"]'
      ];

      for (const selector of composeSelectors) {
        const composeArea = document.querySelector(selector) as HTMLElement & {
          value?: string;
        };
        if (composeArea) {
          // Clear existing content and insert response
          composeArea.innerHTML = "";
          composeArea.focus();

          // Insert the response
          if (composeArea.contentEditable === "true") {
            // For contenteditable divs
            composeArea.innerHTML = response.replace(/\n/g, "<br>");
          } else {
            // For textarea elements
            composeArea.value = response;
          }

          // Trigger input events to notify Gmail
          const events = ["input", "change", "keyup"];
          events.forEach((eventType) => {
            const event = new Event(eventType, { bubbles: true });
            composeArea.dispatchEvent(event);
          });

          return true;
        }
      }

      // If no compose area found, try to find reply box
      const replySelectors = [
        '.editable[role="textbox"]',
        '[aria-label*="reply" i][role="textbox"]'
      ];

      for (const selector of replySelectors) {
        const replyArea = document.querySelector(selector) as HTMLElement;
        if (replyArea) {
          replyArea.innerHTML = response.replace(/\n/g, "<br>");
          replyArea.focus();

          const events = ["input", "change", "keyup"];
          events.forEach((eventType) => {
            const event = new Event(eventType, { bubbles: true });
            replyArea.dispatchEvent(event);
          });

          return true;
        }
      }

      alert(
        "Could not find compose area. Please click in the compose box and try again."
      );
      return false;
    }

    async correctSelectedText(selectedText: string) {
      // Declare variables outside try-catch for error handling access
      let loadingSpan: HTMLSpanElement | null = null;
      let originalText = "";

      try {
        // Get current selection
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) {
          return { success: false, error: "No text selected" };
        }

        const range = selection.getRangeAt(0);
        originalText = range.toString();

        // Verify the selected text matches what was passed
        if (originalText.trim() !== selectedText.trim()) {
          return { success: false, error: "Selected text has changed" };
        }

        // Show loading state - keep original text but grey it out and add spinner
        loadingSpan = document.createElement("span");
        loadingSpan.style.backgroundColor = "#f5f5f5";
        loadingSpan.style.color = "#9e9e9e";
        loadingSpan.style.padding = "2px 6px";
        loadingSpan.style.borderRadius = "4px";
        loadingSpan.style.position = "relative";
        loadingSpan.style.display = "inline-block";

        // Create spinner element
        const spinner = document.createElement("span");
        spinner.className = "va-ai-spinner";
        spinner.style.marginLeft = "6px";
        spinner.style.display = "inline-block";
        spinner.style.width = "12px";
        spinner.style.height = "12px";
        spinner.style.border = "2px solid #e0e0e0";
        spinner.style.borderTop = "2px solid #2196f3";
        spinner.style.borderRadius = "50%";
        spinner.style.animation = "va-spin 1s linear infinite";

        // Add CSS animation for spinner
        if (!document.querySelector("#va-spinner-styles")) {
          const style = document.createElement("style");
          style.id = "va-spinner-styles";
          style.textContent = `
            @keyframes va-spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `;
          document.head.appendChild(style);
        }

        // Set content: original text + spinner
        loadingSpan.textContent = originalText;
        loadingSpan.appendChild(spinner);

        // Replace selected text with loading version
        range.deleteContents();
        range.insertNode(loadingSpan);

        // Get settings from storage
        const settings = await this.getStorageSettings();
        if (!settings.openaiKey) {
          if (loadingSpan) {
            // Remove spinner and show error
            const spinner = loadingSpan.querySelector(".va-ai-spinner");
            if (spinner) {
              spinner.remove();
            }
            loadingSpan.textContent = "❌ API key not configured";
            loadingSpan.style.backgroundColor = "#ffebee";
            loadingSpan.style.color = "#c62828";
            setTimeout(() => {
              if (loadingSpan) {
                loadingSpan.textContent = originalText;
                loadingSpan.removeAttribute("style");
              }
            }, 2000);
          }
          return { success: false, error: "OpenAI API key not configured" };
        }

        // Make AI request to correct the text
        const correctedText = await this.callOpenAI(originalText, settings);

        // Replace loading indicator with corrected text
        if (loadingSpan) {
          // Remove spinner and restore normal appearance
          const spinner = loadingSpan.querySelector(".va-ai-spinner");
          if (spinner) {
            spinner.remove();
          }
          loadingSpan.textContent = correctedText;
          // Remove all loading styles
          loadingSpan.removeAttribute("style");
          loadingSpan.style.backgroundColor = "";
          loadingSpan.style.color = "";
          loadingSpan.style.padding = "";
          loadingSpan.style.borderRadius = "";
          loadingSpan.style.position = "";
          loadingSpan.style.display = "";
        }

        return { success: true, correctedText };
      } catch (error) {
        console.error("Error correcting text:", error);

        // Show error and revert to original text
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";

        if (loadingSpan) {
          // Remove spinner and show error
          const spinner = loadingSpan.querySelector(".va-ai-spinner");
          if (spinner) {
            spinner.remove();
          }
          loadingSpan.textContent = `❌ Error: ${errorMessage}`;
          loadingSpan.style.backgroundColor = "#ffebee";
          loadingSpan.style.color = "#c62828";

          setTimeout(() => {
            if (loadingSpan) {
              loadingSpan.textContent = originalText;
              loadingSpan.removeAttribute("style");
            }
          }, 3000);
        }

        return { success: false, error: errorMessage };
      }
    }

    async getStorageSettings(): Promise<{
      openaiKey: string;
      instructions: any;
    }> {
      return new Promise((resolve) => {
        chrome.storage.sync.get(["openaiKey", "instructions"], (result) => {
          resolve({
            openaiKey: result.openaiKey || "",
            instructions: result.instructions || {}
          });
        });
      });
    }

    async callOpenAI(
      text: string,
      settings: { openaiKey: string; instructions: any }
    ): Promise<string> {
      // Get the correction instruction, fallback to default if not available
      const correctionInstruction =
        settings.instructions?.correction ||
        "You are a professional writing assistant. Improve the given text by correcting grammar, spelling, and style while maintaining the original meaning and tone. Return only the corrected text without any additional commentary or quotation marks.";

      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${settings.openaiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: correctionInstruction
              },
              {
                role: "user",
                content: `Please improve this text: "${text}"`
              }
            ],
            max_tokens: 1000,
            temperature: 0.3
          })
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || "Failed to correct text");
      }

      const data = await response.json();
      const correctedText = data.choices?.[0]?.message?.content;

      if (!correctedText) {
        throw new Error("No correction generated");
      }

      // Remove any surrounding quotation marks and trim
      return correctedText.trim().replace(/^["']|["']$/g, "");
    }

    addFloatingButton() {
      // Avoid duplicates
      if (document.querySelector(".va-helper-floating")) return;

      const button = document.createElement("button");
      button.className = "va-helper-floating";
      button.type = "button";
      button.setAttribute("aria-label", "AI Assistant");
      button.innerHTML = `<img src="${chrome.runtime.getURL(
        "assets/ai-email-helper-logo.png"
      )}" alt="AI Assistant" style="width: 16px; height: 16px;"><span class="va-helper-tooltip">AI Assistant</span>`;

      button.addEventListener("click", () => {
        chrome.runtime.sendMessage({ action: "openPopup" });
      });

      document.body.appendChild(button);
    }
  }

  // Initialize when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => new GmailHelper());
  } else {
    new GmailHelper();
  }
}
