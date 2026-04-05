import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  spring,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const features = [
  { icon: "💳", label: "Digital Payments" },
  { icon: "📋", label: "Complaint Tracking" },
  { icon: "🔔", label: "Society Notices" },
  { icon: "🅿️", label: "Parking Management" },
  { icon: "📊", label: "Finance Ledger" },
  { icon: "🏠", label: "Flat Directory" },
];

export const Scene2Features = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headingSpring = spring({ frame, fps, config: { damping: 20 } });
  const headingOpacity = interpolate(headingSpring, [0, 1], [0, 1]);
  const headingY = interpolate(headingSpring, [0, 1], [50, 0]);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #0a0f1e 0%, #111827 100%)",
        justifyContent: "center",
        alignItems: "center",
        padding: 100,
      }}
    >
      {/* Section heading */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 120,
          fontFamily,
          fontSize: 48,
          fontWeight: 700,
          color: "white",
          opacity: headingOpacity,
          transform: `translateY(${headingY}px)`,
        }}
      >
        Everything You Need
      </div>
      <div
        style={{
          position: "absolute",
          top: 180,
          left: 120,
          width: 80,
          height: 3,
          backgroundColor: "#d4af37",
          opacity: headingOpacity,
        }}
      />

      {/* Feature grid */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 30,
          justifyContent: "center",
          marginTop: 60,
        }}
      >
        {features.map((feat, i) => {
          const delay = 10 + i * 8;
          const s = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 150 } });
          const opacity = interpolate(s, [0, 1], [0, 1]);
          const scale = interpolate(s, [0, 1], [0.7, 1]);
          const y = interpolate(s, [0, 1], [30, 0]);

          return (
            <div
              key={i}
              style={{
                width: 260,
                padding: "30px 24px",
                borderRadius: 16,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(212,175,55,0.15)",
                opacity,
                transform: `scale(${scale}) translateY(${y}px)`,
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 12 }}>{feat.icon}</div>
              <div
                style={{
                  fontFamily,
                  fontSize: 18,
                  fontWeight: 600,
                  color: "rgba(255,255,255,0.9)",
                }}
              >
                {feat.label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
