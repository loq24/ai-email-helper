import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import ConfigurationRequired from "../../../components/email-assistant/ConfigurationRequired";

describe("ConfigurationRequired", () => {
  describe("basic rendering", () => {
    it("renders the component without crashing", () => {
      render(<ConfigurationRequired />);

      expect(screen.getByText("Setup Required")).toBeInTheDocument();
    });

    it("renders all required text content", () => {
      render(<ConfigurationRequired />);

      expect(screen.getByText("Setup Required")).toBeInTheDocument();
      expect(
        screen.getByText(
          "Please configure your OpenAI settings in the Settings tab to get started."
        )
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          "💡 You'll need an OpenAI API key and Assistant ID to continue"
        )
      ).toBeInTheDocument();
    });

    it("renders the gear emoji icon", () => {
      render(<ConfigurationRequired />);

      expect(screen.getByText("⚙️")).toBeInTheDocument();
    });

    it("renders the lightbulb emoji in the info box", () => {
      render(<ConfigurationRequired />);

      const infoText = screen.getByText(
        "💡 You'll need an OpenAI API key and Assistant ID to continue"
      );
      expect(infoText).toBeInTheDocument();
    });
  });

  describe("component structure and styling", () => {
    it("applies correct container styling classes", () => {
      const { container } = render(<ConfigurationRequired />);

      const mainContainer = container.firstChild as HTMLElement;

      expect(mainContainer).toHaveClass("text-center", "py-12");
    });

    it("applies correct icon container styling", () => {
      render(<ConfigurationRequired />);

      const iconContainer = screen.getByText("⚙️").parentElement;

      expect(iconContainer).toHaveClass(
        "w-16",
        "h-16",
        "bg-gray-100",
        "rounded-full",
        "flex",
        "items-center",
        "justify-center",
        "mx-auto",
        "mb-4"
      );
    });

    it("applies correct heading styling", () => {
      render(<ConfigurationRequired />);

      const heading = screen.getByText("Setup Required");

      expect(heading).toHaveClass(
        "text-lg",
        "font-semibold",
        "text-gray-900",
        "mb-2"
      );
    });

    it("applies correct description text styling", () => {
      render(<ConfigurationRequired />);

      const description = screen.getByText(
        "Please configure your OpenAI settings in the Settings tab to get started."
      );

      expect(description).toHaveClass(
        "text-sm",
        "text-gray-600",
        "mb-4",
        "max-w-xs",
        "mx-auto"
      );
    });

    it("applies correct info box styling", () => {
      render(<ConfigurationRequired />);

      const infoText = screen.getByText(
        "💡 You'll need an OpenAI API key and Assistant ID to continue"
      );
      const infoBox = infoText.parentElement;

      expect(infoBox).toHaveClass(
        "bg-blue-50",
        "border",
        "border-blue-200",
        "rounded-lg",
        "p-4",
        "mx-auto",
        "max-w-xs"
      );
    });

    it("applies correct info text styling", () => {
      render(<ConfigurationRequired />);

      const infoText = screen.getByText(
        "💡 You'll need an OpenAI API key and Assistant ID to continue"
      );

      expect(infoText).toHaveClass("text-xs", "text-blue-700");
    });

    it("applies correct icon text styling", () => {
      render(<ConfigurationRequired />);

      const iconSpan = screen.getByText("⚙️");

      expect(iconSpan).toHaveClass("text-2xl");
    });
  });

  describe("layout structure", () => {
    it("renders components in correct hierarchical order", () => {
      const { container } = render(<ConfigurationRequired />);

      const mainContainer = container.firstChild as HTMLElement;
      const children = Array.from(mainContainer?.children || []);

      // Should have 4 main children: icon container, heading, description, info box
      expect(children).toHaveLength(4);

      // Check the order of elements
      const iconContainer = children[0];
      const heading = children[1];
      const description = children[2];
      const infoBox = children[3];

      expect(iconContainer).toContainElement(screen.getByText("⚙️"));
      expect(heading).toHaveTextContent("Setup Required");
      expect(description).toHaveTextContent(
        "Please configure your OpenAI settings in the Settings tab to get started."
      );
      expect(infoBox).toContainElement(
        screen.getByText(
          "💡 You'll need an OpenAI API key and Assistant ID to continue"
        )
      );
    });

    it("centers content properly", () => {
      const { container } = render(<ConfigurationRequired />);

      const mainContainer = container.firstChild as HTMLElement;

      expect(mainContainer).toHaveClass("text-center");

      // Check that elements that should be centered have mx-auto class
      const iconContainer = screen.getByText("⚙️").parentElement;
      const description = screen.getByText(
        "Please configure your OpenAI settings in the Settings tab to get started."
      );
      const infoBox = screen.getByText(
        "💡 You'll need an OpenAI API key and Assistant ID to continue"
      ).parentElement;

      expect(iconContainer).toHaveClass("mx-auto");
      expect(description).toHaveClass("mx-auto");
      expect(infoBox).toHaveClass("mx-auto");
    });
  });

  describe("accessibility", () => {
    it("has proper heading structure", () => {
      render(<ConfigurationRequired />);

      const heading = screen.getByRole("heading", { level: 3 });
      expect(heading).toHaveTextContent("Setup Required");
    });

    it("provides meaningful content for screen readers", () => {
      render(<ConfigurationRequired />);

      // Check that all text content is accessible
      expect(screen.getByText("Setup Required")).toBeInTheDocument();
      expect(
        screen.getByText(
          "Please configure your OpenAI settings in the Settings tab to get started."
        )
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          "💡 You'll need an OpenAI API key and Assistant ID to continue"
        )
      ).toBeInTheDocument();
    });

    it("uses semantic HTML elements appropriately", () => {
      render(<ConfigurationRequired />);

      // Check that heading uses h3 element
      const heading = screen.getByRole("heading", { level: 3 });
      expect(heading.tagName).toBe("H3");

      // Check that descriptions use p elements
      const description = screen.getByText(
        "Please configure your OpenAI settings in the Settings tab to get started."
      );
      expect(description.tagName).toBe("P");

      const infoText = screen.getByText(
        "💡 You'll need an OpenAI API key and Assistant ID to continue"
      );
      expect(infoText.tagName).toBe("P");
    });
  });

  describe("visual design elements", () => {
    it("displays the configuration icon correctly", () => {
      render(<ConfigurationRequired />);

      const gearIcon = screen.getByText("⚙️");
      expect(gearIcon).toBeInTheDocument();
      expect(gearIcon).toHaveClass("text-2xl");
    });

    it("displays the info icon correctly", () => {
      render(<ConfigurationRequired />);

      const infoText = screen.getByText(
        "💡 You'll need an OpenAI API key and Assistant ID to continue"
      );
      expect(infoText).toBeInTheDocument();
    });

    it("uses appropriate color scheme", () => {
      render(<ConfigurationRequired />);

      // Check gray color scheme for main elements
      const iconContainer = screen.getByText("⚙️").parentElement;
      expect(iconContainer).toHaveClass("bg-gray-100");

      const heading = screen.getByText("Setup Required");
      expect(heading).toHaveClass("text-gray-900");

      const description = screen.getByText(
        "Please configure your OpenAI settings in the Settings tab to get started."
      );
      expect(description).toHaveClass("text-gray-600");

      // Check blue color scheme for info box
      const infoBox = screen.getByText(
        "💡 You'll need an OpenAI API key and Assistant ID to continue"
      ).parentElement;
      expect(infoBox).toHaveClass("bg-blue-50", "border-blue-200");

      const infoText = screen.getByText(
        "💡 You'll need an OpenAI API key and Assistant ID to continue"
      );
      expect(infoText).toHaveClass("text-blue-700");
    });
  });

  describe("responsive design", () => {
    it("applies responsive width constraints", () => {
      render(<ConfigurationRequired />);

      // Check that text elements have max-width constraints
      const description = screen.getByText(
        "Please configure your OpenAI settings in the Settings tab to get started."
      );
      expect(description).toHaveClass("max-w-xs");

      const infoBox = screen.getByText(
        "💡 You'll need an OpenAI API key and Assistant ID to continue"
      ).parentElement;
      expect(infoBox).toHaveClass("max-w-xs");
    });

    it("maintains proper spacing", () => {
      const { container } = render(<ConfigurationRequired />);

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass("py-12");

      const iconContainer = screen.getByText("⚙️").parentElement;
      expect(iconContainer).toHaveClass("mb-4");

      const heading = screen.getByText("Setup Required");
      expect(heading).toHaveClass("mb-2");

      const description = screen.getByText(
        "Please configure your OpenAI settings in the Settings tab to get started."
      );
      expect(description).toHaveClass("mb-4");
    });
  });

  describe("component isolation", () => {
    it("renders independently without props", () => {
      render(<ConfigurationRequired />);

      expect(screen.getByText("Setup Required")).toBeInTheDocument();
    });

    it("does not require any external dependencies", () => {
      // This test ensures the component is self-contained
      expect(() => {
        render(<ConfigurationRequired />);
      }).not.toThrow();
    });

    it("maintains consistent rendering across multiple renders", () => {
      const { rerender } = render(<ConfigurationRequired />);

      expect(screen.getByText("Setup Required")).toBeInTheDocument();

      rerender(<ConfigurationRequired />);

      expect(screen.getByText("Setup Required")).toBeInTheDocument();
      expect(
        screen.getByText(
          "Please configure your OpenAI settings in the Settings tab to get started."
        )
      ).toBeInTheDocument();
    });
  });

  describe("content accuracy", () => {
    it("displays correct setup instructions", () => {
      render(<ConfigurationRequired />);

      expect(
        screen.getByText(
          "Please configure your OpenAI settings in the Settings tab to get started."
        )
      ).toBeInTheDocument();
    });

    it("displays correct requirements information", () => {
      render(<ConfigurationRequired />);

      expect(
        screen.getByText(
          "💡 You'll need an OpenAI API key and Assistant ID to continue"
        )
      ).toBeInTheDocument();
    });

    it("mentions specific requirements (API key and Assistant ID)", () => {
      render(<ConfigurationRequired />);

      const infoText = screen.getByText(
        "💡 You'll need an OpenAI API key and Assistant ID to continue"
      );

      expect(infoText.textContent).toContain("OpenAI API key");
      expect(infoText.textContent).toContain("Assistant ID");
    });

    it("references the Settings tab for configuration", () => {
      render(<ConfigurationRequired />);

      const description = screen.getByText(
        "Please configure your OpenAI settings in the Settings tab to get started."
      );

      expect(description.textContent).toContain("Settings tab");
    });
  });
});
