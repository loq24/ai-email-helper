// Content script for Gmail interaction
console.log("AI Email Helper content script loaded");

class GmailHelper {
  private isGmail: boolean;

  constructor() {
    this.isGmail = window.location.hostname === "mail.google.com";
    this.init();
  }

  init() {
    if (!this.isGmail) return;

    // Listen for messages from popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === "getEmailContent") {
        const content = this.getEmailContent();
        sendResponse({ content });
      } else if (request.action === "insertResponse") {
        this.insertResponse(request.response);
        sendResponse({ success: true });
      }
      return true; // Keep message channel open for async response
    });

    // Add floating button when compose window is detected
    this.observeComposeWindows();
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

  observeComposeWindows() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1 && (node as Element).querySelector) {
            // Check for compose windows and reply/forward message boxes
            const composeWindows = (node as Element).querySelectorAll(
              '[role="dialog"]'
            );
            composeWindows.forEach((window: Element) => {
              if (
                window.querySelector('[role="textbox"]') &&
                !window.querySelector(".va-helper-button")
              ) {
                this.addHelperButton(window);
              }
            });

            // Check for inline reply/forward message boxes
            const messageBoxes = (node as Element).querySelectorAll(
              '.editable[role="textbox"], [aria-label*="reply" i][role="textbox"], [aria-label*="forward" i][role="textbox"]'
            );
            messageBoxes.forEach((messageBox: Element) => {
              if (!messageBox.querySelector(".va-helper-message-button")) {
                this.addMessageBoxButton(messageBox);
              }
            });
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Also check existing compose windows and message boxes
    setTimeout(() => {
      const existingComposeWindows =
        document.querySelectorAll('[role="dialog"]');
      existingComposeWindows.forEach((window) => {
        if (
          window.querySelector('[role="textbox"]') &&
          !window.querySelector(".va-helper-button")
        ) {
          this.addHelperButton(window);
        }
      });

      // Check for existing message boxes
      const existingMessageBoxes = document.querySelectorAll(
        '.editable[role="textbox"], [aria-label*="reply" i][role="textbox"], [aria-label*="forward" i][role="textbox"]'
      );
      existingMessageBoxes.forEach((messageBox) => {
        if (!messageBox.querySelector(".va-helper-message-button")) {
          this.addMessageBoxButton(messageBox);
        }
      });
    }, 1000);
  }

  addHelperButton(composeWindow: Element) {
    const toolbar =
      composeWindow.querySelector('[role="toolbar"]') ||
      composeWindow.querySelector(".btA") ||
      composeWindow.querySelector(".aO");

    if (!toolbar) return;

    const button = document.createElement("button");
    button.className = "va-helper-button";
    button.innerHTML = "🤖 AI Assistant";
    button.style.cssText = `
      background: #1a73e8;
      color: white;
      border: none;
      padding: 6px 12px;
      border-radius: 4px;
      font-size: 13px;
      cursor: pointer;
      margin-left: 8px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    `;

    button.addEventListener("click", () => {
      // Open extension popup or trigger response generation
      chrome.runtime.sendMessage({ action: "openPopup" });
    });

    toolbar.appendChild(button);
  }

  addMessageBoxButton(messageBox: Element) {
    // Find the container that holds the message box
    const messageContainer =
      messageBox.closest('[role="region"]') ||
      messageBox.closest(".ii") ||
      messageBox.closest(".aO") ||
      messageBox.parentElement;

    if (!messageContainer) return;

    // Create a wrapper div for positioning
    const buttonWrapper = document.createElement("div");
    buttonWrapper.className = "va-helper-message-button-wrapper";
    buttonWrapper.style.cssText = `
      position: absolute;
      bottom: 8px;
      right: 8px;
      z-index: 1000;
    `;

    // Create the button with icon
    const button = document.createElement("button");
    button.className = "va-helper-message-button";
    button.innerHTML = "✨"; // Using sparkles emoji as icon
    button.title = "AI Email Assistant";
    button.style.cssText = `
      background: #1a73e8;
      color: white;
      border: none;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      font-size: 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
      transition: all 0.2s ease;
    `;

    button.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      alert("AI Email Assistant button clicked! 🤖");
    });

    button.addEventListener("mouseenter", () => {
      button.style.background = "#1557b0";
      button.style.transform = "scale(1.1)";
    });

    button.addEventListener("mouseleave", () => {
      button.style.background = "#1a73e8";
      button.style.transform = "scale(1)";
    });

    buttonWrapper.appendChild(button);

    // Set the message container to relative positioning if it's not already
    const containerStyle = window.getComputedStyle(messageContainer as Element);
    if (containerStyle.position === "static") {
      (messageContainer as HTMLElement).style.position = "relative";
    }

    messageContainer.appendChild(buttonWrapper);
  }
}

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => new GmailHelper());
} else {
  new GmailHelper();
}
