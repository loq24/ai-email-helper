import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ActionButtons from "../../../components/settings/ActionButtons";

describe("ActionButtons", () => {
  const mockFormData = {
    openaiKey: "test-api-key"
  };

  const defaultProps = {
    formData: mockFormData,
    onSave: vi.fn(),
    onTestConnection: vi.fn(),
    isTestingConnection: false
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("basic rendering", () => {
    it("renders the component without crashing", () => {
      render(<ActionButtons {...defaultProps} />);

      expect(screen.getByText("Test Connection")).toBeInTheDocument();
      expect(screen.getByText("Save Settings")).toBeInTheDocument();
    });

    it("renders both action buttons", () => {
      render(<ActionButtons {...defaultProps} />);

      const testButton = screen.getByRole("button", {
        name: /test connection/i
      });
      const saveButton = screen.getByRole("button", { name: /save settings/i });

      expect(testButton).toBeInTheDocument();
      expect(saveButton).toBeInTheDocument();
    });

    it("renders buttons with correct icons", () => {
      render(<ActionButtons {...defaultProps} />);

      expect(screen.getByText("🔍")).toBeInTheDocument();
      expect(screen.getByText("💾")).toBeInTheDocument();
    });

    it("applies correct container styling", () => {
      const { container } = render(<ActionButtons {...defaultProps} />);

      const buttonContainer = container.firstChild as HTMLElement;
      expect(buttonContainer).toHaveClass("flex", "gap-3");
    });
  });

  describe("test connection button", () => {
    it("calls onTestConnection callback when clicked", () => {
      const mockOnTestConnection = vi.fn();
      render(
        <ActionButtons
          {...defaultProps}
          onTestConnection={mockOnTestConnection}
        />
      );

      const testButton = screen.getByRole("button", {
        name: /test connection/i
      });
      fireEvent.click(testButton);

      expect(mockOnTestConnection).toHaveBeenCalledTimes(1);
    });

    it("is not disabled when isTestingConnection is false", () => {
      render(<ActionButtons {...defaultProps} isTestingConnection={false} />);

      const testButton = screen.getByRole("button", {
        name: /test connection/i
      });
      expect(testButton).not.toBeDisabled();
    });

    it("is disabled when isTestingConnection is true", () => {
      render(<ActionButtons {...defaultProps} isTestingConnection={true} />);

      const testButton = screen.getByRole("button", { name: /loading/i });
      expect(testButton).toBeDisabled();
    });

    it("shows loading state when isTestingConnection is true", () => {
      render(<ActionButtons {...defaultProps} isTestingConnection={true} />);

      expect(screen.getByText("Loading...")).toBeInTheDocument();
      expect(screen.getByText("⏳")).toBeInTheDocument();
      expect(screen.queryByText("Test Connection")).not.toBeInTheDocument();
      expect(screen.queryByText("🔍")).not.toBeInTheDocument();
    });

    it("shows default state when isTestingConnection is false", () => {
      render(<ActionButtons {...defaultProps} isTestingConnection={false} />);

      expect(screen.getByText("Test Connection")).toBeInTheDocument();
      expect(screen.getByText("🔍")).toBeInTheDocument();
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
      expect(screen.queryByText("⏳")).not.toBeInTheDocument();
    });

    it("does not call onTestConnection when disabled", () => {
      const mockOnTestConnection = vi.fn();
      render(
        <ActionButtons
          {...defaultProps}
          onTestConnection={mockOnTestConnection}
          isTestingConnection={true}
        />
      );

      const testButton = screen.getByRole("button", { name: /loading/i });
      fireEvent.click(testButton);

      expect(mockOnTestConnection).not.toHaveBeenCalled();
    });

    it("applies correct styling when enabled", () => {
      render(<ActionButtons {...defaultProps} isTestingConnection={false} />);

      const testButton = screen.getByRole("button", {
        name: /test connection/i
      });
      expect(testButton).toHaveClass(
        "flex-1",
        "py-3",
        "px-4",
        "rounded-lg",
        "font-medium",
        "text-sm",
        "transition-all",
        "duration-200",
        "border",
        "bg-gray-100",
        "hover:bg-gray-200",
        "text-gray-700",
        "border-gray-300",
        "hover:border-gray-400"
      );
    });

    it("applies correct styling when disabled/loading", () => {
      render(<ActionButtons {...defaultProps} isTestingConnection={true} />);

      const testButton = screen.getByRole("button", { name: /loading/i });
      expect(testButton).toHaveClass(
        "bg-gray-300",
        "text-gray-500",
        "border-gray-300",
        "cursor-not-allowed"
      );
    });
  });

  describe("save button", () => {
    it("calls onSave callback when clicked", () => {
      const mockOnSave = vi.fn();
      render(<ActionButtons {...defaultProps} onSave={mockOnSave} />);

      const saveButton = screen.getByRole("button", { name: /save settings/i });
      fireEvent.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledTimes(1);
    });

    it("can be clicked multiple times", () => {
      const mockOnSave = vi.fn();
      render(<ActionButtons {...defaultProps} onSave={mockOnSave} />);

      const saveButton = screen.getByRole("button", { name: /save settings/i });
      fireEvent.click(saveButton);
      fireEvent.click(saveButton);
      fireEvent.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledTimes(3);
    });

    it("has the correct ID attribute", () => {
      render(<ActionButtons {...defaultProps} />);

      const saveButton = screen.getByRole("button", { name: /save settings/i });
      expect(saveButton).toHaveAttribute("id", "save-button");
    });

    it("applies correct styling classes", () => {
      render(<ActionButtons {...defaultProps} />);

      const saveButton = screen.getByRole("button", { name: /save settings/i });
      expect(saveButton).toHaveClass(
        "flex-1",
        "bg-gradient-to-r",
        "from-blue-600",
        "to-indigo-600",
        "hover:from-blue-700",
        "hover:to-indigo-700",
        "text-white",
        "py-3",
        "px-4",
        "rounded-lg",
        "font-medium",
        "text-sm",
        "transition-all",
        "duration-200",
        "shadow-lg",
        "hover:shadow-xl"
      );
    });

    it("is always enabled regardless of testing connection state", () => {
      const { rerender } = render(
        <ActionButtons {...defaultProps} isTestingConnection={false} />
      );

      let saveButton = screen.getByRole("button", { name: /save settings/i });
      expect(saveButton).not.toBeDisabled();

      rerender(<ActionButtons {...defaultProps} isTestingConnection={true} />);

      saveButton = screen.getByRole("button", { name: /save settings/i });
      expect(saveButton).not.toBeDisabled();
    });
  });

  describe("button content and structure", () => {
    it("renders test connection button with correct content structure", () => {
      render(<ActionButtons {...defaultProps} />);

      const testButton = screen.getByRole("button", {
        name: /test connection/i
      });
      const contentSpan = testButton.querySelector("span");

      expect(contentSpan).toHaveClass(
        "flex",
        "items-center",
        "justify-center",
        "gap-2"
      );
      expect(testButton).toContainElement(screen.getByText("🔍"));
      expect(testButton).toContainElement(screen.getByText("Test Connection"));
    });

    it("renders save button with correct content structure", () => {
      render(<ActionButtons {...defaultProps} />);

      const saveButton = screen.getByRole("button", { name: /save settings/i });
      const contentSpan = saveButton.querySelector("span");

      expect(contentSpan).toHaveClass(
        "flex",
        "items-center",
        "justify-center",
        "gap-2"
      );
      expect(saveButton).toContainElement(screen.getByText("💾"));
      expect(saveButton).toContainElement(screen.getByText("Save Settings"));
    });

    it("renders loading button with correct content structure", () => {
      render(<ActionButtons {...defaultProps} isTestingConnection={true} />);

      const testButton = screen.getByRole("button", { name: /loading/i });
      const contentSpan = testButton.querySelector("span");

      expect(contentSpan).toHaveClass(
        "flex",
        "items-center",
        "justify-center",
        "gap-2"
      );
      expect(testButton).toContainElement(screen.getByText("⏳"));
      expect(testButton).toContainElement(screen.getByText("Loading..."));
    });
  });

  describe("accessibility", () => {
    it("has proper button roles", () => {
      render(<ActionButtons {...defaultProps} />);

      expect(
        screen.getByRole("button", { name: /test connection/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /save settings/i })
      ).toBeInTheDocument();
    });

    it("has accessible text content for test button in normal state", () => {
      render(<ActionButtons {...defaultProps} />);

      const testButton = screen.getByRole("button", {
        name: /test connection/i
      });
      expect(testButton).toHaveAccessibleName("🔍Test Connection");
    });

    it("has accessible text content for test button in loading state", () => {
      render(<ActionButtons {...defaultProps} isTestingConnection={true} />);

      const testButton = screen.getByRole("button", { name: /loading/i });
      expect(testButton).toHaveAccessibleName("⏳Loading...");
    });

    it("has accessible text content for save button", () => {
      render(<ActionButtons {...defaultProps} />);

      const saveButton = screen.getByRole("button", { name: /save settings/i });
      expect(saveButton).toHaveAccessibleName("💾Save Settings");
    });

    it("properly disables test button for screen readers when loading", () => {
      render(<ActionButtons {...defaultProps} isTestingConnection={true} />);

      const testButton = screen.getByRole("button", { name: /loading/i });
      expect(testButton).toHaveAttribute("disabled");
    });

    it("maintains focus behavior when not disabled", () => {
      render(<ActionButtons {...defaultProps} />);

      const testButton = screen.getByRole("button", {
        name: /test connection/i
      });
      const saveButton = screen.getByRole("button", { name: /save settings/i });

      testButton.focus();
      expect(document.activeElement).toBe(testButton);

      saveButton.focus();
      expect(document.activeElement).toBe(saveButton);
    });
  });

  describe("props handling", () => {
    it("handles formData prop correctly", () => {
      const customFormData = {
        openaiKey: "custom-api-key"
      };

      render(<ActionButtons {...defaultProps} formData={customFormData} />);

      // Component should render normally with custom form data
      expect(screen.getByText("Test Connection")).toBeInTheDocument();
      expect(screen.getByText("Save Settings")).toBeInTheDocument();
    });

    it("handles isTestingConnection prop changes", () => {
      const { rerender } = render(
        <ActionButtons {...defaultProps} isTestingConnection={false} />
      );

      expect(screen.getByText("Test Connection")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /test connection/i })
      ).not.toBeDisabled();

      rerender(<ActionButtons {...defaultProps} isTestingConnection={true} />);

      expect(screen.getByText("Loading...")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /loading/i })).toBeDisabled();
    });

    it("uses default value for isTestingConnection when not provided", () => {
      const propsWithoutTestingConnection = {
        formData: mockFormData,
        onSave: vi.fn(),
        onTestConnection: vi.fn()
      };

      render(<ActionButtons {...propsWithoutTestingConnection} />);

      const testButton = screen.getByRole("button", {
        name: /test connection/i
      });
      expect(testButton).not.toBeDisabled();
      expect(screen.getByText("Test Connection")).toBeInTheDocument();
    });
  });

  describe("edge cases", () => {
    it("handles undefined callbacks gracefully", () => {
      render(
        <ActionButtons
          formData={mockFormData}
          onSave={undefined as any}
          onTestConnection={undefined as any}
        />
      );

      const testButton = screen.getByRole("button", {
        name: /test connection/i
      });
      const saveButton = screen.getByRole("button", { name: /save settings/i });

      expect(() => {
        fireEvent.click(testButton);
        fireEvent.click(saveButton);
      }).not.toThrow();
    });

    it("handles rapid state changes", () => {
      const { rerender } = render(
        <ActionButtons {...defaultProps} isTestingConnection={false} />
      );

      // Rapidly change testing connection state
      rerender(<ActionButtons {...defaultProps} isTestingConnection={true} />);
      expect(screen.getByText("Loading...")).toBeInTheDocument();

      rerender(<ActionButtons {...defaultProps} isTestingConnection={false} />);
      expect(screen.getByText("Test Connection")).toBeInTheDocument();

      rerender(<ActionButtons {...defaultProps} isTestingConnection={true} />);
      expect(screen.getByText("Loading...")).toBeInTheDocument();
    });

    it("maintains consistent styling during state transitions", () => {
      const { rerender } = render(
        <ActionButtons {...defaultProps} isTestingConnection={false} />
      );

      let testButton = screen.getByRole("button", { name: /test connection/i });
      expect(testButton).toHaveClass("bg-gray-100", "text-gray-700");

      rerender(<ActionButtons {...defaultProps} isTestingConnection={true} />);

      testButton = screen.getByRole("button", { name: /loading/i });
      expect(testButton).toHaveClass("bg-gray-300", "text-gray-500");

      rerender(<ActionButtons {...defaultProps} isTestingConnection={false} />);

      testButton = screen.getByRole("button", { name: /test connection/i });
      expect(testButton).toHaveClass("bg-gray-100", "text-gray-700");
    });

    it("handles empty formData object", () => {
      const emptyFormData = { openaiKey: "" };

      expect(() => {
        render(<ActionButtons {...defaultProps} formData={emptyFormData} />);
      }).not.toThrow();

      expect(screen.getByText("Test Connection")).toBeInTheDocument();
      expect(screen.getByText("Save Settings")).toBeInTheDocument();
    });
  });

  describe("component isolation", () => {
    it("renders independently with minimal props", () => {
      const minimalProps = {
        formData: { openaiKey: "test" },
        onSave: vi.fn(),
        onTestConnection: vi.fn()
      };

      render(<ActionButtons {...minimalProps} />);

      expect(screen.getByText("Test Connection")).toBeInTheDocument();
      expect(screen.getByText("Save Settings")).toBeInTheDocument();
    });

    it("does not require external dependencies", () => {
      expect(() => {
        render(<ActionButtons {...defaultProps} />);
      }).not.toThrow();
    });

    it("maintains consistent rendering across multiple renders", () => {
      const { rerender } = render(<ActionButtons {...defaultProps} />);

      expect(screen.getByText("Test Connection")).toBeInTheDocument();
      expect(screen.getByText("Save Settings")).toBeInTheDocument();

      rerender(<ActionButtons {...defaultProps} />);

      expect(screen.getByText("Test Connection")).toBeInTheDocument();
      expect(screen.getByText("Save Settings")).toBeInTheDocument();
    });
  });
});
