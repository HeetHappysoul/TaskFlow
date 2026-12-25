# TaskFlow

A small to-do app that runs in the browser. It sorts tasks by due date and priority, and shows how much of each day's work got done on a monthly heatmap. It is a front-end learning project, not a finished product.

**[Live demo](https://task-flow-topaz-eight.vercel.app)**

![TaskFlow inbox showing sample tasks sorted by date, with priority colours and time remaining](docs/screenshot.jpg)

## What it does

- Type a task in the top bar, press Enter, then set its date, time, length and priority.
- See tasks in three views: Inbox (everything), Today and Upcoming.
- Sorts unfinished tasks first, then by due date, then by priority.
- Shows the time left on each task, or "Overdue".
- Shows a monthly heatmap, weekly completion bars and an overall progress bar.

## What is simulated

**There is no server, database or real account system.** The login box, the "secure cloud" loading screen and the sample tasks are a front-end simulation. The demo username and password are written in `src/main.js`, so they protect nothing. You can add tasks without logging in. Don't enter a real password or private information.

The "Upcoming Features" page lists ideas only. None of the AI features on it are built.

## How it works

```mermaid
flowchart LR
    U[User action] --> H[jQuery event handler]
    H --> T[Task list in memory]
    T --> L[Browser localStorage]
    T --> F[Filter and sort]
    F --> V[Task list view]
    T --> A[Count tasks per day]
    A --> M[Heatmap and weekly bars]
```

| File | Job |
|---|---|
| `index.html` | Page layout, pop-ups, and Bootstrap and jQuery loaded from a CDN |
| `src/main.js` | All app logic: tasks, sorting, views, analytics and the simulated login |
| `src/style.css` | Styling |

## Setup

You need Git and Node.js 22.12 or newer.

```bash
git clone https://github.com/HeetHappysoul/TaskFlow.git
cd TaskFlow
npm ci
npm run dev
```

Open the address it prints. To make a production build, run `npm run build`, then `npm run preview` to view it. The page needs the internet to load Bootstrap and jQuery.

## Key decisions

| Decision | Why it helps | Trade-off |
|---|---|---|
| Save tasks in the browser's localStorage | No server to run or pay for | Tasks stay in one browser on one device |
| Redraw the whole list after each change | Simple, and the screen always matches the data | Wasteful for very long lists |
| Use jQuery and Bootstrap | Quick to build without a framework | Harder to test and grow, because all the logic is in one file |

## Checks

On 25 December 2026, on Windows 11 with Node 24:

- `npm audit`: 0 vulnerabilities, after updating Vite and its dependencies
- `npm run build`: passes
- Checked by hand in the built app: adding, completing and deleting tasks, the three views, the heatmap and the progress bar

There are no automated tests or lint rules yet.

## Known limits

- **Saved tasks can be lost.** After a page refresh, saved tasks only come back when you use the demo login. Adding a task before that replaces the saved list.
- Deleting your last task isn't saved, so it can come back later.
- Task titles are added to the page as raw HTML, so a title containing HTML tags is not shown as plain text.
- "Today" uses UTC, so in India it shows the previous date until 5:30 am.
- The analytics month picker only covers 2026.
- The login button is hidden on small screens.
