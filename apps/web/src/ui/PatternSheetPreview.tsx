import {
  MCS_FEED_UNIT_MM,
  MCS_MAX_FEED,
  MCS_MAX_WIDTH,
  MCS_NEEDLE_UNIT_MM,
  type McsPoint,
} from "@stitch-foundry/stitch-format";
import { needleArcBowMm } from "../core/geometry.js";

export type GridOrientation = "horizontal" | "vertical";
export type FabricBackdrop = "light" | "dark";

export interface PatternSheetPreviewProps {
  orientation: GridOrientation;
  fabric: FabricBackdrop;
  passName: string;
  passColor: string;
  passVisible: boolean;
  selectedPoint: McsPoint;
}

const FEED_GRID_LINES = [0, 14, 28, 42, 56, 70, 84, 98, MCS_MAX_FEED] as const;
const WIDTH_GRID_LINES = [0, 2, 4, 6, 8, 10, 12, MCS_MAX_WIDTH] as const;
const CENTER_WIDTH = MCS_MAX_WIDTH / 2;

const PREVIEW_LAYER_ONE: readonly McsPoint[] = [
  { feed: 10, width: 7 },
  { feed: 18, width: 2 },
  { feed: 27, width: 12 },
  { feed: 36, width: 2 },
  { feed: 44, width: 7 },
  { feed: 52, width: 7 },
];

const PREVIEW_LAYER_TWO: readonly McsPoint[] = [
  { feed: 60, width: 4 },
  { feed: 69, width: 10 },
  { feed: 78, width: 4 },
  { feed: 87, width: 10 },
  { feed: 94, width: 7 },
];

const MAX_FEED_MM = MCS_MAX_FEED * MCS_FEED_UNIT_MM;
const MAX_WIDTH_MM = MCS_MAX_WIDTH * MCS_NEEDLE_UNIT_MM;
const MAX_BOW_MM = needleArcBowMm(0);

interface SvgPoint {
  readonly x: number;
  readonly y: number;
}

function projectPoint(point: McsPoint, orientation: GridOrientation): SvgPoint {
  const pxPerMm = orientation === "horizontal" ? 18 : 12;
  const padX = orientation === "horizontal" ? 44 : 50;
  const padY = orientation === "horizontal" ? 30 : 32;

  const feedMm = point.feed * MCS_FEED_UNIT_MM;
  const widthMm = point.width * MCS_NEEDLE_UNIT_MM;
  const bowMm = needleArcBowMm(point.width);

  if (orientation === "horizontal") {
    return {
      x: padX + (feedMm + bowMm) * pxPerMm,
      y: padY + widthMm * pxPerMm,
    };
  }

  return {
    x: padX + widthMm * pxPerMm,
    y: padY + (feedMm + bowMm) * pxPerMm,
  };
}

function polylinePoints(points: readonly McsPoint[], orientation: GridOrientation): string {
  return points
    .map((point) => {
      const projected = projectPoint(point, orientation);
      return `${projected.x.toFixed(1)},${projected.y.toFixed(1)}`;
    })
    .join(" ");
}

function feedArcPath(feed: number, orientation: GridOrientation): string {
  const steps = 14;
  const commands: string[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const width = (i / steps) * MCS_MAX_WIDTH;
    const projected = projectPoint({ feed, width }, orientation);
    commands.push(`${i === 0 ? "M" : "L"}${projected.x.toFixed(1)} ${projected.y.toFixed(1)}`);
  }

  return commands.join(" ");
}

