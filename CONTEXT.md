# TaskFlow Architecture Map (CONTEXT.md)

## UI & Aesthetic Mandates
- **Brand Palette:** Primarily monochrome with **TaskFlow Red** (`#db4c3f`) used for the top navigation bar and high-priority indicators.
- **Visual Depth:** Implementation of "3D Soft Shadows" using tiered box-shadows and subtle Y-axis translations on hover (`translateY(-2px)`) for task items and cards.
- **Transitions:** Global use of `0.2s ease` transitions for interaction feedback on all interactive elements.

## Data & Sorting Logic
- **Chronological-Priority Sorting:** The task rendering engine prioritizes data in the following order:
  1. **Completion Status:** Active tasks precede completed ones.
  2. **Due Date:** Chronological order based on YYYY-MM-DD.
  3. **Priority Weight:** High (3) > Medium (2) > Low (1).
- **Time Tracking:** Real-time deadline calculation showing "h remaining", "m remaining", or "Overdue" status based on `deadlineTimestamp`.

## Analytics Engine
- **Dropdown Grid:** A 12-month productivity selector (`#monthSelector`) driving a dynamic CSS grid heatmap.
- **Day Metric Panels:** Interactive `#dayDetailContainer` that displays a breakdown of total, completed, and remaining tasks for a specific calendar day.
- **Heatmap States:** Color-coded based on productivity percentage:
  - Perfect (100%): Green
  - High (>=75%): Light Green
  - Mediocre (>0%): Orange
  - Failed (0% with tasks): Faint Red
  - Empty (No tasks): Grey

## HUD System
- **Floating HUD:** A bottom-anchored progress bar (`#floatingHudContainer`) that provides context-aware progress metrics for the current view (Inbox, Today, or Upcoming).
- **Visibility Rules:**
  - Hidden in the **Analytics** view to prevent visual clutter over the heatmap.
  - Visible in **Inbox**, **Today**, and **Upcoming** views to track task progression.
