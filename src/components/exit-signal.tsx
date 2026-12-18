import { memo } from "react";
import type { PathState } from "@/hooks/use-detection-session";
import type { DetectionPathId } from "@/lib/detection";
import { DETECTION_PATHS } from "@/lib/endpoints";

type Point = [number, number, number?];

const knots: Point[][] = [
  [
    [0, 0],
    [0.103, 0, 0.015],
    [0.165, 0.335, 0.28],
    [0.277, 0.335, 0.28],
    [0.397, 0.335, 0.28],
    [0.42, -0.18, -0.23],
    [0.522, -0.18, -0.23],
    [0.68, -0.18, -0.23],
    [0.69, -0.93, 0.46],
    [0.859, -0.965, 0.14],
    [0.912, -0.977, 0.06],
    [0.945, -1],
    [1, -1],
  ],
  [
    [0, 0],
    [0.101, 0],
    [0.115, 0.14, 0.015],
    [0.178, 0.14, 0.015],
    [0.267, 0.14, 0.015],
    [0.302, -0.199, 0.17],
    [0.382, -0.199, 0.17],
    [0.475, -0.199, 0.17],
    [0.465, 0.2, -0.215],
    [0.551, 0.2, -0.215],
    [0.66, 0.2, -0.215],
    [0.704, -0.018, 0.198],
    [0.795, -0.018, 0.198],
    [0.87, -0.018, 0.198],
    [0.93, 0],
    [1, 0],
  ],
  [
    [0, 0],
    [0.114, 0],
    [0.171, -0.445, 0.25],
    [0.311, -0.445, 0.25],
    [0.425, -0.445, 0.25],
    [0.476, 0.208, -0.208],
    [0.615, 0.327, -0.085],
    [0.74, 0.434, 0.028],
    [0.711, 0.956, 0.33],
    [0.828, 0.976, 0.15],
    [0.895, 0.987, 0.047],
    [0.922, 1],
    [1, 1],
  ],
];

function filament(points: Point[], channel: number, across: number) {
  const coords = points.map(([x, y, radius = 0]) => {
    const depth = radius * across * Math.sin(x * 8 + channel * 1.9);
    return [
      ((x + depth * 0.091) * 1000).toFixed(2),
      (150 + (100 * (y + radius * across)) / (1 - 0.13 * depth)).toFixed(2),
    ].join(",");
  });
  return "M" + coords[0] + " C" + coords.slice(1).join(" ");
}

function stream(points: Point[], channel: number, count: number) {
  const lines = Array.from({ length: count + 1 }, (_, index) => {
    const across = (2 * index) / count - 1;
    return (
      <path
        key={index}
        d={filament(points, channel, across)}
        vectorEffect="non-scaling-stroke"
        strokeOpacity={0.46 + 0.22 * Math.cos(2.2 * across + channel - 0.8)}
      />
    );
  });
  return { lines, center: filament(points, channel, 0) };
}
const streams = knots.map((points, channel) => stream(points, channel, 22));
const compactStreams = knots.map((_, channel) =>
  stream(
    [
      [0, 0],
      [0.34, 0, 0.2],
      [0.52, channel - 1, -0.22],
      [1, channel - 1],
    ],
    channel,
    7,
  ),
);

export const ExitSignal = memo(function ExitSignal({
  states,
}: {
  states: Record<DetectionPathId, PathState>;
}) {
  return (
    <div className="signal" aria-hidden="true">
      <span className="signal-label">当前浏览器</span>
      <i className="signal-origin" />
      <svg
        viewBox="0 0 1000 300"
        preserveAspectRatio="none"
        stroke="currentColor"
        strokeWidth="0.75"
        fill="none"
      >
        {DETECTION_PATHS.map(({ id }, index) => {
          return (
            <g key={id} data-state={states[id].status}>
              {[streams[index]!, compactStreams[index]!].map(({ lines, center }, i) => (
                <g key={i} className={i ? "signal-compact" : "signal-wide"}>
                  {lines}
                  <path
                    className="signal-pulse"
                    d={center}
                    pathLength="100"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      {DETECTION_PATHS.map(({ id }) => (
        <span key={id}>
          <i data-state={states[id].status} />
        </span>
      ))}
    </div>
  );
});
