import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ApiKeyInput from "../../../components/settings/ApiKeyInput";

describe("ApiKeyInput", () => {
  const defaultProps = {
    value: "",
    onChange: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("basic rendering", () => {
    it("renders the component without crashing", () => {
      render(<ApiKeyInput {...defaultProps} />);

      expect(screen.getByText("OpenAI API Key")).toBeInTheDocument();
      expect(
        screen.getByText("Your personal API key for OpenAI")
      ).toBeInTheDocument();
    });

    it("renders all main UI elements", () => {
      render(<ApiKeyInput {...defaultProps} />);

      // Header section
      expect(screen.getByText("🔑")).toBeInTheDocument();
      expect(screen.getByText("OpenAI API Key")).toBeInTheDocument();
      expect(
        screen.getByText("Your personal API key for OpenAI")
      ).toBeInTheDocument();

      // Input field
      expect(screen.getByPlaceholderText("sk-proj-...")).toBeInTheDocument();

      // Toggle button
      expect(screen.getByRole("button")).toBeInTheDocument();

      // Footer section
      expect(screen.getByText("📋")).toBeInTheDocument();
      expect(screen.getByText("Get your API key from")).toBeInTheDocument();
      expect(screen.getByText("OpenAI Platform")).toBeInTheDocument();
    });

    it("applies correct container styling", () => {
      const { container } = render(<ApiKeyInput {...defaultProps} />);

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass(
        "bg-white",
        "rounded-xl",
        "border",
        "border-gray-200",
        "p-5",
        "shadow-sm"
      );
    });

    it("renders with correct header structure and styling", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const iconContainer = screen.getByText("🔑").parentElement;
      expect(iconContainer).toHaveClass(
        "w-8",
        "h-8",
        "bg-blue-100",
        "rounded-lg",
        "flex",
        "items-center",
        "justify-center"
      );

      const title = screen.getByText("OpenAI API Key");
      expect(title).toHaveClass("font-semibold", "text-gray-900");

      const subtitle = screen.getByText("Your personal API key for OpenAI");
      expect(subtitle).toHaveClass("text-xs", "text-gray-500");
    });
  });

  describe("input functionality", () => {
    it("displays the provided value", () => {
      const testValue = "sk-proj-test123";
      render(<ApiKeyInput value={testValue} onChange={vi.fn()} />);

      const input = screen.getByPlaceholderText(
        "sk-proj-..."
      ) as HTMLInputElement;
      expect(input.value).toBe(testValue);
    });

    it("calls onChange callback when input value changes", () => {
      const mockOnChange = vi.fn();
      render(<ApiKeyInput {...defaultProps} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText("sk-proj-...");
      const newValue = "sk-proj-new-key";

      fireEvent.change(input, { target: { value: newValue } });

      expect(mockOnChange).toHaveBeenCalledTimes(1);
      expect(mockOnChange).toHaveBeenCalledWith(newValue);
    });

    it("handles multiple input changes", () => {
      const mockOnChange = vi.fn();
      render(<ApiKeyInput {...defaultProps} onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText("sk-proj-...");

      fireEvent.change(input, { target: { value: "first" } });
      fireEvent.change(input, { target: { value: "second" } });
      fireEvent.change(input, { target: { value: "third" } });

      expect(mockOnChange).toHaveBeenCalledTimes(3);
      expect(mockOnChange).toHaveBeenNthCalledWith(1, "first");
      expect(mockOnChange).toHaveBeenNthCalledWith(2, "second");
      expect(mockOnChange).toHaveBeenNthCalledWith(3, "third");
    });

    it("handles empty string input", () => {
      const mockOnChange = vi.fn();
      render(<ApiKeyInput value="some-value" onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText("sk-proj-...");
      fireEvent.change(input, { target: { value: "" } });

      expect(mockOnChange).toHaveBeenCalledWith("");
    });

    it("applies correct input styling", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const input = screen.getByPlaceholderText("sk-proj-...");
      expect(input).toHaveClass(
        "w-full",
        "px-4",
        "py-3",
        "border",
        "border-gray-300",
        "rounded-lg",
        "focus:outline-none",
        "focus:ring-2",
        "focus:ring-blue-500",
        "focus:border-transparent",
        "text-sm",
        "bg-gray-50",
        "focus:bg-white",
        "transition-colors"
      );
    });

    it("has correct input attributes", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const input = screen.getByPlaceholderText("sk-proj-...");
      expect(input).toHaveAttribute("name", "openaiKey");
      expect(input).toHaveAttribute("placeholder", "sk-proj-...");
    });
  });

  describe("password visibility toggle", () => {
    it("starts with password type (hidden) by default", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const input = screen.getByPlaceholderText(
        "sk-proj-..."
      ) as HTMLInputElement;
      expect(input.type).toBe("password");
      expect(screen.getByText("👁️")).toBeInTheDocument();
      expect(screen.queryByText("🙈")).not.toBeInTheDocument();
    });

    it("toggles to text type when toggle button is clicked", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const toggleButton = screen.getByRole("button");
      const input = screen.getByPlaceholderText(
        "sk-proj-..."
      ) as HTMLInputElement;

      expect(input.type).toBe("password");

      fireEvent.click(toggleButton);

      expect(input.type).toBe("text");
      expect(screen.getByText("🙈")).toBeInTheDocument();
      expect(screen.queryByText("👁️")).not.toBeInTheDocument();
    });

    it("toggles back to password type when clicked again", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const toggleButton = screen.getByRole("button");
      const input = screen.getByPlaceholderText(
        "sk-proj-..."
      ) as HTMLInputElement;

      // Click to show
      fireEvent.click(toggleButton);
      expect(input.type).toBe("text");

      // Click to hide
      fireEvent.click(toggleButton);
      expect(input.type).toBe("password");
      expect(screen.getByText("👁️")).toBeInTheDocument();
      expect(screen.queryByText("🙈")).not.toBeInTheDocument();
    });

    it("can be toggled multiple times", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const toggleButton = screen.getByRole("button");
      const input = screen.getByPlaceholderText(
        "sk-proj-..."
      ) as HTMLInputElement;

      // Multiple toggles
      fireEvent.click(toggleButton); // show
      expect(input.type).toBe("text");

      fireEvent.click(toggleButton); // hide
      expect(input.type).toBe("password");

      fireEvent.click(toggleButton); // show
      expect(input.type).toBe("text");

      fireEvent.click(toggleButton); // hide
      expect(input.type).toBe("password");
    });

    it("applies correct toggle button styling", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const toggleButton = screen.getByRole("button");
      expect(toggleButton).toHaveClass(
        "absolute",
        "right-3",
        "top-1/2",
        "-translate-y-1/2",
        "text-gray-400",
        "hover:text-gray-600",
        "transition-colors"
      );
    });

    it("maintains input value when toggling visibility", () => {
      const testValue = "sk-proj-test123";
      render(<ApiKeyInput value={testValue} onChange={vi.fn()} />);

      const input = screen.getByPlaceholderText(
        "sk-proj-..."
      ) as HTMLInputElement;
      const toggleButton = screen.getByRole("button");

      expect(input.value).toBe(testValue);

      fireEvent.click(toggleButton);
      expect(input.value).toBe(testValue);

      fireEvent.click(toggleButton);
      expect(input.value).toBe(testValue);
    });
  });

  describe("external link", () => {
    it("renders the OpenAI Platform link with correct attributes", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const link = screen.getByRole("link", { name: "OpenAI Platform" });
      expect(link).toHaveAttribute(
        "href",
        "https://platform.openai.com/api-keys"
      );
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("applies correct link styling", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const link = screen.getByRole("link", { name: "OpenAI Platform" });
      expect(link).toHaveClass(
        "text-blue-600",
        "hover:text-blue-800",
        "font-medium",
        "underline",
        "decoration-dotted"
      );
    });

    it("renders the complete footer text with proper structure", () => {
      render(<ApiKeyInput {...defaultProps} />);

      expect(screen.getByText("📋")).toBeInTheDocument();
      expect(screen.getByText("Get your API key from")).toBeInTheDocument();

      // Find the paragraph element that contains the footer text
      const footerText = screen.getByText("Get your API key from").closest("p");
      expect(footerText).toHaveClass(
        "text-xs",
        "text-gray-500",
        "mt-2",
        "flex",
        "items-center",
        "gap-1"
      );
    });
  });

  describe("accessibility", () => {
    it("has proper input role and accessibility", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const input = screen.getByPlaceholderText("sk-proj-...");
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute("name", "openaiKey");
    });

    it("has proper button role for toggle", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const toggleButton = screen.getByRole("button");
      expect(toggleButton).toHaveAttribute("type", "button");
    });

    it("has proper link accessibility", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const link = screen.getByRole("link", { name: "OpenAI Platform" });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("has proper heading structure", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const heading = screen.getByRole("heading", { level: 3 });
      expect(heading).toHaveTextContent("OpenAI API Key");
    });

    it("maintains focus behavior", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const input = screen.getByPlaceholderText("sk-proj-...");
      const toggleButton = screen.getByRole("button");

      input.focus();
      expect(document.activeElement).toBe(input);

      toggleButton.focus();
      expect(document.activeElement).toBe(toggleButton);
    });

    it("provides meaningful accessible text", () => {
      render(<ApiKeyInput {...defaultProps} />);

      // Check that all text content is accessible
      expect(screen.getByText("OpenAI API Key")).toBeInTheDocument();
      expect(
        screen.getByText("Your personal API key for OpenAI")
      ).toBeInTheDocument();
      expect(screen.getByText("Get your API key from")).toBeInTheDocument();
      expect(screen.getByText("OpenAI Platform")).toBeInTheDocument();
    });
  });

  describe("component state management", () => {
    it("manages internal show/hide state independently", () => {
      const { rerender } = render(<ApiKeyInput {...defaultProps} />);

      const toggleButton = screen.getByRole("button");
      const input = screen.getByPlaceholderText(
        "sk-proj-..."
      ) as HTMLInputElement;

      // Initial state
      expect(input.type).toBe("password");

      // Toggle to show
      fireEvent.click(toggleButton);
      expect(input.type).toBe("text");

      // Rerender with same props - state should be preserved
      rerender(<ApiKeyInput {...defaultProps} />);
      expect(input.type).toBe("text");
    });

    it("updates display when value prop changes", () => {
      const { rerender } = render(
        <ApiKeyInput value="initial" onChange={vi.fn()} />
      );

      const input = screen.getByPlaceholderText(
        "sk-proj-..."
      ) as HTMLInputElement;
      expect(input.value).toBe("initial");

      rerender(<ApiKeyInput value="updated" onChange={vi.fn()} />);
      expect(input.value).toBe("updated");
    });

    it("calls new onChange callback when prop changes", () => {
      const firstCallback = vi.fn();
      const secondCallback = vi.fn();

      const { rerender } = render(
        <ApiKeyInput value="" onChange={firstCallback} />
      );

      const input = screen.getByPlaceholderText("sk-proj-...");
      fireEvent.change(input, { target: { value: "test" } });
      expect(firstCallback).toHaveBeenCalledWith("test");

      rerender(<ApiKeyInput value="" onChange={secondCallback} />);
      fireEvent.change(input, { target: { value: "test2" } });
      expect(secondCallback).toHaveBeenCalledWith("test2");
    });
  });

  describe("edge cases and error handling", () => {
    it("handles null onChange callback gracefully", () => {
      // Test that the component renders even with null callback (but won't call it)
      expect(() => {
        render(<ApiKeyInput value="" onChange={null as any} />);
      }).not.toThrow();

      expect(screen.getByPlaceholderText("sk-proj-...")).toBeInTheDocument();
    });

    it("handles very long input values", () => {
      const longValue = "sk-proj-" + "a".repeat(1000);
      render(<ApiKeyInput value={longValue} onChange={vi.fn()} />);

      const input = screen.getByPlaceholderText(
        "sk-proj-..."
      ) as HTMLInputElement;
      expect(input.value).toBe(longValue);
    });

    it("handles special characters in input", () => {
      const specialValue = "sk-proj-test!@#$%^&*()_+-=[]{}|;:,.<>?";
      const mockOnChange = vi.fn();
      render(<ApiKeyInput value="" onChange={mockOnChange} />);

      const input = screen.getByPlaceholderText("sk-proj-...");
      fireEvent.change(input, { target: { value: specialValue } });

      expect(mockOnChange).toHaveBeenCalledWith(specialValue);
    });

    it("handles rapid toggle button clicks", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const toggleButton = screen.getByRole("button");
      const input = screen.getByPlaceholderText(
        "sk-proj-..."
      ) as HTMLInputElement;

      // Rapid clicks
      fireEvent.click(toggleButton);
      fireEvent.click(toggleButton);
      fireEvent.click(toggleButton);
      fireEvent.click(toggleButton);

      // Should end up in password mode (even number of clicks)
      expect(input.type).toBe("password");
    });

    it("handles input focus and blur events", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const input = screen.getByPlaceholderText("sk-proj-...");

      input.focus();
      expect(document.activeElement).toBe(input);

      input.blur();
      expect(document.activeElement).not.toBe(input);
    });
  });

  describe("component isolation", () => {
    it("renders independently with minimal props", () => {
      render(<ApiKeyInput value="" onChange={vi.fn()} />);

      expect(screen.getByText("OpenAI API Key")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("sk-proj-...")).toBeInTheDocument();
    });

    it("does not require external dependencies", () => {
      expect(() => {
        render(<ApiKeyInput {...defaultProps} />);
      }).not.toThrow();
    });

    it("maintains consistent rendering across multiple renders", () => {
      const { rerender } = render(<ApiKeyInput {...defaultProps} />);

      expect(screen.getByText("OpenAI API Key")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("sk-proj-...")).toBeInTheDocument();

      rerender(<ApiKeyInput {...defaultProps} />);

      expect(screen.getByText("OpenAI API Key")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("sk-proj-...")).toBeInTheDocument();
    });

    it("handles prop changes gracefully", () => {
      const { rerender } = render(
        <ApiKeyInput value="initial" onChange={vi.fn()} />
      );

      expect(screen.getByDisplayValue("initial")).toBeInTheDocument();

      rerender(<ApiKeyInput value="changed" onChange={vi.fn()} />);

      expect(screen.getByDisplayValue("changed")).toBeInTheDocument();
      expect(screen.queryByDisplayValue("initial")).not.toBeInTheDocument();
    });
  });

  describe("visual design elements", () => {
    it("displays the correct icon in header", () => {
      render(<ApiKeyInput {...defaultProps} />);

      const keyIcon = screen.getByText("🔑");
      expect(keyIcon).toBeInTheDocument();
      expect(keyIcon).toHaveClass("text-blue-600", "text-sm");
    });

    it("displays the correct icon in footer", () => {
      render(<ApiKeyInput {...defaultProps} />);

      expect(screen.getByText("📋")).toBeInTheDocument();
    });

    it("shows correct visibility icons", () => {
      render(<ApiKeyInput {...defaultProps} />);

      // Initially shows eye icon (to show password)
      expect(screen.getByText("👁️")).toBeInTheDocument();

      // After clicking, shows hide icon
      const toggleButton = screen.getByRole("button");
      fireEvent.click(toggleButton);
      expect(screen.getByText("🙈")).toBeInTheDocument();
    });

    it("applies correct color scheme", () => {
      render(<ApiKeyInput {...defaultProps} />);

      // Check blue color scheme for header
      const iconContainer = screen.getByText("🔑").parentElement;
      expect(iconContainer).toHaveClass("bg-blue-100");

      const keyIcon = screen.getByText("🔑");
      expect(keyIcon).toHaveClass("text-blue-600");

      // Check gray color scheme for text
      const subtitle = screen.getByText("Your personal API key for OpenAI");
      expect(subtitle).toHaveClass("text-gray-500");

      // Check link color scheme
      const link = screen.getByRole("link", { name: "OpenAI Platform" });
      expect(link).toHaveClass("text-blue-600", "hover:text-blue-800");
    });
  });
});
