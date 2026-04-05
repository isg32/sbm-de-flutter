import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  spring,
  useVideoConfig,
  staticFile,
  Img,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";

const { fontFamily } = loadFont("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

export const Scene1Hero = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Slow Ken Burns zoom on background
  const bgScale = interpolate(frame, [0, 120], [1.1, 1.2], {
    extrapolateRight: "clamp",
  });
  const bgX = interpolate(frame, [0, 120], [0, -30]);

  // Text reveals
  const titleSpring = spring({ frame: frame - 15, fps, config: { damping: 20, stiffness: 150 } });
  const subtitleSpring = spring({ frame: frame - 35, fps, config: { damping: 25 } });
  const lineSpring = spring({ frame: frame - 25, fps, config: { damping: 200 } });

  const titleY = interpolate(titleSpring, [0, 1], [80, 0]);
  const titleOpacity = interpolate(titleSpring, [0, 1], [0, 1]);

  const subtitleY = interpolate(subtitleSpring, [0, 1], [40, 0]);
  const subtitleOpacity = interpolate(subtitleSpring, [0, 1], [0, 1]);

  const lineWidth = interpolate(lineSpring, [0, 1], [0, 200]);

  return (
    <AbsoluteFill>
      {/* Background image */}
      <AbsoluteFill>
        <Img
          src={staticFile("images/hero-building.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${bgScale}) translateX(${bgX}px)`,
          }}
        />
        {/* Gradient overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(135deg, rgba(10,15,30,0.85) 0%, rgba(10,15,30,0.5) 50%, rgba(10,15,30,0.7) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* Content */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          paddingLeft: 120,
          paddingRight: 120,
        }}
      >
        {/* Accent line */}
        <div
          style={{
            width: lineWidth,
            height: 3,
            backgroundColor: "#d4af37",
            marginBottom: 30,
          }}
        />

        {/* Title */}
        <div
          style={{
            fontFamily,
            fontSize: 110,
            fontWeight: 700,
            color: "white",
            lineHeight: 1,
            transform: `translateY(${titleY}px)`,
            opacity: titleOpacity,
            letterSpacing: "-3px",
          }}
        >
          SMART
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 110,
            fontWeight: 700,
            color: "#d4af37",
            lineHeight: 1,
            transform: `translateY(${titleY}px)`,
            opacity: titleOpacity,
            letterSpacing: "-3px",
            marginTop: 5,
          }}
        >
          SOCIETY
        </div>

        {/* Subtitle */}
        <div
          style={{
            fontFamily: "Arial, sans-serif",
            fontSize: 22,
            color: "rgba(255,255,255,0.6)",
            marginTop: 30,
            transform: `translateY(${subtitleY}px)`,
            opacity: subtitleOpacity,
            letterSpacing: 6,
            textTransform: "uppercase",
          }}
        >
          Management Redefined
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
