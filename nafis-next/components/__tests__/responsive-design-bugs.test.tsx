/**
 * Bug Condition Exploration Test - Responsive Design Issues
 *
 * **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 1.11, 1.12**
 *
 * This test explores responsive design bugs by testing components across different viewport widths.
 * EXPECTED BEHAVIOR: This test SHOULD FAIL on unfixed code - failure confirms bugs exist.
 *
 * Bug Conditions Being Tested:
 * 1.1 - Missing md:, lg:, xl: breakpoints for tablet/desktop (>640px)
 * 1.2 - WeeklyGoalsView uses fixed 3-column grid
 * 1.3 - CalendarView has backwards scaling (cells get smaller on larger screens)
 * 1.4 - CalendarView uses fixed 7-column grid
 * 1.5 - AddTaskModal uses fixed max-w-md on small screens (<375px)
 * 1.6 - BottomNavigation uses fixed 4-column grid on desktop
 * 1.7 - PlannerChatView uses complex height calculations
 * 1.8 - Landscape orientation doesn't adjust bottom navigation
 * 1.9 - Inconsistent gap values across components
 * 1.10 - Inconsistent truncate/break-words application
 * 1.11 - Missing safe area padding on notched devices
 * 1.12 - DailyView uses fixed-width buttons on small screens
 */

import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import * as fc from "fast-check";
import WeeklyGoalsView from "../WeeklyGoalsView";
import CalendarView from "../CalendarView";
import AddTaskModal from "../AddTaskModal";
import BottomNavigation from "../BottomNavigation";
import PlannerChatView from "../PlannerChatView";
import DailyView from "../DailyView";

// Mock Zustand store
vi.mock("@/store/usePlannerStore", () => ({
  usePlannerStore: () => ({
    weeklyGoals: [
      {
        id: "1",
        weekNumber: 1,
        title: "Test Goal",
        description: "Test",
        progress: 50,
        status: "active",
      },
      {
        id: "2",
        weekNumber: 2,
        title: "Test Goal 2",
        description: "Test",
        progress: 0,
        status: "pending",
      },
    ],
    calculateGoalProgress: vi.fn(),
    challenge: { startDate: new Date().toISOString(), currentDay: 1 },
    tasks: [
      {
        id: "1",
        date: new Date().toISOString().split("T")[0],
        title: "Task 1",
        startTime: "09:00",
        status: "pending",
        description: "",
        duration: 60,
        category: "work",
        priority: "high",
      },
    ],
    user: { name: "Test User" },
    aiSettings: { apiKey: "test-key" },
    addTask: vi.fn(),
    updateCurrentDay: vi.fn(),
  }),
}));

// Viewport width categories for testing
const VIEWPORT_CATEGORIES = {
  extraSmall: { min: 320, max: 374, label: "Extra Small (<375px)" },
  mobile: { min: 375, max: 640, label: "Mobile (375-640px)" },
  tablet: { min: 641, max: 1024, label: "Tablet (641-1024px)" },
  desktop: { min: 1025, max: 1920, label: "Desktop (1025px+)" },
};

/**
 * Property 1: Bug Condition - Responsive Breakpoint Coverage
 *
 * Tests that components lack proper responsive breakpoints for different screen sizes.
 * This property explores concrete failing cases across viewport widths.
 */
