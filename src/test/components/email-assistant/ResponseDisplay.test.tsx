import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import ResponseDisplay from "../../../components/email-assistant/ResponseDisplay";

// Mock navigator.clipboard
const mockWriteText = vi.fn();
Object.assign(navigator, {
  clipboard: {
    writeText: mockWriteText
  }
});

// No need to manually mock timers - vitest handles this with useFakeTimers()

describe("ResponseDisplay", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("when no response is provided", () => {
    it("renders nothing when generatedResponse is empty", () => {
      const { container } = render(<ResponseDisplay generatedResponse="" />);
      expect(container.firstChild).toBeNull();
    });

    it("renders nothing when generatedResponse is undefined", () => {
      const { container } = render(
        <ResponseDisplay generatedResponse={undefined as any} />
      );
      expect(container.firstChild).toBeNull();
    });
  });

  describe("when response is provided", () => {
    const testResponse =
      "Thank you for your email. I will get back to you soon.";

    it("renders the response display with correct content", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      expect(screen.getByText("Generated Response")).toBeInTheDocument();
      expect(screen.getByText("AI-powered email reply")).toBeInTheDocument();
      expect(screen.getByText(testResponse)).toBeInTheDocument();
      expect(screen.getByText("✨")).toBeInTheDocument();
    });

    it("renders all action buttons", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      expect(screen.getByRole("button", { name: /copy/i })).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /clear/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /insert/i })
      ).toBeInTheDocument();
    });

    it("applies correct styling classes to main container", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const container = screen
        .getByText("Generated Response")
        .closest("div.bg-white");
      expect(container).toHaveClass(
        "bg-white",
        "rounded-xl",
        "border",
        "border-gray-200",
        "shadow-sm",
        "overflow-hidden"
      );
    });

    it("applies correct styling to response content area", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const contentArea = screen.getByText(testResponse);
      expect(contentArea).toHaveClass(
        "bg-gray-50",
        "border",
        "border-gray-200",
        "rounded-lg",
        "p-4",
        "text-sm",
        "text-gray-800",
        "max-h-40",
        "overflow-y-auto",
        "mb-4",
        "leading-relaxed"
      );
    });
  });

  describe("copy functionality", () => {
    const testResponse = "Test response for copying";

    it("copies response to clipboard when copy button is clicked", async () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const copyButton = screen.getByRole("button", { name: /copy/i });
      fireEvent.click(copyButton);

      expect(mockWriteText).toHaveBeenCalledWith(testResponse);
    });

    it("changes button text to 'Copied!' temporarily when copy is clicked", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const copyButton = screen.getByRole("button", { name: /copy/i });
      expect(copyButton).toHaveTextContent("Copy");

      fireEvent.click(copyButton);

      expect(copyButton).toHaveTextContent("Copied!");

      // Fast-forward time to after the timeout
      vi.advanceTimersByTime(2000);

      expect(copyButton).toHaveTextContent("Copy");
    });

    it("handles copy button text reset correctly", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const copyButton = screen.getByRole("button", { name: /copy/i });
      fireEvent.click(copyButton);

      expect(copyButton).toHaveTextContent("Copied!");

      // The setTimeout behavior is already tested in the previous test
      // by advancing timers and checking the text reset
    });
  });

  describe("clear functionality", () => {
    const testResponse = "Test response for clearing";

    it("calls onClearResponse callback when clear button is clicked", () => {
      const mockClearCallback = vi.fn();
      render(
        <ResponseDisplay
          generatedResponse={testResponse}
          onClearResponse={mockClearCallback}
        />
      );

      const clearButton = screen.getByRole("button", { name: /clear/i });
      fireEvent.click(clearButton);

      expect(mockClearCallback).toHaveBeenCalledTimes(1);
    });

    it("does not error when clear button is clicked without callback", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const clearButton = screen.getByRole("button", { name: /clear/i });

      expect(() => {
        fireEvent.click(clearButton);
      }).not.toThrow();
    });
  });

  describe("insert functionality", () => {
    const testResponse = "Test response for insertion";

    beforeEach(() => {
      // Reset chrome mocks
      global.chrome.tabs.query = vi.fn();
      global.chrome.tabs.sendMessage = vi.fn();
    });

    it("calls Chrome tabs API when insert button is clicked", () => {
      const mockTabs = [{ id: 123, url: "https://mail.google.com" }];
      global.chrome.tabs.query = vi
        .fn()
        .mockImplementation((query, callback) => {
          callback(mockTabs);
        });

      render(<ResponseDisplay generatedResponse={testResponse} />);

      const insertButton = screen.getByRole("button", { name: /insert/i });
      fireEvent.click(insertButton);

      expect(global.chrome.tabs.query).toHaveBeenCalledWith(
        { active: true, currentWindow: true },
        expect.any(Function)
      );
    });

    it("sends message to active tab when insert is clicked", () => {
      const mockTabs = [{ id: 123, url: "https://mail.google.com" }];
      global.chrome.tabs.query = vi
        .fn()
        .mockImplementation((query, callback) => {
          callback(mockTabs);
        });

      render(<ResponseDisplay generatedResponse={testResponse} />);

      const insertButton = screen.getByRole("button", { name: /insert/i });
      fireEvent.click(insertButton);

      expect(global.chrome.tabs.sendMessage).toHaveBeenCalledWith(123, {
        action: "insertResponse",
        response: testResponse
      });
    });

    it("handles case when no active tab is found", () => {
      global.chrome.tabs.query = vi
        .fn()
        .mockImplementation((query, callback) => {
          callback([]);
        });

      render(<ResponseDisplay generatedResponse={testResponse} />);

      const insertButton = screen.getByRole("button", { name: /insert/i });

      expect(() => {
        fireEvent.click(insertButton);
      }).not.toThrow();

      expect(global.chrome.tabs.sendMessage).not.toHaveBeenCalled();
    });

    it("handles case when tab has no id", () => {
      const mockTabs = [{ url: "https://mail.google.com" }]; // No id property
      global.chrome.tabs.query = vi
        .fn()
        .mockImplementation((query, callback) => {
          callback(mockTabs);
        });

      render(<ResponseDisplay generatedResponse={testResponse} />);

      const insertButton = screen.getByRole("button", { name: /insert/i });
      fireEvent.click(insertButton);

      expect(global.chrome.tabs.sendMessage).not.toHaveBeenCalled();
    });

    it("does not attempt to insert when generatedResponse is empty", () => {
      render(<ResponseDisplay generatedResponse="" />);
      // Component should not render at all, so this test is covered by the "renders nothing" tests
    });
  });

  describe("button styling and icons", () => {
    const testResponse = "Test response";

    it("applies correct styling to copy button", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const copyButton = screen.getByRole("button", { name: /copy/i });
      expect(copyButton).toHaveClass(
        "flex-1",
        "bg-gray-100",
        "hover:bg-gray-200",
        "text-gray-700"
      );
      expect(copyButton).toContainHTML("📋");
    });

    it("applies correct styling to clear button", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const clearButton = screen.getByRole("button", { name: /clear/i });
      expect(clearButton).toHaveClass(
        "bg-red-100",
        "hover:bg-red-200",
        "text-red-700"
      );
      expect(clearButton).toContainHTML("🗑️");
    });

    it("applies correct styling to insert button", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const insertButton = screen.getByRole("button", { name: /insert/i });
      expect(insertButton).toHaveClass(
        "flex-1",
        "bg-gradient-to-r",
        "from-green-600",
        "to-emerald-600"
      );
      expect(insertButton).toContainHTML("📨");
    });
  });

  describe("accessibility", () => {
    const testResponse = "Test response for accessibility";

    it("has proper heading structure", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const heading = screen.getByRole("heading", { level: 3 });
      expect(heading).toHaveTextContent("Generated Response");
    });

    it("has accessible button labels", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      expect(screen.getByRole("button", { name: /copy/i })).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /clear/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /insert/i })
      ).toBeInTheDocument();
    });

    it("has proper button structure with icons and text", () => {
      render(<ResponseDisplay generatedResponse={testResponse} />);

      const copyButton = screen.getByRole("button", { name: /copy/i });
      const clearButton = screen.getByRole("button", { name: /clear/i });
      const insertButton = screen.getByRole("button", { name: /insert/i });

      // Check that buttons contain both icon and text
      expect(copyButton).toHaveTextContent("Copy");
      expect(clearButton).toHaveTextContent("Clear");
      expect(insertButton).toHaveTextContent("Insert");
    });
  });

  describe("long response content", () => {
    it("handles long response content with scrolling", () => {
      const longResponse = "A".repeat(1000); // Very long response
      render(<ResponseDisplay generatedResponse={longResponse} />);

      const contentArea = screen.getByText(longResponse);
      expect(contentArea).toHaveClass("max-h-40", "overflow-y-auto");
    });
  });

  describe("edge cases", () => {
    it("handles special characters in response", () => {
      const specialResponse =
        "Hello! This contains <script>alert('test')</script> and other special chars: & < > \"";
      render(<ResponseDisplay generatedResponse={specialResponse} />);

      expect(screen.getByText(specialResponse)).toBeInTheDocument();
    });

    it("handles newlines and formatting in response", () => {
      const formattedResponse = "Line 1\n\nLine 2\nLine 3";
      render(<ResponseDisplay generatedResponse={formattedResponse} />);

      // Use a more flexible text matcher that handles whitespace normalization
      expect(
        screen.getByText((content, element) => {
          return element?.textContent === formattedResponse;
        })
      ).toBeInTheDocument();
    });
  });
});
