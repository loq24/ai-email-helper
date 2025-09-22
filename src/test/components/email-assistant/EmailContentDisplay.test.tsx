import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import EmailContentDisplay from "../../../components/email-assistant/EmailContentDisplay";

describe("EmailContentDisplay", () => {
  describe("when no email content is provided", () => {
    it("renders the no email detected state", () => {
      render(<EmailContentDisplay emailContent="" />);

      expect(screen.getByText("No Email Detected")).toBeInTheDocument();
      expect(
        screen.getByText("Open a Gmail conversation to detect email content")
      ).toBeInTheDocument();
      expect(screen.getByText("📧")).toBeInTheDocument();
    });

    it("renders the no email detected state when emailContent is undefined", () => {
      render(<EmailContentDisplay emailContent={undefined as any} />);

      expect(screen.getByText("No Email Detected")).toBeInTheDocument();
    });
  });

  describe("when email content is provided", () => {
    const shortEmailContent = "This is a short email content for testing.";
    const longEmailContent = "A".repeat(350); // 350 characters to test truncation

    it("renders email content when provided", () => {
      render(<EmailContentDisplay emailContent={shortEmailContent} />);

      expect(screen.getByText("Email Content")).toBeInTheDocument();
      expect(screen.getByText("Auto-detected from Gmail")).toBeInTheDocument();
      expect(screen.getByText(shortEmailContent)).toBeInTheDocument();
    });

    it("truncates long email content to 300 characters", () => {
      render(<EmailContentDisplay emailContent={longEmailContent} />);

      // Check that the truncated content is displayed correctly
      const truncatedText = screen.getByText(
        longEmailContent.substring(0, 300)
      );
      expect(truncatedText).toBeInTheDocument();
      expect(screen.getByText("...")).toBeInTheDocument();

      // Verify the content area has the right structure (content + ellipsis)
      const contentDiv = truncatedText.parentElement;
      const ellipsisSpan = screen.getByText("...");
      expect(contentDiv).toContainElement(ellipsisSpan);
    });

    it("does not show truncation indicator for content under 300 characters", () => {
      render(<EmailContentDisplay emailContent={shortEmailContent} />);

      expect(screen.queryByText("...")).not.toBeInTheDocument();
    });

    it("renders the correct UI elements for email content display", () => {
      render(<EmailContentDisplay emailContent={shortEmailContent} />);

      // Check for the main container structure - get the outermost container
      const container = screen
        .getByText("Email Content")
        .closest("div.bg-white");
      expect(container).toHaveClass("bg-white", "rounded-xl", "border");

      // Check for the icon
      expect(screen.getByText("📧")).toBeInTheDocument();

      // Check for the content area
      const contentArea = screen.getByText(shortEmailContent);
      expect(contentArea).toHaveClass("bg-gray-50", "border", "rounded-lg");
    });

    it("applies correct styling classes", () => {
      render(<EmailContentDisplay emailContent={shortEmailContent} />);

      const title = screen.getByText("Email Content");
      expect(title).toHaveClass("font-semibold", "text-gray-900");

      const subtitle = screen.getByText("Auto-detected from Gmail");
      expect(subtitle).toHaveClass("text-xs", "text-gray-500");
    });
  });

  describe("content truncation edge cases", () => {
    it("handles exactly 300 characters without truncation", () => {
      const exactly300Chars = "A".repeat(300);
      render(<EmailContentDisplay emailContent={exactly300Chars} />);

      expect(screen.queryByText("...")).not.toBeInTheDocument();
      expect(screen.getByText(exactly300Chars)).toBeInTheDocument();
    });

    it("handles exactly 301 characters with truncation", () => {
      const exactly301Chars = "A".repeat(301);
      render(<EmailContentDisplay emailContent={exactly301Chars} />);

      expect(screen.getByText("...")).toBeInTheDocument();
      // Check that the truncated content is displayed correctly
      const truncatedText = screen.getByText(exactly301Chars.substring(0, 300));
      expect(truncatedText).toBeInTheDocument();

      // Verify the content area has the right structure (content + ellipsis)
      const contentDiv = truncatedText.parentElement;
      const ellipsisSpan = screen.getByText("...");
      expect(contentDiv).toContainElement(ellipsisSpan);
    });
  });

  describe("accessibility", () => {
    it("has proper heading structure", () => {
      render(<EmailContentDisplay emailContent="Test content" />);

      const heading = screen.getByRole("heading", { level: 3 });
      expect(heading).toHaveTextContent("Email Content");
    });

    it("has proper heading structure for no email state", () => {
      render(<EmailContentDisplay emailContent="" />);

      const heading = screen.getByRole("heading", { level: 3 });
      expect(heading).toHaveTextContent("No Email Detected");
    });
  });
});
