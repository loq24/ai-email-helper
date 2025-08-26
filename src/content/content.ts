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

  addFloatingButton() {
    // Avoid duplicates
    if (document.querySelector(".va-helper-floating")) return;

    const button = document.createElement("button");
    button.className = "va-helper-floating";
    button.type = "button";
    button.setAttribute("aria-label", "AI Assistant");
    button.innerHTML = `🤖<span class="va-helper-tooltip">AI Assistant</span>`;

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