describe("Bug Condition Exploration: Responsive Design Issues", () => {
  it("Property 1.1: Should detect missing md:/lg:/xl: breakpoints on tablet/desktop screens", () => {
    fc.assert(
      fc.property(
        fc.integer({
          min: VIEWPORT_CATEGORIES.tablet.min,
          max: VIEWPORT_CATEGORIES.desktop.max,
        }),
        (viewportWidth) => {
          // Set viewport width
          global.innerWidth = viewportWidth;

          const { container } = render(<WeeklyGoalsView />);
          const gridElements = container.querySelectorAll(".grid");

          // Check if any grid has md:, lg:, or xl: breakpoint classes
          let hasResponsiveBreakpoints = false;
          gridElements.forEach((grid) => {
            const classes = grid.className;
            // Look for Tailwind breakpoint patterns: md:*, lg:*, xl:*
            if (classes.match(/\s(md|lg|xl):[^\s]+/)) {
              hasResponsiveBreakpoints = true;
            }
          });

          // EXPECTED: Should have responsive breakpoints for tablet/desktop
          // ACTUAL (BUG): Missing md:/lg:/xl: breakpoints
          expect(hasResponsiveBreakpoints).toBe(true);
        },
      ),
      { numRuns: 20 },
    );
  });

  it("Property 1.2: Should detect fixed 3-column grid in WeeklyGoalsView", () => {
    const { container } = render(<WeeklyGoalsView />);
    const statsGrid = container.querySelector(".grid.grid-cols-3");

    // Check if grid adapts to different screen sizes
    const classes = statsGrid?.className || "";
    const hasResponsiveColumns = classes.match(/\s(md|lg):grid-cols-[^\s]+/);

    // EXPECTED: Should have responsive column counts (e.g., grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
    // ACTUAL (BUG): Fixed grid-cols-3 for all screen sizes
    expect(hasResponsiveColumns).toBeTruthy();
  });

  it("Property 1.3: Should detect backwards scaling in CalendarView (cells get smaller on larger screens)", () => {
    const { container } = render(<CalendarView />);
    const calendarCells = container.querySelectorAll(
      ".grid.grid-cols-7 > button",
    );

    if (calendarCells.length > 0) {
      const cellClasses = calendarCells[0].className;

      // Check for backwards scaling pattern: h-14 sm:h-12 (gets smaller)
      const hasBackwardsScaling =
        cellClasses.includes("h-14") && cellClasses.includes("sm:h-12");

      // Check for proper progressive scaling: h-14 md:h-16 lg:h-20
      const hasProgressiveScaling = cellClasses.match(/h-14.*md:h-(16|18|20)/);

      // EXPECTED: Should have progressive scaling (cells get larger on bigger screens)
      // ACTUAL (BUG): Has backwards scaling (h-14 sm:h-12)
      expect(hasBackwardsScaling).toBe(false);
      expect(hasProgressiveScaling).toBeTruthy();
    }
  });

  it("Property 1.4: Should detect fixed 7-column grid in CalendarView that may overflow", () => {
    fc.assert(
      fc.property(
        fc.integer({
          min: VIEWPORT_CATEGORIES.extraSmall.min,
          max: VIEWPORT_CATEGORIES.mobile.max,
        }),
        (viewportWidth) => {
          global.innerWidth = viewportWidth;

          const { container } = render(<CalendarView />);
          const calendarGrid = container.querySelector(".grid.grid-cols-7");

          if (calendarGrid) {
            const classes = calendarGrid.className;

            // Check if grid has responsive handling for small screens
            const hasResponsiveGrid = classes.match(
              /grid-cols-(auto|1|2|3|4|5|6)\s+(sm|md):grid-cols-7/,
            );

            // EXPECTED: Should adapt grid for small screens or use horizontal scroll
            // ACTUAL (BUG): Fixed grid-cols-7 that may overflow on small screens
            expect(
              hasResponsiveGrid || classes.includes("overflow-x-auto"),
            ).toBe(true);
          }
        },
      ),
      { numRuns: 10 },
    );
  });

  it("Property 1.5: Should detect fixed max-w-md in AddTaskModal on very small screens", () => {
    fc.assert(
      fc.property(fc.integer({ min: 320, max: 374 }), (viewportWidth) => {
        global.innerWidth = viewportWidth;

        const { container } = render(
          <AddTaskModal date="2024-01-01" onClose={() => {}} />,
        );

        const modal = container.querySelector(".max-w-md");

        if (modal) {
          const classes = modal.className;

          // Check for responsive width constraints
          const hasResponsiveWidth =
            classes.match(/w-\[(95|90)vw\]/) || classes.includes("w-full");

          // EXPECTED: Should use responsive width (e.g., w-[95vw] sm:max-w-md)
          // ACTUAL (BUG): Fixed max-w-md that may not fit on screens <375px
          expect(hasResponsiveWidth).toBe(true);
        }
      }),
      { numRuns: 10 },
    );
  });

  it("Property 1.6: Should detect fixed 4-column grid in BottomNavigation on desktop", () => {
    fc.assert(
      fc.property(
        fc.integer({
          min: VIEWPORT_CATEGORIES.desktop.min,
          max: VIEWPORT_CATEGORIES.desktop.max,
        }),
        (viewportWidth) => {
          global.innerWidth = viewportWidth;

          const { container } = render(
            <BottomNavigation activePage="home" setActivePage={() => {}} />,
          );

          const navbar = container.querySelector("#navbar");

          if (navbar) {
            const classes = navbar.className;

            // Check for desktop-specific layout (max-width, centered, or sidebar)
            const hasDesktopLayout =
              classes.match(/max-w-\w+/) ||
              classes.match(/lg:(flex-col|w-\d+)/);

            // EXPECTED: Should have max-width constraint or sidebar layout on desktop
            // ACTUAL (BUG): Fixed 4-column grid that wastes space on desktop
            expect(hasDesktopLayout).toBeTruthy();
          }
        },
      ),
      { numRuns: 10 },
    );
  });

  it("Property 1.7: Should detect complex height calculations in PlannerChatView", () => {
    const { container } = render(<PlannerChatView />);
    const chatContainer = container.querySelector(".card");

    if (chatContainer) {
      const classes = chatContainer.className;

      // Check for complex height calculations
      const hasComplexHeight = classes.includes("h-[calc(100dvh-11rem)]");

      // Check for simpler, safer height approach
      const hasSafeHeight =
        classes.match(/h-(screen|full|96|auto)/) && !classes.includes("calc");

      // EXPECTED: Should use consistent, safe height calculations
      // ACTUAL (BUG): Uses complex h-[calc(100dvh-11rem)] sm:h-[70vh] that may cause overflow
      expect(hasComplexHeight).toBe(false);
      expect(hasSafeHeight).toBe(true);
    }
  });

  it("Property 1.9: Should detect inconsistent gap values across components", () => {
    const components = [
      { name: "WeeklyGoalsView", component: <WeeklyGoalsView /> },
      { name: "CalendarView", component: <CalendarView /> },
      { name: "DailyView", component: <DailyView /> },
    ];

    const gapPatterns: string[] = [];

    components.forEach(({ component }) => {
      const { container } = render(component);
      const elementsWithGap = container.querySelectorAll('[class*="gap-"]');

      elementsWithGap.forEach((el) => {
        const classes = el.className;
        const gapMatch = classes.match(
          /gap-\d+(\s+sm:gap-\d+)?(\s+md:gap-\d+)?/,
        );
        if (gapMatch) {
          gapPatterns.push(gapMatch[0]);
        }
      });
    });

    // Check for consistent gap progression (e.g., gap-2 md:gap-3 lg:gap-4)
    const hasConsistentProgression = gapPatterns.every((pattern) => {
      // Should have responsive gap values if base gap exists
      if (pattern.includes("gap-")) {
        return pattern.match(/gap-\d+\s+(sm|md|lg):gap-\d+/);
      }
      return true;
    });

    // EXPECTED: Should have consistent gap progression across components
    // ACTUAL (BUG): Inconsistent gap values (gap-2 sm:gap-3 vs gap-1 sm:gap-2)
    expect(hasConsistentProgression).toBe(true);
  });

  it("Property 1.10: Should detect inconsistent truncate/break-words application", () => {
    const { container } = render(<WeeklyGoalsView />);

    // Find text elements in constrained spaces
    const textElements = container.querySelectorAll(".truncate, .break-words");

    let inconsistencies = 0;
    textElements.forEach((el) => {
      const classes = el.className;
      const parent = el.parentElement;

      // Check if element has both truncate and break-words (inconsistent)
      if (classes.includes("truncate") && classes.includes("break-words")) {
        inconsistencies++;
      }

      // Check if multi-line text uses truncate instead of break-words
      if (parent && parent.querySelector("p") && classes.includes("truncate")) {
        inconsistencies++;
      }
    });

    // EXPECTED: Consistent application (truncate for single-line, break-words for multi-line)
    // ACTUAL (BUG): Inconsistent usage across components
    expect(inconsistencies).toBe(0);
  });

  it("Property 1.11: Should detect missing safe area padding on notched devices", () => {
    const { container } = render(
      <BottomNavigation activePage="home" setActivePage={() => {}} />,
    );

    const navbar = container.querySelector("#navbar");

    if (navbar) {
      const classes = navbar.className;

      // Check for safe area padding
      const hasSafeArea = classes.match(
        /pb-(safe|env\(safe-area-inset-bottom\))/,
      );

      // EXPECTED: Should have safe area padding (pb-safe or equivalent)
      // ACTUAL (BUG): Missing safe area support for notched devices
      expect(hasSafeArea).toBeTruthy();
    }
  });

  it("Property 1.12: Should detect fixed-width buttons in DailyView on small screens", () => {
    fc.assert(
      fc.property(fc.integer({ min: 320, max: 374 }), (viewportWidth) => {
        global.innerWidth = viewportWidth;

        const { container } = render(<DailyView />);

        // Find date navigation buttons
        const navButtons = container.querySelectorAll(
          'button[aria-label*="اليوم"]',
        );

        if (navButtons.length > 0) {
          const buttonClasses = navButtons[0].className;

          // Check for fixed width
          const hasFixedWidth = buttonClasses.match(/w-(11|12|14|16)/);

          // Check for flexible width with min-width
          const hasFlexibleWidth =
            buttonClasses.match(/min-w-\d+/) ||
            buttonClasses.includes("flex-1");

          // EXPECTED: Should use flexible width with min-width constraints
          // ACTUAL (BUG): Fixed width buttons that may not fit on small screens
          if (hasFixedWidth) {
            expect(hasFlexibleWidth).toBe(true);
          }
        }
      }),
      { numRuns: 10 },
    );
  });
});
