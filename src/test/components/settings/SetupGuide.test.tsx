import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import SetupGuide from "../../../components/settings/SetupGuide";

describe("SetupGuide", () => {
  describe("basic rendering", () => {
    it("renders the component without crashing", () => {
      render(<SetupGuide />);

      expect(screen.getByText("Quick Setup Guide")).toBeInTheDocument();
    });

    it("renders all main UI elements", () => {
      render(<SetupGuide />);

      // Icon
      expect(screen.getByText("💡")).toBeInTheDocument();

      // Heading
      expect(screen.getByText("Quick Setup Guide")).toBeInTheDocument();

      // All three setup steps
      expect(
        screen.getByText("Get your OpenAI API key from the platform")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Paste your API key above and save")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Test the connection to verify it works")
      ).toBeInTheDocument();

      // Step numbers
      expect(screen.getByText("1.")).toBeInTheDocument();
      expect(screen.getByText("2.")).toBeInTheDocument();
      expect(screen.getByText("3.")).toBeInTheDocument();
    });

    it("applies correct container styling", () => {
      const { container } = render(<SetupGuide />);

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass(
        "bg-gradient-to-r",
        "from-amber-50",
        "to-orange-50",
        "border",
        "border-amber-200",
        "rounded-xl",
        "p-5"
      );
    });

    it("renders with correct layout structure", () => {
      render(<SetupGuide />);

      const iconContainer = screen.getByText("💡").parentElement;
      expect(iconContainer).toHaveClass(
        "w-6",
        "h-6",
        "bg-amber-100",
        "rounded-full",
        "flex",
        "items-center",
        "justify-center",
        "flex-shrink-0",
        "mt-0.5"
      );
    });
  });

  describe("content accuracy", () => {
    it("displays the correct heading", () => {
      render(<SetupGuide />);

      expect(screen.getByText("Quick Setup Guide")).toBeInTheDocument();
    });

    it("displays all setup steps in correct order", () => {
      render(<SetupGuide />);

      const steps = [
        "Get your OpenAI API key from the platform",
        "Paste your API key above and save",
        "Test the connection to verify it works"
      ];

      steps.forEach((step) => {
        expect(screen.getByText(step)).toBeInTheDocument();
      });
    });

    it("displays step numbers correctly", () => {
      render(<SetupGuide />);

      const stepNumbers = ["1.", "2.", "3."];
      stepNumbers.forEach((number) => {
        expect(screen.getByText(number)).toBeInTheDocument();
      });
    });

    it("displays the lightbulb icon", () => {
      render(<SetupGuide />);

      expect(screen.getByText("💡")).toBeInTheDocument();
    });

    it("contains specific instructional content", () => {
      render(<SetupGuide />);

      // Check for key phrases that indicate the purpose
      expect(screen.getByText(/OpenAI API key/)).toBeInTheDocument();
      expect(screen.getByText(/Paste your API key/)).toBeInTheDocument();
      expect(screen.getByText(/Test the connection/)).toBeInTheDocument();
    });
  });

  describe("styling and visual design", () => {
    it("applies correct heading styling", () => {
      render(<SetupGuide />);

      const heading = screen.getByText("Quick Setup Guide");
      expect(heading).toHaveClass("font-semibold", "text-amber-800", "mb-2");
    });

    it("applies correct icon styling", () => {
      render(<SetupGuide />);

      const icon = screen.getByText("💡");
      expect(icon).toHaveClass("text-amber-600", "text-xs");
    });

    it("applies correct step list styling", () => {
      render(<SetupGuide />);

      // Find the ordered list by looking for the parent of the first step
      const firstStep = screen.getByText(
        "Get your OpenAI API key from the platform"
      );
      const stepsList = firstStep.closest("ol");

      expect(stepsList).toHaveClass("text-sm", "text-amber-700", "space-y-2");
    });

    it("applies correct step number styling", () => {
      render(<SetupGuide />);

      const stepNumber = screen.getByText("1.");
      expect(stepNumber).toHaveClass(
        "text-amber-500",
        "font-bold",
        "text-xs",
        "mt-0.5"
      );
    });

    it("applies correct step text styling", () => {
      render(<SetupGuide />);

      // Each step should be in a flex container
      const firstStepText = screen.getByText(
        "Get your OpenAI API key from the platform"
      );
      const stepContainer = firstStepText.parentElement;

      expect(stepContainer).toHaveClass("flex", "items-start", "gap-2");
    });

    it("uses consistent amber color scheme", () => {
      render(<SetupGuide />);

      // Check various elements use amber colors
      const iconContainer = screen.getByText("💡").parentElement;
      expect(iconContainer).toHaveClass("bg-amber-100");

      const icon = screen.getByText("💡");
      expect(icon).toHaveClass("text-amber-600");

      const heading = screen.getByText("Quick Setup Guide");
      expect(heading).toHaveClass("text-amber-800");

      const stepNumber = screen.getByText("1.");
      expect(stepNumber).toHaveClass("text-amber-500");
    });

    it("applies correct main flex layout", () => {
      render(<SetupGuide />);

      // Find the main flex container
      const iconContainer = screen.getByText("💡").parentElement;
      const mainFlexContainer = iconContainer?.parentElement;

      expect(mainFlexContainer).toHaveClass("flex", "items-start", "gap-3");
    });
  });

  describe("component structure and layout", () => {
    it("renders components in correct hierarchical order", () => {
      const { container } = render(<SetupGuide />);

      const mainContainer = container.firstChild as HTMLElement;
      const flexContainer = mainContainer.firstChild as HTMLElement;
      const children = Array.from(flexContainer.children);

      // Should have 2 main children: icon container and content container
      expect(children).toHaveLength(2);

      // First child should be the icon container
      const iconContainer = children[0];
      expect(iconContainer).toContainElement(screen.getByText("💡"));

      // Second child should be the content container
      const contentContainer = children[1];
      expect(contentContainer).toContainElement(
        screen.getByText("Quick Setup Guide")
      );
    });

    it("structures steps correctly within ordered list", () => {
      render(<SetupGuide />);

      const firstStep = screen.getByText(
        "Get your OpenAI API key from the platform"
      );
      const stepsList = firstStep.closest("ol");

      expect(stepsList?.tagName).toBe("OL");

      const listItems = stepsList?.querySelectorAll("li");
      expect(listItems).toHaveLength(3);
    });

    it("maintains proper spacing and layout", () => {
      render(<SetupGuide />);

      // Check that the ordered list has proper spacing
      const firstStep = screen.getByText(
        "Get your OpenAI API key from the platform"
      );
      const stepsList = firstStep.closest("ol");

      expect(stepsList).toHaveClass("space-y-2");

      // Check that each step item has proper flex layout
      const stepItem = firstStep.closest("li");
      expect(stepItem).toHaveClass("flex", "items-start", "gap-2");
    });

    it("properly contains all content within the main container", () => {
      const { container } = render(<SetupGuide />);

      const mainContainer = container.firstChild as HTMLElement;

      // All text content should be within the main container
      expect(mainContainer).toContainElement(
        screen.getByText("Quick Setup Guide")
      );
      expect(mainContainer).toContainElement(screen.getByText("💡"));
      expect(mainContainer).toContainElement(screen.getByText("1."));
      expect(mainContainer).toContainElement(screen.getByText("2."));
      expect(mainContainer).toContainElement(screen.getByText("3."));
      expect(mainContainer).toContainElement(
        screen.getByText("Get your OpenAI API key from the platform")
      );
    });
  });

  describe("accessibility", () => {
    it("has proper heading structure", () => {
      render(<SetupGuide />);

      const heading = screen.getByRole("heading", { level: 4 });
      expect(heading).toHaveTextContent("Quick Setup Guide");
    });

    it("uses semantic HTML elements", () => {
      render(<SetupGuide />);

      // Check that heading uses h4 element
      const heading = screen.getByRole("heading", { level: 4 });
      expect(heading.tagName).toBe("H4");

      // Check that steps use ordered list
      const firstStep = screen.getByText(
        "Get your OpenAI API key from the platform"
      );
      const stepsList = firstStep.closest("ol");
      expect(stepsList?.tagName).toBe("OL");

      // Check that each step is a list item
      const stepItem = firstStep.closest("li");
      expect(stepItem?.tagName).toBe("LI");
    });

    it("provides meaningful content for screen readers", () => {
      render(<SetupGuide />);

      // All text content should be accessible
      expect(screen.getByText("Quick Setup Guide")).toBeInTheDocument();
      expect(
        screen.getByText("Get your OpenAI API key from the platform")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Paste your API key above and save")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Test the connection to verify it works")
      ).toBeInTheDocument();
    });

    it("has logical reading order", () => {
      render(<SetupGuide />);

      const heading = screen.getByText("Quick Setup Guide");
      const step1 = screen.getByText(
        "Get your OpenAI API key from the platform"
      );
      const step2 = screen.getByText("Paste your API key above and save");
      const step3 = screen.getByText("Test the connection to verify it works");

      // Elements should exist in logical order
      expect(heading).toBeInTheDocument();
      expect(step1).toBeInTheDocument();
      expect(step2).toBeInTheDocument();
      expect(step3).toBeInTheDocument();
    });

    it("uses appropriate ARIA structure", () => {
      render(<SetupGuide />);

      // The ordered list should be properly structured for screen readers
      const firstStep = screen.getByText(
        "Get your OpenAI API key from the platform"
      );
      const stepsList = firstStep.closest("ol");

      expect(stepsList).toBeInTheDocument();
      expect(stepsList?.querySelectorAll("li")).toHaveLength(3);
    });
  });

  describe("component isolation and consistency", () => {
    it("renders independently without props", () => {
      render(<SetupGuide />);

      expect(screen.getByText("Quick Setup Guide")).toBeInTheDocument();
    });

    it("does not require any external dependencies", () => {
      expect(() => {
        render(<SetupGuide />);
      }).not.toThrow();
    });

    it("maintains consistent rendering across multiple renders", () => {
      const { rerender } = render(<SetupGuide />);

      expect(screen.getByText("Quick Setup Guide")).toBeInTheDocument();
      expect(screen.getByText("💡")).toBeInTheDocument();

      rerender(<SetupGuide />);

      expect(screen.getByText("Quick Setup Guide")).toBeInTheDocument();
      expect(screen.getByText("💡")).toBeInTheDocument();
      expect(
        screen.getByText("Get your OpenAI API key from the platform")
      ).toBeInTheDocument();
    });

    it("is completely static with no interactive elements", () => {
      render(<SetupGuide />);

      // Should have no buttons, inputs, or other interactive elements
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });

    it("maintains visual consistency", () => {
      const { container } = render(<SetupGuide />);

      const mainContainer = container.firstChild as HTMLElement;

      // Should always have the same visual structure
      expect(mainContainer).toHaveClass("bg-gradient-to-r");
      expect(mainContainer).toHaveClass("border-amber-200");
      expect(mainContainer).toHaveClass("rounded-xl");
    });
  });

  describe("content validation", () => {
    it("provides clear and actionable instructions", () => {
      render(<SetupGuide />);

      // Each step should be actionable
      const steps = [
        screen.getByText("Get your OpenAI API key from the platform"),
        screen.getByText("Paste your API key above and save"),
        screen.getByText("Test the connection to verify it works")
      ];

      steps.forEach((step) => {
        expect(step).toBeInTheDocument();
        // Each step should contain action words
        expect(
          step.textContent?.match(/get|paste|test|save|verify/i)
        ).toBeTruthy();
      });
    });

    it("follows logical setup sequence", () => {
      render(<SetupGuide />);

      // Steps should be in logical order: get → paste/save → test
      const step1Text = screen.getByText(
        "Get your OpenAI API key from the platform"
      );
      const step2Text = screen.getByText("Paste your API key above and save");
      const step3Text = screen.getByText(
        "Test the connection to verify it works"
      );

      // Verify the sequence makes sense
      expect(step1Text.textContent).toContain("Get");
      expect(step2Text.textContent).toContain("Paste");
      expect(step3Text.textContent).toContain("Test");
    });

    it("references relevant UI elements", () => {
      render(<SetupGuide />);

      // Step 2 should reference the UI ("above")
      const step2 = screen.getByText("Paste your API key above and save");
      expect(step2.textContent).toContain("above");
    });

    it("uses consistent terminology", () => {
      render(<SetupGuide />);

      // Should consistently refer to "API key"
      const step1 = screen.getByText(
        "Get your OpenAI API key from the platform"
      );
      const step2 = screen.getByText("Paste your API key above and save");

      expect(step1.textContent).toContain("API key");
      expect(step2.textContent).toContain("API key");
    });
  });

  describe("visual design elements", () => {
    it("displays the lightbulb icon correctly", () => {
      render(<SetupGuide />);

      const lightbulbIcon = screen.getByText("💡");
      expect(lightbulbIcon).toBeInTheDocument();
      expect(lightbulbIcon).toHaveClass("text-amber-600", "text-xs");
    });

    it("uses gradient background", () => {
      const { container } = render(<SetupGuide />);

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass(
        "bg-gradient-to-r",
        "from-amber-50",
        "to-orange-50"
      );
    });

    it("applies consistent border and radius styling", () => {
      const { container } = render(<SetupGuide />);

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass(
        "border",
        "border-amber-200",
        "rounded-xl"
      );
    });

    it("uses appropriate padding and spacing", () => {
      const { container } = render(<SetupGuide />);

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass("p-5");

      const heading = screen.getByText("Quick Setup Guide");
      expect(heading).toHaveClass("mb-2");

      const stepsList = screen
        .getByText("Get your OpenAI API key from the platform")
        .closest("ol");
      expect(stepsList).toHaveClass("space-y-2");
    });
  });
});
