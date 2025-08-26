// Background script for AI Email Helper
console.log("AI Email Helper background script loaded");

// Handle installation
chrome.runtime.onInstalled.addListener(() => {
  console.log("AI Email Helper installed");

  // Set default settings
  chrome.storage.sync.get(["openaiKey", "assistantId"], (result) => {
    if (!result.openaiKey) {
      chrome.storage.sync.set({
        openaiKey: "",
        assistantId: "",
        isEnabled: true
      });
    }
  });

  // Create context menu
  chrome.contextMenus.create({
    id: "generateResponse",
    title: "Generate AI Response",
    contexts: ["selection"],
    documentUrlPatterns: ["*://mail.google.com/*"]
  });
});

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "openPopup") {
    // Try to open the actual browser action popup (requires user gesture)
    try {
      chrome.action.openPopup(() => {
        if (chrome.runtime.lastError) {
          console.warn(
            "Failed to open action popup:",
            chrome.runtime.lastError.message
          );
          sendResponse({
            opened: false,
            error: chrome.runtime.lastError.message
          });
          return;
        }
        sendResponse({ opened: true });
      });
    } catch (e) {
      // Shouldn't happen under normal conditions, but guard anyway
      sendResponse({ opened: false, error: String(e) });
    }
    return true; // Keep message channel open for async response
  }

  if (request.action === "checkGmailTab") {
    // Check if current tab is Gmail
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const isGmail =
        tabs[0] && tabs[0].url && tabs[0].url.includes("mail.google.com");
      sendResponse({ isGmail });
    });
    return true; // Keep message channel open
  }

  if (request.action === "getSettings") {
    chrome.storage.sync.get(
      ["openaiKey", "assistantId", "isEnabled"],
      (result) => {
        sendResponse(result);
      }
    );
    return true;
  }

  if (request.action === "saveSettings") {
    chrome.storage.sync.set(request.settings, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});

// Handle tab updates to inject content script if needed
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (
    changeInfo.status === "complete" &&
    tab.url &&
    tab.url.includes("mail.google.com")
  ) {
    // Gmail tab loaded, ensure content script is injected
    chrome.scripting
      .executeScript({
        target: { tabId: tabId },
        files: ["content.js"]
      })
      .catch((err) => {
        // Content script might already be injected
        console.log("Content script injection skipped:", err.message);
      });
  }
});

// Context menu click handler
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "generateResponse" && tab?.id) {
    // Send message to content script to generate response for selected text
    chrome.tabs.sendMessage(tab.id, {
      action: "generateResponseForSelection",
      selectedText: info.selectionText
    });
  }
});

// Badge text management
function updateBadge(isConfigured: boolean) {
  if (isConfigured) {
    chrome.action.setBadgeText({ text: "✓" });
    chrome.action.setBadgeBackgroundColor({ color: "#10b981" });
  } else {
    chrome.action.setBadgeText({ text: "!" });
    chrome.action.setBadgeBackgroundColor({ color: "#ef4444" });
  }
}

// Check configuration on startup
chrome.storage.sync.get(["openaiKey", "assistantId"], (result) => {
  const isConfigured = result.openaiKey && result.assistantId;
  updateBadge(isConfigured);
});

// Listen for storage changes to update badge
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === "sync" && (changes.openaiKey || changes.assistantId)) {
    chrome.storage.sync.get(["openaiKey", "assistantId"], (result) => {
      const isConfigured = result.openaiKey && result.assistantId;
      updateBadge(isConfigured);
    });
  }
});
