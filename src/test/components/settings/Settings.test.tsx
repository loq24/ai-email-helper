import {
  render,
  screen,
  fireEvent,
  waitFor,
  act
} from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import Settings from "../../../components/settings/Settings";
import { InstructionsData } from "../../../components/instructions/Instructions";

// Mock the child components
vi.mock("../../../components/settings/ApiKeyInput", () => ({
  default: ({
    value,
    onChange
  }: {
    value: string;
    onChange: (value: string) => void;
  }) => (
    <div data-testid="api-key-input">
      <input
        data-testid="api-key-input-field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="sk-proj-..."
      />
    </div>
  )
}));

vi.mock("../../../components/settings/ActionButtons", () => ({
  default: ({
    formData,
    onSave,
    onTestConnection,
    isTestingConnection
  }: {
    formData: { openaiKey: string };
    onSave: () => void;
    onTestConnection: () => void;
    isTestingConnection: boolean;
  }) => (
    <div data-testid="action-buttons">
      <button
        data-testid="test-connection-button"
        onClick={onTestConnection}
        disabled={isTestingConnection}
      >
        {isTestingConnection ? "Testing..." : "Test Connection"}
      </button>
      <button id="save-button" data-testid="save-button" onClick={onSave}>
        Save Settings
      </button>
    </div>
  )
}));

vi.mock("../../../components/settings/SetupGuide", () => ({
  default: () => <div data-testid="setup-guide">Setup Guide</div>
}));

// Mock fetch for API testing
global.fetch = vi.fn();

