import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export const PersistentOverlay = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Subtle scan line
  const scanY = interpolate(frame, [0, durationInFrames], [-10, 110], {
    extrapolateRight: "clamp",
  });

  // Corner accents that fade in
  const cornerOpacity = interpolate(frame, [10, 40], [0, 0.4], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Scan line */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${scanY}%`,
          height: 1,
          background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.15), transparent)",
        }}
      />
      {/* Corner brackets */}
      <svg
        style={{
          position: "absolute",
          top: 40,
          left: 40,
          opacity: cornerOpacity,
        }}
        width="40"
        height="40"
        viewBox="0 0 40 40"
      >
        <path d="M0 15 L0 0 L15 0" fill="none" stroke="#d4af37" strokeWidth="2" />
      </svg>
      <svg
        style={{
          position: "absolute",
          bottom: 40,
          right: 40,
          opacity: cornerOpacity,
        }}
        width="40"
        height="40"
        viewBox="0 0 40 40"
      >
        <path d="M40 25 L40 40 L25 40" fill="none" stroke="#d4af37" strokeWidth="2" />
      </svg>
    </AbsoluteFill>
  );
};