function widthGuidePath(width: number, orientation: GridOrientation): string {
  const start = projectPoint({ feed: 0, width }, orientation);
  const end = projectPoint({ feed: MCS_MAX_FEED, width }, orientation);
  return `M${start.x.toFixed(1)} ${start.y.toFixed(1)} L${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

export function PatternSheetPreview({
  orientation,
  fabric,
  passName,
  passColor,
  passVisible,
  selectedPoint,
}: PatternSheetPreviewProps) {
  const pxPerMm = orientation === "horizontal" ? 18 : 12;
  const padX = orientation === "horizontal" ? 44 : 50;
  const padY = orientation === "horizontal" ? 30 : 32;

  const viewWidth =
    orientation === "horizontal"
      ? Math.round(padX * 2 + (MAX_FEED_MM + MAX_BOW_MM) * pxPerMm)
      : Math.round(padX * 2 + MAX_WIDTH_MM * pxPerMm);
  const viewHeight =
    orientation === "horizontal"
      ? Math.round(padY * 2 + MAX_WIDTH_MM * pxPerMm)
      : Math.round(padY * 2 + (MAX_FEED_MM + MAX_BOW_MM) * pxPerMm);

  const selectedSvg = projectPoint(selectedPoint, orientation);
  const layerOneEnd = PREVIEW_LAYER_ONE[PREVIEW_LAYER_ONE.length - 1];
  const layerTwoStart = PREVIEW_LAYER_TWO[0];
  const travelStart = layerOneEnd ? projectPoint(layerOneEnd, orientation) : null;
  const travelEnd = layerTwoStart ? projectPoint(layerTwoStart, orientation) : null;
  const startSvg = PREVIEW_LAYER_ONE[0] ? projectPoint(PREVIEW_LAYER_ONE[0], orientation) : null;

  const canvasDescription = `Schematic ${orientation} needle-arc stitch grid (${MAX_WIDTH_MM.toFixed(1)} by ${MAX_FEED_MM.toFixed(1)} mm) for ${passName}${passVisible ? `, showing a preview stitch path with selected point at feed ${selectedPoint.feed}, width ${selectedPoint.width}` : " (pass currently hidden)"}.`;

  return (
    <section
      class="pattern-sheet"
      data-fabric={fabric}
      data-orientation={orientation}
      style={`--pass-color: ${passColor}`}
    >
      <div class="sheet-header">
        <div class="sheet-pass-info">
          <span class="thread-swatch" aria-hidden="true" />
          <h2 class="sheet-pass-title">{passName}</h2>
          {!passVisible && <span class="sheet-hidden-badge">Hidden</span>}
        </div>
        <span class="mono-readout sheet-dimensions">
          {MAX_WIDTH_MM.toFixed(1)} × {MAX_FEED_MM.toFixed(1)} mm · {MCS_MAX_WIDTH} × {MCS_MAX_FEED}
        </span>
      </div>

      <div class="sheet-canvas-frame">
        <svg
          class="sheet-preview-svg"
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          role="img"
          aria-label={canvasDescription}
        >
          <g class="sheet-grid-lines">
            {WIDTH_GRID_LINES.map((width) => (
              <path
                key={`w-${width}`}
                d={widthGuidePath(width, orientation)}
                class={width === 0 || width === MCS_MAX_WIDTH ? "grid-edge" : "grid-minor"}
              />
            ))}
            {FEED_GRID_LINES.map((feed) => (
              <path
                key={`f-${feed}`}
                d={feedArcPath(feed, orientation)}
                class={feed === 0 || feed === MCS_MAX_FEED ? "grid-edge" : "grid-arc"}
              />
            ))}
            <path d={widthGuidePath(CENTER_WIDTH, orientation)} class="grid-centerline" />
          </g>

          <g class="sheet-axis-labels">
            {orientation === "horizontal" ? (
              <>
                <text x={padX} y={padY - 11}>
                  F 0
                </text>
                <text x={padX + 56 * MCS_FEED_UNIT_MM * pxPerMm} y={padY - 11} text-anchor="middle">
                  20 mm
                </text>
                <text x={padX + MAX_FEED_MM * pxPerMm} y={padY - 11} text-anchor="end">
                  F {MCS_MAX_FEED}
                </text>
                <text x={padX - 10} y={padY + 4} text-anchor="end">
                  W 0
                </text>
                <text x={padX - 10} y={padY + (MAX_WIDTH_MM * pxPerMm) / 2 + 4} text-anchor="end">
                  7
                </text>
                <text x={padX - 10} y={padY + MAX_WIDTH_MM * pxPerMm + 4} text-anchor="end">
                  14
                </text>
              </>
            ) : (
              <>
                <text x={padX} y={padY - 12} text-anchor="middle">
                  W 0
                </text>
                <text x={padX + (MAX_WIDTH_MM * pxPerMm) / 2} y={padY - 12} text-anchor="middle">
                  7
                </text>
                <text x={padX + MAX_WIDTH_MM * pxPerMm} y={padY - 12} text-anchor="end">
                  14
                </text>
                <text x={padX - 10} y={padY + 4} text-anchor="end">
                  F 0
                </text>
                <text
                  x={padX - 10}
                  y={padY + 56 * MCS_FEED_UNIT_MM * pxPerMm + 4}
                  text-anchor="end"
                >
                  20 mm
                </text>
                <text x={padX - 10} y={padY + MAX_FEED_MM * pxPerMm + 4} text-anchor="end">
                  F {MCS_MAX_FEED}
                </text>
              </>
            )}
          </g>

          {passVisible && (
            <g class="sheet-pass-geometry">
              {travelStart && travelEnd && (
                <line
                  x1={travelStart.x}
                  y1={travelStart.y}
                  x2={travelEnd.x}
                  y2={travelEnd.y}
                  class="stitch-travel-line"
                />
              )}
              <polyline
                points={polylinePoints(PREVIEW_LAYER_ONE, orientation)}
                class="stitch-polyline"
              />
              <polyline
                points={polylinePoints(PREVIEW_LAYER_TWO, orientation)}
                class="stitch-polyline"
              />
              {PREVIEW_LAYER_ONE.map((point) => {
                const pos = projectPoint(point, orientation);
                return (
                  <circle
                    key={`p1-${point.feed}-${point.width}`}
                    cx={pos.x}
                    cy={pos.y}
                    r="3.25"
                    class="stitch-point"
                  />
                );
              })}
              {PREVIEW_LAYER_TWO.map((point) => {
                const pos = projectPoint(point, orientation);
                return (
                  <circle
                    key={`p2-${point.feed}-${point.width}`}
                    cx={pos.x}
                    cy={pos.y}
                    r="3.25"
                    class="stitch-point"
                  />
                );
              })}
              {startSvg && <circle cx={startSvg.x} cy={startSvg.y} r="5.5" class="stitch-start" />}
              <circle
                cx={selectedSvg.x}
                cy={selectedSvg.y}
                r="9.5"
                class="selected-point-ring-halo"
              />
              <circle cx={selectedSvg.x} cy={selectedSvg.y} r="8" class="selected-point-ring" />
              <circle cx={selectedSvg.x} cy={selectedSvg.y} r="3.5" class="selected-point-dot" />
            </g>
          )}
        </svg>
      </div>

      <div class="sheet-footer">
        <p class="sheet-caption">
          Canvas scaffold — interactive arced HTML Canvas point editor mounts here.
        </p>
        <div class="sheet-legend mono-readout" aria-hidden="true">
          <span class="legend-item">
            <span class="legend-dash" />
            <span>Centerline / travel</span>
          </span>
          <span class="legend-item">
            <span class="legend-ring" />
            <span>Selected point</span>
          </span>
        </div>
      </div>
    </section>
  );
}
