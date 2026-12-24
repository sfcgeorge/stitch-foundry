import { MCS_MAX_FEED, MCS_MAX_WIDTH, type McsPoint } from "@stitch-foundry/stitch-format";
import { useRef, useState } from "preact/hooks";
import { mcsPointToPhysicalMm } from "../core/geometry.js";
import {
  type FabricBackdrop,
  type GridOrientation,
  PatternSheetPreview,
} from "./PatternSheetPreview.js";

type LayerKind = "Points" | "Text" | "SVG";
type StitchStyle = "Single" | "Triple";
type MotifMode = "repeat" | "single";

interface ScaffoldLayer {
  readonly id: string;
  readonly name: string;
  readonly kind: LayerKind;
  readonly stitchStyle: StitchStyle;
}

interface ScaffoldPass {
  readonly id: string;
  readonly number: number;
  readonly name: string;
  readonly color: string;
  readonly visible: boolean;
  readonly layers: readonly ScaffoldLayer[];
}

const INITIAL_PASSES: readonly ScaffoldPass[] = [
  {
    id: "pass-1",
    number: 1,
    name: "Forest Teal",
    color: "#0d9488",
    visible: true,
    layers: [
      { id: "layer-1", name: "Base motif", kind: "Points", stitchStyle: "Single" },
      { id: "layer-2", name: "Monogram", kind: "Text", stitchStyle: "Triple" },
    ],
  },
  {
    id: "pass-2",
    number: 2,
    name: "Warm Ochre",
    color: "#d97706",
    visible: true,
    layers: [{ id: "layer-3", name: "Accent border", kind: "Points", stitchStyle: "Single" }],
  },
];

const SELECTED_POINT: McsPoint = { feed: 52, width: 7 };
const SELECTED_MM = mcsPointToPhysicalMm(SELECTED_POINT);

function StitchBrandMark() {
  return (
    <svg class="brand-mark" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
      <rect width="32" height="32" rx="9" class="brand-mark-bg" />
      <path
        d="M6.5 21C11 11.5 17 11.5 21.5 21C22.9 23.9 24.8 23.9 26.2 18.8"
        fill="none"
        class="brand-mark-stroke"
        stroke-width="2.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle cx="21.5" cy="21" r="2.4" class="brand-mark-node" />
    </svg>
  );
}

function EyeIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
        <path
          d="M2.2 10c1.8-3.4 4.6-5.1 7.8-5.1s6 1.7 7.8 5.1c-1.8 3.4-4.6 5.1-7.8 5.1S4 13.4 2.2 10Z"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <circle cx="10" cy="10" r="2.3" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path
        d="M2.2 10c1.8-3.4 4.6-5.1 7.8-5.1 1.4 0 2.7.3 3.9 1M17.8 10c-1.8 3.4-4.6 5.1-7.8 5.1-1.4 0-2.7-.3-3.9-1"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
      <path
        d="M3.5 16.5 16.5 3.5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    </svg>
  );
}

