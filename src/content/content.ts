// Content script for Gmail interaction
console.log("AI Email Helper content script loaded");

class GmailHelper {
  private isGmail: boolean;
  private ensureButtonsTimer: number | undefined;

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

    // Add dynamic hooks for reply/forward actions and editor focus
    this.setupReplyActionListeners();
    this.setupEditorFocusListener();

    // Periodically ensure buttons exist for any visible editors/toolbars
    this.ensureButtonsTimer = window.setInterval(() => {
      this.ensureButtonsForAllEditors();
      this.ensureButtonsForAllToolbars();
    }, 1500);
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
            // Check for compose windows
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

            // Also check for inline reply/forward editors (not in dialogs)
            const inlineEditors = (node as Element).querySelectorAll(
              '.Am.Al.editable[role="textbox"], .editable[role="textbox"], div[contenteditable="true"][role="textbox"], div[aria-label*="Message body" i][contenteditable="true"]'
            );
            inlineEditors.forEach((editor: Element) => {
              const sendArea = this.findNearestSendAreaFrom(editor);
              if (sendArea && !sendArea.querySelector(".va-helper-button")) {
                this.addButtonToToolbar(sendArea);
              }
            });

            // Finally, check any toolbars added that are in a compose/reply context
            const toolbars = (node as Element).querySelectorAll(
              '[role="toolbar"]'
            );
            toolbars.forEach((toolbar: Element) => {
              if (
                this.isToolbarInComposeContext(toolbar) &&
                !toolbar.querySelector(".va-helper-button")
              ) {
                this.addButtonToToolbar(toolbar);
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

    // Also check existing compose windows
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

      // And check existing inline editors on the page
      const existingInlineEditors = document.querySelectorAll(
        '.Am.Al.editable[role="textbox"], .editable[role="textbox"], div[contenteditable="true"][role="textbox"], div[aria-label*="Message body" i][contenteditable="true"]'
      );
      existingInlineEditors.forEach((editor) => {
        const sendArea = this.findNearestSendAreaFrom(editor as Element);
        if (sendArea && !sendArea.querySelector(".va-helper-button")) {
          this.addButtonToToolbar(sendArea);
        }
      });

      // And scan existing toolbars that belong to compose/reply areas
      const existingToolbars = document.querySelectorAll('[role="toolbar"]');
      existingToolbars.forEach((toolbar) => {
        if (
          this.isToolbarInComposeContext(toolbar as Element) &&
          !(toolbar as Element).querySelector(".va-helper-button")
        ) {
          this.addButtonToToolbar(toolbar as Element);
        }
      });
    }, 1000);
  }

  addHelperButton(composeWindow: Element) {
    const toolbars = composeWindow.querySelectorAll(
      '[role="toolbar"], .btA, .aO'
    );
    if (toolbars.length > 0) {
      const lastToolbar = toolbars[toolbars.length - 1] as Element;
      this.addButtonToToolbar(lastToolbar);
      return;
    }

    // Fallback: find and use the Send area container near this compose window
    const sendArea = this.findNearestSendAreaFrom(composeWindow);
    if (sendArea) {
      this.addButtonToToolbar(sendArea);
    }
  }