describe("Settings", () => {
  const mockInstructions: InstructionsData = {
    email: "Test email instructions",
    correction: "Test correction instructions"
  };

  const defaultProps = {
    settings: {
      openaiKey: "sk-proj-test123",
      instructions: mockInstructions
    },
    onSave: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe("basic rendering", () => {
    it("renders the component without crashing", () => {
      render(<Settings {...defaultProps} />);

      expect(screen.getByTestId("api-key-input")).toBeInTheDocument();
      expect(screen.getByTestId("action-buttons")).toBeInTheDocument();
      expect(screen.getByTestId("setup-guide")).toBeInTheDocument();
    });

    it("renders all child components", () => {
      render(<Settings {...defaultProps} />);

      expect(screen.getByTestId("api-key-input")).toBeInTheDocument();
      expect(screen.getByTestId("action-buttons")).toBeInTheDocument();
      expect(screen.getByTestId("setup-guide")).toBeInTheDocument();
    });

    it("applies correct container styling", () => {
      const { container } = render(<Settings {...defaultProps} />);

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass("space-y-6");
    });

    it("does not show connection status initially", () => {
      render(<Settings {...defaultProps} />);

      expect(
        screen.queryByText(/Connection successful/)
      ).not.toBeInTheDocument();
      expect(screen.queryByText(/Connection failed/)).not.toBeInTheDocument();
      expect(screen.queryByText(/successful/)).not.toBeInTheDocument();
      expect(screen.queryByText(/failed/)).not.toBeInTheDocument();
    });
  });

  describe("API key handling", () => {
    it("initializes with the provided API key", () => {
      render(<Settings {...defaultProps} />);

      const input = screen.getByTestId(
        "api-key-input-field"
      ) as HTMLInputElement;
      expect(input.value).toBe("sk-proj-test123");
    });

    it("updates form data when API key changes", () => {
      render(<Settings {...defaultProps} />);

      const input = screen.getByTestId("api-key-input-field");
      fireEvent.change(input, { target: { value: "sk-proj-newkey" } });

      expect((input as HTMLInputElement).value).toBe("sk-proj-newkey");
    });

    it("handles empty API key", () => {
      const propsWithEmptyKey = {
        ...defaultProps,
        settings: { ...defaultProps.settings, openaiKey: "" }
      };

      render(<Settings {...propsWithEmptyKey} />);

      const input = screen.getByTestId(
        "api-key-input-field"
      ) as HTMLInputElement;
      expect(input.value).toBe("");
    });

    it("maintains API key state across re-renders", () => {
      const { rerender } = render(<Settings {...defaultProps} />);

      const input = screen.getByTestId("api-key-input-field");
      fireEvent.change(input, { target: { value: "sk-proj-changed" } });

      rerender(<Settings {...defaultProps} />);

      expect((input as HTMLInputElement).value).toBe("sk-proj-changed");
    });
  });

  describe("save functionality", () => {
    it("calls onSave with updated settings when save button is clicked", () => {
      const mockOnSave = vi.fn();
      render(<Settings {...defaultProps} onSave={mockOnSave} />);

      const input = screen.getByTestId("api-key-input-field");
      fireEvent.change(input, { target: { value: "sk-proj-updated" } });

      const saveButton = screen.getByTestId("save-button");
      fireEvent.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledTimes(1);
      expect(mockOnSave).toHaveBeenCalledWith({
        openaiKey: "sk-proj-updated",
        instructions: mockInstructions
      });
    });

    it("preserves instructions when saving", () => {
      const mockOnSave = vi.fn();
      render(<Settings {...defaultProps} onSave={mockOnSave} />);

      const saveButton = screen.getByTestId("save-button");
      fireEvent.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledWith({
        openaiKey: "sk-proj-test123",
        instructions: mockInstructions
      });
    });

    it("shows visual feedback when save button is clicked", () => {
      render(<Settings {...defaultProps} />);

      const saveButton = screen.getByTestId("save-button");
      fireEvent.click(saveButton);

      expect(saveButton).toHaveTextContent("Saved!");
      expect(saveButton).toHaveClass("bg-green-600");
    });

    it("resets save button text and styling after timeout", () => {
      render(<Settings {...defaultProps} />);

      const saveButton = screen.getByTestId("save-button");
      fireEvent.click(saveButton);

      expect(saveButton).toHaveTextContent("Saved!");

      // Fast-forward time
      vi.advanceTimersByTime(2000);

      expect(saveButton).toHaveTextContent("Save Settings");
      expect(saveButton).not.toHaveClass("bg-green-600");
    });

    it("handles save button DOM manipulation edge cases", () => {
      render(<Settings {...defaultProps} />);

      const saveButton = screen.getByTestId("save-button");
      fireEvent.click(saveButton);

      // Remove the button from DOM before timeout (edge case)
      saveButton.remove();

      // Should not throw error when timeout executes
      expect(() => {
        vi.advanceTimersByTime(2000);
      }).not.toThrow();
    });
  });

  describe("connection testing", () => {
    it("shows error when testing connection with empty API key", () => {
      render(<Settings {...defaultProps} />);

      // Clear the API key input
      const input = screen.getByTestId("api-key-input-field");
      fireEvent.change(input, { target: { value: "" } });

      const testButton = screen.getByTestId("test-connection-button");
      fireEvent.click(testButton);

      // The error should appear immediately since it's synchronous
      expect(
        screen.getByText("Please enter your OpenAI API Key")
      ).toBeInTheDocument();

      const statusMessage = screen.getByText(
        "Please enter your OpenAI API Key"
      ).parentElement;
      expect(statusMessage).toHaveClass(
        "bg-red-50",
        "border-red-200",
        "text-red-800"
      );
    });

    it("shows loading state during connection test", () => {
      const mockFetch = vi
        .fn()
        .mockImplementation(
          () =>
            new Promise((resolve) =>
              setTimeout(() => resolve({ ok: true }), 100)
            )
        );
      global.fetch = mockFetch;

      render(<Settings {...defaultProps} />);

      const testButton = screen.getByTestId("test-connection-button");
      fireEvent.click(testButton);

      expect(testButton).toHaveTextContent("Testing...");
      expect(testButton).toBeDisabled();
    });

    it("calls fetch with correct parameters", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({})
      });
      global.fetch = mockFetch;

      render(<Settings {...defaultProps} />);

      const testButton = screen.getByTestId("test-connection-button");

      await act(async () => {
        fireEvent.click(testButton);
      });

      expect(mockFetch).toHaveBeenCalledWith(
        "https://api.openai.com/v1/models",
        {
          headers: {
            Authorization: "Bearer sk-proj-test123"
          }
        }
      );
    });

    it("uses updated API key for connection test", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({})
      });
      global.fetch = mockFetch;

      render(<Settings {...defaultProps} />);

      const input = screen.getByTestId("api-key-input-field");
      fireEvent.change(input, { target: { value: "sk-proj-newkey" } });

      const testButton = screen.getByTestId("test-connection-button");

      await act(async () => {
        fireEvent.click(testButton);
      });

      expect(mockFetch).toHaveBeenCalledWith(
        "https://api.openai.com/v1/models",
        {
          headers: {
            Authorization: "Bearer sk-proj-newkey"
          }
        }
      );
    });
  });

  describe("child component integration", () => {
    it("passes correct props to ApiKeyInput", () => {
      render(<Settings {...defaultProps} />);

      const input = screen.getByTestId(
        "api-key-input-field"
      ) as HTMLInputElement;
      expect(input.value).toBe("sk-proj-test123");

      // Test that onChange works
      fireEvent.change(input, { target: { value: "new-key" } });
      expect(input.value).toBe("new-key");
    });

    it("passes correct props to ActionButtons", () => {
      render(<Settings {...defaultProps} />);

      expect(screen.getByTestId("test-connection-button")).toBeInTheDocument();
      expect(screen.getByTestId("save-button")).toBeInTheDocument();
      expect(screen.getByTestId("test-connection-button")).not.toBeDisabled();
    });

    it("updates ActionButtons isTestingConnection state", () => {
      const mockFetch = vi
        .fn()
        .mockImplementation(
          () =>
            new Promise((resolve) =>
              setTimeout(() => resolve({ ok: true }), 100)
            )
        );
      global.fetch = mockFetch;

      render(<Settings {...defaultProps} />);

      const testButton = screen.getByTestId("test-connection-button");

      // Initially not disabled
      expect(testButton).not.toBeDisabled();
      expect(testButton).toHaveTextContent("Test Connection");

      fireEvent.click(testButton);

      // Should be disabled during testing
      expect(testButton).toBeDisabled();
      expect(testButton).toHaveTextContent("Testing...");
    });

    it("renders SetupGuide component", () => {
      render(<Settings {...defaultProps} />);

      expect(screen.getByTestId("setup-guide")).toBeInTheDocument();
    });
  });

  describe("status message display", () => {
    it("initially shows no status messages", () => {
      render(<Settings {...defaultProps} />);

      // Initially no status message
      expect(
        screen.queryByText(/Connection successful/)
      ).not.toBeInTheDocument();
      expect(screen.queryByText(/Connection failed/)).not.toBeInTheDocument();
      expect(
        screen.queryByText(/Please enter your OpenAI API Key/)
      ).not.toBeInTheDocument();
    });

    it("applies correct styling to error messages", () => {
      render(<Settings {...defaultProps} />);

      const input = screen.getByTestId("api-key-input-field");
      fireEvent.change(input, { target: { value: "" } });

      const testButton = screen.getByTestId("test-connection-button");
      fireEvent.click(testButton);

      const statusMessage = screen.getByText(
        /Please enter your OpenAI API Key/
      ).parentElement;
      expect(statusMessage).toHaveClass(
        "p-4",
        "rounded-lg",
        "border",
        "bg-red-50",
        "border-red-200",
        "text-red-800"
      );
    });
  });

  describe("edge cases and error handling", () => {
    it("handles rapid save button clicks", () => {
      const mockOnSave = vi.fn();
      render(<Settings {...defaultProps} onSave={mockOnSave} />);

      const saveButton = screen.getByTestId("save-button");
      fireEvent.click(saveButton);
      fireEvent.click(saveButton);
      fireEvent.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledTimes(3);
    });

    it("handles rapid connection test clicks", async () => {
      const mockFetch = vi.fn().mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  json: vi.fn().mockResolvedValue({})
                }),
              50
            )
          )
      );
      global.fetch = mockFetch;

      render(<Settings {...defaultProps} />);

      const testButton = screen.getByTestId("test-connection-button");

      // First click should execute
      await act(async () => {
        fireEvent.click(testButton);
      });
      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(testButton).toBeDisabled();

      // Subsequent clicks should be ignored due to disabled state
      fireEvent.click(testButton);
      fireEvent.click(testButton);

      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it("calls fetch when connection test is initiated", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue({ error: { message: "API Error" } })
      });
      global.fetch = mockFetch;

      render(<Settings {...defaultProps} />);

      const testButton = screen.getByTestId("test-connection-button");

      await act(async () => {
        fireEvent.click(testButton);
      });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith(
        "https://api.openai.com/v1/models",
        {
          headers: {
            Authorization: "Bearer sk-proj-test123"
          }
        }
      );
    });

    it("handles settings prop changes", () => {
      const { rerender } = render(<Settings {...defaultProps} />);

      const input = screen.getByTestId(
        "api-key-input-field"
      ) as HTMLInputElement;
      expect(input.value).toBe("sk-proj-test123");

      const newProps = {
        ...defaultProps,
        settings: {
          ...defaultProps.settings,
          openaiKey: "sk-proj-newkey"
        }
      };

      rerender(<Settings {...newProps} />);

      // Component state should not change when props change (controlled by internal state)
      expect(input.value).toBe("sk-proj-test123");
    });

    it("handles missing save button gracefully", () => {
      render(<Settings {...defaultProps} />);

      // Remove the save button ID to simulate missing element
      const saveButton = screen.getByTestId("save-button");
      saveButton.removeAttribute("id");

      expect(() => {
        fireEvent.click(saveButton);
      }).not.toThrow();
    });
  });

  describe("component state management", () => {
    it("maintains independent form state", () => {
      render(<Settings {...defaultProps} />);

      const input = screen.getByTestId("api-key-input-field");
      fireEvent.change(input, { target: { value: "sk-proj-modified" } });

      expect((input as HTMLInputElement).value).toBe("sk-proj-modified");

      // Original settings should not be affected
      expect(defaultProps.settings.openaiKey).toBe("sk-proj-test123");
    });

    it("clears previous error when starting new test", async () => {
      render(<Settings {...defaultProps} />);

      // First, create an error state
      const input = screen.getByTestId("api-key-input-field");
      fireEvent.change(input, { target: { value: "" } });

      const testButton = screen.getByTestId("test-connection-button");
      fireEvent.click(testButton);

      expect(
        screen.getByText(/Please enter your OpenAI API Key/)
      ).toBeInTheDocument();

      // Now add API key and test again
      fireEvent.change(input, { target: { value: "sk-proj-test" } });

      const mockFetch = vi.fn().mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  json: vi.fn().mockResolvedValue({})
                }),
              50
            )
          )
      );
      global.fetch = mockFetch;

      await act(async () => {
        fireEvent.click(testButton);
      });

      // During the test, previous error status should be cleared
      expect(
        screen.queryByText(/Please enter your OpenAI API Key/)
      ).not.toBeInTheDocument();
      expect(testButton).toBeDisabled(); // Should be in testing state
    });

    it("maintains testing state correctly", () => {
      const mockFetch = vi
        .fn()
        .mockImplementation(
          () =>
            new Promise((resolve) =>
              setTimeout(() => resolve({ ok: true }), 50)
            )
        );
      global.fetch = mockFetch;

      render(<Settings {...defaultProps} />);

      const testButton = screen.getByTestId("test-connection-button");

      expect(testButton).not.toBeDisabled();

      fireEvent.click(testButton);

      expect(testButton).toBeDisabled();
      expect(testButton).toHaveTextContent("Testing...");
    });
  });
});
