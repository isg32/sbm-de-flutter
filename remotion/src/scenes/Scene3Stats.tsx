import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  spring,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

const stats = [
  { value: "500+", label: "Residents" },
  { value: "₹12L+", label: "Managed Monthly" },
  { value: "99.9%", label: "Uptime" },
  { value: "24/7", label: "Support" },
];

export const Scene3Stats = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Large decorative number */}
      <div
        style={{
          position: "absolute",
          right: 100,
          top: "50%",
          transform: "translateY(-50%)",
          fontFamily,
          fontSize: 400,
          fontWeight: 700,
          color: "rgba(212,175,55,0.04)",
          lineHeight: 1,
        }}
      >
        01
      </div>

      {/* Stats grid */}
      <div style={{ display: "flex", gap: 60, alignItems: "center" }}>
        {stats.map((stat, i) => {
          const delay = i * 10;
          const s = spring({ frame: frame - delay, fps, config: { damping: 18 } });
          const opacity = interpolate(s, [0, 1], [0, 1]);
          const y = interpolate(s, [0, 1], [60, 0]);

          // Counting animation
          const numMatch = stat.value.match(/^(\d+)/);
          let displayValue = stat.value;
          if (numMatch) {
            const target = parseInt(numMatch[1]);
            const progress = interpolate(frame - delay, [0, 40], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const current = Math.round(target * progress);
            displayValue = stat.value.replace(numMatch[1], String(current));
          }

          return (
            <div
              key={i}
              style={{
                textAlign: "center",
                opacity,
                transform: `translateY(${y}px)`,
                minWidth: 180,
              }}
            >
              <div
                style={{
                  fontFamily,
                  fontSize: 72,
                  fontWeight: 700,
                  color: "#d4af37",
                  lineHeight: 1,
                }}
              >
                {displayValue}
              </div>
              <div
                style={{
                  fontFamily: "Arial, sans-serif",
                  fontSize: 16,
                  color: "rgba(255,255,255,0.5)",
                  marginTop: 12,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                }}
              >
                {stat.label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