  addButtonToToolbar(toolbar: Element) {
    if (!toolbar || toolbar.querySelector(".va-helper-button")) return;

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
      try {
        chrome.runtime.sendMessage({ action: "openPopup" }, () => {
          void chrome.runtime.lastError;
        });
      } catch (e) {
        // Ignore
      }
    });

    toolbar.appendChild(button);
  }

  findNearestSendAreaFrom(element: Element): Element | null {
    // Looks upward for a container that includes the Gmail Send button, then
    // returns that button's parent container so we can append alongside it.
    const sendButtonSelector =
      '[role="button"][data-tooltip*="Send" i], [role="button"][aria-label*="Send" i]';
    let current: Element | null = element;
    let depth = 0;
    while (current && depth < 10) {
      const sendButton = current.querySelector(sendButtonSelector);
      if (sendButton && sendButton.parentElement) {
        return sendButton.parentElement as Element;
      }
      current = current.parentElement;
      depth++;
    }
    return null;
  }

  setupReplyActionListeners() {
    // Delegated listener to catch Reply / Reply all / Forward clicks
    document.addEventListener(
      "click",
      (event) => {
        const target = event.target as Element | null;
        if (!target) return;

        const actionButton = target.closest(
          '[role="button"][aria-label*="Reply" i],\
           [role="button"][aria-label*="Reply all" i],\
           [role="button"][aria-label*="Forward" i],\
           [aria-label*="Reply" i],\
           [data-tooltip*="Reply" i],\
           [data-tooltip*="Forward" i]'
        );

        if (actionButton) {
          // Allow Gmail to render the inline editor, then attach the button
          setTimeout(() => {
            const editors = document.querySelectorAll(
              '.Am.Al.editable[role="textbox"], .editable[role="textbox"], div[contenteditable="true"][role="textbox"]'
            );
            editors.forEach((editor) =>
              this.attachButtonForEditor(editor as Element)
            );
          }, 250);
        }
      },
      true
    );
  }

  setupEditorFocusListener() {
    // When any compose/reply editor gains focus, ensure the button is present
    document.addEventListener(
      "focusin",
      (event) => {
        const target = event.target as Element | null;
        if (!target) return;
        const isEditor = target.matches(
          '.Am.Al.editable[role="textbox"], .editable[role="textbox"], div[contenteditable="true"][role="textbox"], div[aria-label*="Message body" i][contenteditable="true"]'
        );
        if (isEditor) {
          this.attachButtonForEditor(target);
        }
      },
      true
    );
  }

  attachButtonForEditor(editor: Element) {
    // Prefer a nearby toolbar within the same compose container
    const toolbar = this.findToolbarForEditor(editor);
    if (toolbar) {
      this.addButtonToToolbar(toolbar);
      return;
    }

    // Fallback to send area near the editor
    const sendArea = this.findNearestSendAreaFrom(editor);
    if (sendArea) {
      this.addButtonToToolbar(sendArea);
    }
  }

  findToolbarForEditor(editor: Element): Element | null {
    // Search upwards for a container that includes a toolbar
    const toolbarSelector = '[role="toolbar"], .btA, .aO';
    let current: Element | null = editor;
    let depth = 0;
    while (current && depth < 8) {
      const toolbars = current.querySelectorAll(toolbarSelector);
      if (toolbars.length > 0) {
        return toolbars[toolbars.length - 1] as Element; // Use the last toolbar near the editor
      }
      current = current.parentElement;
      depth++;
    }
    return null;
  }

  isToolbarInComposeContext(toolbar: Element): boolean {
    // Heuristic: a compose/reply toolbar lives near a contenteditable textbox
    const editorSelector =
      '.Am.Al.editable[role="textbox"], .editable[role="textbox"], div[contenteditable="true"][role="textbox"], div[aria-label*="Message body" i][contenteditable="true"]';
    let current: Element | null = toolbar;
    let depth = 0;
    while (current && depth < 6) {
      if (current.querySelector(editorSelector)) return true;
      current = current.parentElement;
      depth++;
    }
    return false;
  }

  ensureButtonsForAllEditors() {
    const editors = document.querySelectorAll(
      '.Am.Al.editable[role="textbox"], .editable[role="textbox"], div[contenteditable="true"][role="textbox"], div[aria-label*="Message body" i][contenteditable="true"]'
    );
    editors.forEach((editor) => this.attachButtonForEditor(editor as Element));
  }

  ensureButtonsForAllToolbars() {
    const toolbars = document.querySelectorAll('[role="toolbar"], .btA, .aO');
    toolbars.forEach((toolbar) => {
      if (
        this.isToolbarInComposeContext(toolbar as Element) &&
        !(toolbar as Element).querySelector(".va-helper-button")
      ) {
        this.addButtonToToolbar(toolbar as Element);
      }
    });
  }
}

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => new GmailHelper());
} else {
  new GmailHelper();
}
