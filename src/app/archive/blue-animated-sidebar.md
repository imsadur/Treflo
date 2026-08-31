# Blue animated sidebar archive

This archive preserves the blue/purple WebGL dashboard-sidebar direction used before the light sidebar was restored.

The archived visual styling lives in `src/styles/theme.css` under `.dashboard-sidebar--blue-archived`. The reusable animated background remains implemented by `BrandWebGLGradient` in `src/app/App.tsx` because the authentication panel still uses it.

To restore this version later:

1. Add `dashboard-sidebar--blue-archived` to the desktop sidebar or mobile drawer.
2. Render `<BrandWebGLGradient/>` as its first child.
3. Use white navigation text, `bg-white/[0.11]` for active items, and `bg-white/[0.07]` for hover items.
4. Use `border-sidebar-border` for the title, panel, and account separators.

Archived palette:

- Base: `#1e1b4b`
- Mid: `#312e81`
- Purple: `#4c1d95`
- Foreground: `#eef0ff`
- Active background: `rgba(255,255,255,0.11)`
