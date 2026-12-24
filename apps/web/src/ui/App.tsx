import { MCS_MAX_FEED, MCS_MAX_WIDTH } from "@stitch-foundry/stitch-format";

export function App() {
  return (
    <div class="app-shell">
      <header class="app-header">
        <div class="app-brand">
          <h1>Stitch Foundry</h1>
          <p>Brother My Custom Stitch Editor</p>
        </div>
        <span class="app-meta">
          7 mm × 37 mm · {MCS_MAX_WIDTH} × {MCS_MAX_FEED} grid
        </span>
      </header>

      <main class="workspace-stage" aria-label="Pattern editor grid">
        <section class="grid-placeholder">
          <div>
            <h2>Curved stitch grid canvas</h2>
            <p>
              Workspace shell is ready. The arced HTML Canvas grid and point editor will mount here.
            </p>
          </div>
        </section>
      </main>

      <aside class="sidebar-panel" aria-label="Passes and layers">
        <section class="panel-section">
          <h2>Passes</h2>
          <p class="pass-indicator">Pass 1 (placeholder)</p>
        </section>
        <section class="panel-section">
          <h2>Layers</h2>
          <p>Points, Text, and SVG layers will appear here.</p>
        </section>
        <section class="panel-section">
          <h2>Stitch settings</h2>
          <p>Repeat, tie-off knot, auto-cut, tension, length, and width controls.</p>
        </section>
      </aside>
    </div>
  );
}
