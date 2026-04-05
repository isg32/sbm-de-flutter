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

export const Scene5CTA = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({ frame: frame - 5, fps, config: { damping: 12 } });
  const logoScale = interpolate(logoSpring, [0, 1], [0.5, 1]);
  const logoOpacity = interpolate(logoSpring, [0, 1], [0, 1]);

  const textSpring = spring({ frame: frame - 25, fps, config: { damping: 20 } });
  const textOpacity = interpolate(textSpring, [0, 1], [0, 1]);
  const textY = interpolate(textSpring, [0, 1], [40, 0]);

  const tagSpring = spring({ frame: frame - 45, fps, config: { damping: 25 } });
  const tagOpacity = interpolate(tagSpring, [0, 1], [0, 1]);

  // Subtle floating animation for the glow
  const glowFloat = interpolate(frame, [0, 60, 110], [0, 8, 0]);

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at center, #1a2332 0%, #0a0f1e 70%)",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Background glow */}
      <div
        style={{
          position: "absolute",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(212,175,55,0.08) 0%, transparent 70%)",
          transform: `translateY(${glowFloat}px)`,
        }}
      />

      {/* Logo mark */}
      <div
        style={{
          width: 100,
          height: 100,
          borderRadius: 24,
          background: "linear-gradient(135deg, #d4af37, #b8941f)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${logoScale})`,
          opacity: logoOpacity,
          marginBottom: 40,
          boxShadow: "0 20px 60px rgba(212,175,55,0.3)",
        }}
      >
        <div style={{ fontFamily, fontSize: 36, fontWeight: 700, color: "#0a0f1e" }}>
          SBM
        </div>
      </div>

      {/* Title */}
      <div
        style={{
          fontFamily,
          fontSize: 64,
          fontWeight: 700,
          color: "white",
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
          textAlign: "center",
        }}
      >
        SBM-Phi Society
      </div>

      {/* Tagline */}
      <div
        style={{
          fontFamily: "Arial, sans-serif",
          fontSize: 20,
          color: "rgba(255,255,255,0.4)",
          opacity: tagOpacity,
          marginTop: 16,
          letterSpacing: 8,
          textTransform: "uppercase",
        }}
      >
        Smart Living Starts Here
      </div>

      {/* Accent line */}
      <div
        style={{
          width: interpolate(
            spring({ frame: frame - 55, fps, config: { damping: 200 } }),
            [0, 1],
            [0, 100]
          ),
          height: 2,
          backgroundColor: "#d4af37",
          marginTop: 30,
        }}
      />
    </AbsoluteFill>
  );
};
