# FlowPilot AI Workflow Builder

FlowPilot AI is a production-style React + TypeScript application for visually designing, explaining, and simulating AI-assisted automation workflows. It follows a feature-based architecture with a shared workflow domain layer and a reusable UI shell.

## Architecture decisions

- Feature-based folders keep workflow logic, dashboard UI, and shared types isolated from the application shell.
- A custom hook-based store centralizes workflow state so the UI remains predictable while still avoiding heavyweight global state libraries.
- The workflow builder uses a canvas-oriented layout with a node palette and configuration sidebar to keep the experience approachable for operators and product teams.

## Trade-offs

- The app uses local component state and a lightweight custom store instead of Redux or Zustand to keep the initial implementation straightforward and maintainable.
- Connection rendering is currently visual-only and intentionally simplified to prioritize clarity and performance over full graph-editing fidelity.

## Performance considerations

- The workflow store memoizes derived collections such as the selected workflow list and AI suggestions.
- Re-render costs are controlled by keeping the domain data and UI concerns separated and by avoiding unnecessary nested state updates.

## Getting started

1. Install dependencies:
   npm install
2. Start the development server:
   npm run dev
3. Run the component tests:
   npx vitest run
4. Build for production:
   npm run build

## Deployment

The project is ready for Vite-based hosting on Netlify, Vercel, Cloudflare Pages, or any static host.

Example commands:

- Vercel: `vercel`
- Netlify: `netlify deploy --prod`