export function App() {
  const [passes, setPasses] = useState<readonly ScaffoldPass[]>(INITIAL_PASSES);
  const [activePassId, setActivePassId] = useState<string>("pass-1");
  const [activeLayerId, setActiveLayerId] = useState<string>("layer-1");
  const [orientation, setOrientation] = useState<GridOrientation>("horizontal");
  const [fabric, setFabric] = useState<FabricBackdrop>("light");
  const [motifMode, setMotifMode] = useState<MotifMode>("repeat");
  const [tieOffKnot, setTieOffKnot] = useState<boolean>(true);
  const [autoCut, setAutoCut] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const activePass = passes.find((pass) => pass.id === activePassId) ?? passes[0];
  if (!activePass) {
    return null;
  }

  const selectPass = (pass: ScaffoldPass, focusTab = false) => {
    setActivePassId(pass.id);
    setActiveLayerId(pass.layers[0]?.id ?? "");
    setStatusMessage("");
    if (focusTab) {
      tabRefs.current[pass.id]?.focus();
    }
  };

  const togglePassVisibility = (passId: string) => {
    setPasses((current) =>
      current.map((pass) => (pass.id === passId ? { ...pass, visible: !pass.visible } : pass)),
    );
  };

  const handleTabKeyDown = (event: KeyboardEvent, index: number) => {
    let targetIndex: number | null = null;
    if (event.key === "ArrowDown") {
      targetIndex = (index + 1) % passes.length;
    } else if (event.key === "ArrowUp") {
      targetIndex = (index - 1 + passes.length) % passes.length;
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = passes.length - 1;
    }

    if (targetIndex === null) {
      return;
    }

    event.preventDefault();
    const nextPass = passes[targetIndex];
    if (nextPass) {
      selectPass(nextPass, true);
    }
  };

  return (
    <div class="app-shell">
      <header class="app-header">
        <div class="app-brand">
          <StitchBrandMark />
          <div class="brand-copy">
            <h1>Stitch Foundry</h1>
            <p>Brother My Custom Stitch</p>
          </div>
        </div>

        <div class="header-actions">
          <span class="app-meta mono-readout">
            7.0 × 36.8 mm · {MCS_MAX_WIDTH} × {MCS_MAX_FEED}
          </span>
          <button
            type="button"
            class="button-header-secondary"
            onClick={() =>
              setStatusMessage(
                "Scaffold preview: .PMV and project archive import will wire up in the editor core.",
              )
            }
          >
            Import
          </button>
          <button
            type="button"
            class="button-primary"
            onClick={() =>
              setStatusMessage(
                "Scaffold preview: .PMV export will connect to @stitch-foundry/stitch-format.",
              )
            }
          >
            Export .PMV
          </button>
        </div>
      </header>

      <main class="workspace-stage" aria-label="Pattern editor workspace">
        <div class="stage-toolbar">
          <fieldset class="segmented-group">
            <legend class="visually-hidden">Grid orientation</legend>
            <button
              type="button"
              class="segmented-option"
              aria-pressed={orientation === "horizontal"}
              onClick={() => setOrientation("horizontal")}
            >
              Horizontal
            </button>
            <button
              type="button"
              class="segmented-option"
              aria-pressed={orientation === "vertical"}
              onClick={() => setOrientation("vertical")}
            >
              Vertical
            </button>
          </fieldset>

          <span class="toolbar-divider" aria-hidden="true" />

          <fieldset class="segmented-group">
            <legend class="visually-hidden">Fabric backdrop</legend>
            <button
              type="button"
              class="segmented-option"
              aria-pressed={fabric === "light"}
              onClick={() => setFabric("light")}
            >
              Light fabric
            </button>
            <button
              type="button"
              class="segmented-option"
              aria-pressed={fabric === "dark"}
              onClick={() => setFabric("dark")}
            >
              Dark fabric
            </button>
          </fieldset>

          <span class="toolbar-divider" aria-hidden="true" />

          <div class="coord-readout mono-readout">
            <span>
              <span class="visually-hidden">Selected point: </span>F {SELECTED_POINT.feed} · W{" "}
              {SELECTED_POINT.width}
            </span>
            <span class="coord-mm">
              {SELECTED_MM.feedMm.toFixed(1)} × {SELECTED_MM.needleMm.toFixed(1)} mm
            </span>
          </div>
        </div>

        <div class="stage-canvas-area">
          <PatternSheetPreview
            orientation={orientation}
            fabric={fabric}
            passName={`Pass ${activePass.number} · ${activePass.name}`}
            passColor={activePass.color}
            passVisible={activePass.visible}
            selectedPoint={SELECTED_POINT}
          />
        </div>

        <p class="stage-status" role="status" aria-live="polite">
          {statusMessage}
        </p>
      </main>

      <aside class="studio-dock" aria-label="Passes, layers, and stitch settings">
        <div
          id="active-pass-panel"
          class="sidebar-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activePass.id}`}
          style={`--pass-color: ${activePass.color}`}
        >
          <div class="panel-pass-header">
            <span class="thread-swatch" aria-hidden="true" />
            <div class="panel-pass-meta">
              <p class="panel-pass-name">
                Pass {activePass.number} · {activePass.name}
              </p>
              <p class="panel-pass-state">
                {activePass.visible ? "Visible on sheet" : "Hidden on sheet"}
              </p>
            </div>
          </div>

          <section class="panel-section">
            <div class="section-heading-row">
              <h2>Layers</h2>
              <button
                type="button"
                class="button-subtle"
                onClick={() =>
                  setStatusMessage(
                    "Scaffold preview: adding Points, Text, and SVG layers will be enabled soon.",
                  )
                }
              >
                + Layer
              </button>
            </div>

            <ul class="layer-list">
              {activePass.layers.map((layer) => {
                const isSelected = layer.id === activeLayerId;
                return (
                  <li key={layer.id}>
                    <button
                      type="button"
                      class="layer-row"
                      aria-pressed={isSelected}
                      onClick={() => setActiveLayerId(layer.id)}
                    >
                      <span class="layer-name">{layer.name}</span>
                      <span class="layer-badges">
                        <span class="layer-kind">{layer.kind}</span>
                        <span class="layer-style">{layer.stitchStyle}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section class="panel-section">
            <h2>Stitch settings</h2>

            <fieldset class="segmented-group segmented-full">
              <legend class="visually-hidden">Pattern mode</legend>
              <button
                type="button"
                class="segmented-option"
                aria-pressed={motifMode === "repeat"}
                onClick={() => setMotifMode("repeat")}
              >
                Repeat
              </button>
              <button
                type="button"
                class="segmented-option"
                aria-pressed={motifMode === "single"}
                onClick={() => setMotifMode("single")}
              >
                Single motif
              </button>
            </fieldset>

            <div class="checkbox-stack">
              <div class="checkbox-row">
                <input
                  id="setting-tie-off"
                  type="checkbox"
                  checked={tieOffKnot}
                  onChange={(event) => setTieOffKnot(event.currentTarget.checked)}
                />
                <label for="setting-tie-off">Tie-off knot</label>
              </div>
              <div class="checkbox-row">
                <input
                  id="setting-auto-cut"
                  type="checkbox"
                  checked={autoCut}
                  onChange={(event) => setAutoCut(event.currentTarget.checked)}
                />
                <label for="setting-auto-cut">Auto-cut</label>
              </div>
            </div>

            <dl class="defaults-grid mono-readout">
              <div>
                <dt>Tension</dt>
                <dd>4.0</dd>
              </div>
              <div>
                <dt>Length</dt>
                <dd>0.0 mm</dd>
              </div>
              <div>
                <dt>Width</dt>
                <dd>0.0 mm</dd>
              </div>
            </dl>
          </section>
        </div>

        <div class="binder-strip">
          <div
            class="binder-tabs"
            role="tablist"
            aria-label="Thread passes"
            aria-orientation="vertical"
          >
            {passes.map((pass, index) => {
              const isActive = pass.id === activePass.id;
              return (
                <div
                  key={pass.id}
                  class="binder-tab"
                  style={`--pass-color: ${pass.color}`}
                  data-visible={pass.visible ? "true" : "false"}
                >
                  <button
                    ref={(el) => {
                      tabRefs.current[pass.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${pass.id}`}
                    class="binder-tab-select"
                    aria-selected={isActive}
                    aria-controls="active-pass-panel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => selectPass(pass)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                  >
                    <span class="binder-tab-dot" aria-hidden="true" />
                    <span class="binder-tab-code">P{pass.number}</span>
                    <span class="visually-hidden"> — {pass.name}</span>
                  </button>
                  <button
                    type="button"
                    class="binder-tab-eye"
                    aria-pressed={pass.visible}
                    aria-label={`${pass.visible ? "Hide" : "Show"} Pass ${pass.number} (${pass.name})`}
                    onClick={() => togglePassVisibility(pass.id)}
                  >
                    <EyeIcon visible={pass.visible} />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            class="binder-add-tab"
            aria-label="Add thread pass"
            onClick={() =>
              setStatusMessage(
                "Scaffold preview: adding passes will be enabled with project state.",
              )
            }
          >
            +
          </button>
        </div>
      </aside>
    </div>
  );
}
