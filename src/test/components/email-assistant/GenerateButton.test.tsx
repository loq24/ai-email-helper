import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import GenerateButton from "../../../components/email-assistant/GenerateButton";

describe("GenerateButton", () => {
  const defaultProps = {
    onClick: vi.fn(),
    isGenerating: false,
    isDisabled: false
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("basic rendering", () => {
    it("renders the generate button with default text", () => {
      render(<GenerateButton {...defaultProps} />);

      expect(screen.getByRole("button")).toBeInTheDocument();
      expect(screen.getByText("Generate AI Response")).toBeInTheDocument();
      expect(screen.getByText("✨")).toBeInTheDocument();
    });

    it("renders as a button element", () => {
      render(<GenerateButton {...defaultProps} />);

      const button = screen.getByRole("button");
      expect(button.tagName).toBe("BUTTON");
    });

    it("applies full width styling", () => {
      render(<GenerateButton {...defaultProps} />);

      const button = screen.getByRole("button");
      expect(button).toHaveClass("w-full");
    });
  });

  describe("click functionality", () => {
    it("calls onClick callback when clicked", () => {
      const mockOnClick = vi.fn();
      render(<GenerateButton {...defaultProps} onClick={mockOnClick} />);

      const button = screen.getByRole("button");
      fireEvent.click(button);

      expect(mockOnClick).toHaveBeenCalledTimes(1);
    });

    it("does not call onClick when disabled", () => {
      const mockOnClick = vi.fn();
      render(
        <GenerateButton
          {...defaultProps}
          onClick={mockOnClick}
          isDisabled={true}
        />
      );

      const button = screen.getByRole("button");
      fireEvent.click(button);

      expect(mockOnClick).not.toHaveBeenCalled();
    });

    it("can be clicked multiple times when not disabled", () => {
      const mockOnClick = vi.fn();
      render(<GenerateButton {...defaultProps} onClick={mockOnClick} />);

      const button = screen.getByRole("button");
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);

      expect(mockOnClick).toHaveBeenCalledTimes(3);
    });
  });

  describe("disabled state", () => {
    it("is disabled when isDisabled is true", () => {
      render(<GenerateButton {...defaultProps} isDisabled={true} />);

      const button = screen.getByRole("button");
      expect(button).toBeDisabled();
    });

    it("is not disabled when isDisabled is false", () => {
      render(<GenerateButton {...defaultProps} isDisabled={false} />);

      const button = screen.getByRole("button");
      expect(button).not.toBeDisabled();
    });

    it("applies disabled styling when disabled", () => {
      render(<GenerateButton {...defaultProps} isDisabled={true} />);

      const button = screen.getByRole("button");
      expect(button).toHaveClass(
        "bg-gray-100",
        "text-gray-400",
        "cursor-not-allowed"
      );
    });

    it("applies active styling when not disabled", () => {
      render(<GenerateButton {...defaultProps} isDisabled={false} />);

      const button = screen.getByRole("button");
      expect(button).toHaveClass(
        "bg-gradient-to-r",
        "from-blue-600",
        "to-indigo-600",
        "text-white"
      );
    });
  });

  describe("generating state", () => {
    it("shows generating text when isGenerating is true", () => {
      render(<GenerateButton {...defaultProps} isGenerating={true} />);

      expect(screen.getByText("Generating Response...")).toBeInTheDocument();
      expect(
        screen.queryByText("Generate AI Response")
      ).not.toBeInTheDocument();
      expect(screen.queryByText("✨")).not.toBeInTheDocument();
    });

    it("shows default text when isGenerating is false", () => {
      render(<GenerateButton {...defaultProps} isGenerating={false} />);

      expect(screen.getByText("Generate AI Response")).toBeInTheDocument();
      expect(screen.getByText("✨")).toBeInTheDocument();
      expect(
        screen.queryByText("Generating Response...")
      ).not.toBeInTheDocument();
    });

    it("shows loading spinner when generating", () => {
      render(<GenerateButton {...defaultProps} isGenerating={true} />);

      const spinner = screen.getByRole("button").querySelector(".animate-spin");
      expect(spinner).toBeInTheDocument();
      expect(spinner).toHaveClass(
        "w-4",
        "h-4",
        "border-2",
        "border-white/30",
        "border-t-white",
        "rounded-full",
        "animate-spin"
      );
    });

    it("does not show loading spinner when not generating", () => {
      render(<GenerateButton {...defaultProps} isGenerating={false} />);

      const spinner = screen.getByRole("button").querySelector(".animate-spin");
      expect(spinner).not.toBeInTheDocument();
    });

    it("can be clicked while generating if not disabled", () => {
      const mockOnClick = vi.fn();
      render(
        <GenerateButton
          {...defaultProps}
          onClick={mockOnClick}
          isGenerating={true}
          isDisabled={false}
        />
      );

      const button = screen.getByRole("button");
      fireEvent.click(button);

      expect(mockOnClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("styling classes", () => {
    it("applies base styling classes", () => {
      render(<GenerateButton {...defaultProps} />);

      const button = screen.getByRole("button");
      expect(button).toHaveClass(
        "w-full",
        "py-4",
        "px-6",
        "rounded-xl",
        "font-semibold",
        "text-sm",
        "transition-all",
        "duration-200"
      );
    });

    it("applies hover and transform classes when enabled", () => {
      render(<GenerateButton {...defaultProps} isDisabled={false} />);

      const button = screen.getByRole("button");
      expect(button).toHaveClass(
        "hover:from-blue-700",
        "hover:to-indigo-700",
        "shadow-lg",
        "hover:shadow-xl",
        "transform",
        "hover:-translate-y-0.5"
      );
    });

    it("does not apply hover classes when disabled", () => {
      render(<GenerateButton {...defaultProps} isDisabled={true} />);

      const button = screen.getByRole("button");
      expect(button).not.toHaveClass("hover:from-blue-700");
      expect(button).not.toHaveClass("hover:shadow-xl");
      expect(button).not.toHaveClass("transform");
    });

    it("applies correct content container styling", () => {
      render(<GenerateButton {...defaultProps} />);

      const contentSpan = screen
        .getByText("Generate AI Response")
        .closest("span");
      expect(contentSpan).toHaveClass(
        "flex",
        "items-center",
        "justify-center",
        "gap-3"
      );
    });
  });

  describe("combined states", () => {
    it("handles disabled and generating states together", () => {
      render(
        <GenerateButton
          {...defaultProps}
          isDisabled={true}
          isGenerating={true}
        />
      );

      const button = screen.getByRole("button");
      expect(button).toBeDisabled();
      expect(button).toHaveClass("bg-gray-100", "text-gray-400");
      expect(screen.getByText("Generating Response...")).toBeInTheDocument();
    });

    it("handles enabled and generating states together", () => {
      render(
        <GenerateButton
          {...defaultProps}
          isDisabled={false}
          isGenerating={true}
        />
      );

      const button = screen.getByRole("button");
      expect(button).not.toBeDisabled();
      expect(button).toHaveClass("bg-gradient-to-r", "text-white");
      expect(screen.getByText("Generating Response...")).toBeInTheDocument();
    });

    it("prioritizes disabled styling over active styling", () => {
      render(
        <GenerateButton
          {...defaultProps}
          isDisabled={true}
          isGenerating={false}
        />
      );

      const button = screen.getByRole("button");
      expect(button).toHaveClass("bg-gray-100", "text-gray-400");
      expect(button).not.toHaveClass("bg-gradient-to-r", "text-white");
    });
  });

  describe("accessibility", () => {
    it("has proper button role", () => {
      render(<GenerateButton {...defaultProps} />);

      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("has accessible text content", () => {
      render(<GenerateButton {...defaultProps} />);

      const button = screen.getByRole("button");
      expect(button).toHaveAccessibleName("✨Generate AI Response");
    });

    it("has accessible text content when generating", () => {
      render(<GenerateButton {...defaultProps} isGenerating={true} />);

      const button = screen.getByRole("button");
      expect(button).toHaveAccessibleName("Generating Response...");
    });

    it("is properly disabled for screen readers", () => {
      render(<GenerateButton {...defaultProps} isDisabled={true} />);

      const button = screen.getByRole("button");
      expect(button).toHaveAttribute("disabled");
    });

    it("maintains focus behavior when not disabled", () => {
      render(<GenerateButton {...defaultProps} isDisabled={false} />);

      const button = screen.getByRole("button");
      button.focus();
      expect(document.activeElement).toBe(button);
    });
  });

  describe("edge cases", () => {
    it("handles undefined onClick gracefully", () => {
      render(
        <GenerateButton
          {...defaultProps}
          onClick={undefined as any}
          isDisabled={false}
        />
      );

      const button = screen.getByRole("button");
      expect(() => {
        fireEvent.click(button);
      }).not.toThrow();
    });

    it("handles rapid state changes", () => {
      const { rerender } = render(<GenerateButton {...defaultProps} />);

      // Rapidly change states
      rerender(
        <GenerateButton
          {...defaultProps}
          isGenerating={true}
          isDisabled={false}
        />
      );
      expect(screen.getByText("Generating Response...")).toBeInTheDocument();

      rerender(
        <GenerateButton
          {...defaultProps}
          isGenerating={false}
          isDisabled={true}
        />
      );
      expect(screen.getByText("Generate AI Response")).toBeInTheDocument();
      expect(screen.getByRole("button")).toBeDisabled();

      rerender(
        <GenerateButton
          {...defaultProps}
          isGenerating={true}
          isDisabled={true}
        />
      );
      expect(screen.getByText("Generating Response...")).toBeInTheDocument();
      expect(screen.getByRole("button")).toBeDisabled();
    });

    it("maintains consistent styling during state transitions", () => {
      const { rerender } = render(
        <GenerateButton
          {...defaultProps}
          isDisabled={false}
          isGenerating={false}
        />
      );

      let button = screen.getByRole("button");
      expect(button).toHaveClass("bg-gradient-to-r");

      rerender(
        <GenerateButton
          {...defaultProps}
          isDisabled={false}
          isGenerating={true}
        />
      );

      button = screen.getByRole("button");
      expect(button).toHaveClass("bg-gradient-to-r"); // Should maintain active styling

      rerender(
        <GenerateButton
          {...defaultProps}
          isDisabled={true}
          isGenerating={true}
        />
      );

      button = screen.getByRole("button");
      expect(button).toHaveClass("bg-gray-100"); // Should switch to disabled styling
    });
  });
});
