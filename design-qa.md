# Authentication Brand Panel — Design QA

## Source visual truth

- Source: user-provided authentication panel reference in the current conversation.
- Source pixels: 954 × 1626.
- Target state: desktop login/signup brand panel using the original Treflo navy-to-purple colour theme.

## Implementation evidence

- Implementation route: `http://localhost:5178/?auth=signup`
- Component: `.auth-brand-panel` in `src/styles/theme.css`.
- Intended desktop panel width: 480 CSS px at 1× density.
- Browser-rendered implementation screenshot: unavailable.
- Viewport and implementation pixel dimensions: unavailable because browser capture is not exposed in this environment.

## Full-view comparison

- Blocked: the source reference is available, but a browser-rendered screenshot could not be captured for a same-viewport comparison.

## Focused-region comparison

- Blocked for the same reason. Code inspection confirms the background palette is restricted to deep navy, indigo, and purple, and every animated transform moves only on the Y axis.

## Implementation checks

- Replaced the third-party WebGL renderer with native CSS, removing the generated `NEAT` label.
- Restored the reference palette using `#211f62`, `#29256f`, `#342676`, and `#48208a`.
- Changed the base gradient, light wave, and all soft glow layers to vertical movement.
- Preserved the existing logo, typography, spacing, cards, copy, and panel layout.
- Added a static presentation for `prefers-reduced-motion`.
- Production build passes and `git diff --check` passes.

## Findings

- No code-level P0/P1/P2 issues found.
- Visual fidelity remains unverified because browser screenshot capture is unavailable.

## Comparison history

- Iteration 1: removed the Neat canvas and dependency, restored the original Treflo palette, and constrained all motion to the vertical axis.
- Post-fix visual evidence: blocked; no browser capture tool is available in this environment.

## Implementation checklist

- Refresh the running signup route and visually confirm the vertical motion strength.
- Capture the panel at the reference aspect ratio if a pixel-level comparison is required.

final result: blocked
