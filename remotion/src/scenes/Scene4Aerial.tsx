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
  weights: ["600", "700"],
  subsets: ["latin"],
});

export const Scene4Aerial = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Slow parallax zoom
  const bgScale = interpolate(frame, [0, 100], [1.15, 1.25], {
    extrapolateRight: "clamp",
  });

  const textSpring = spring({ frame: frame - 10, fps, config: { damping: 25 } });
  const textOpacity = interpolate(textSpring, [0, 1], [0, 1]);
  const textX = interpolate(textSpring, [0, 1], [100, 0]);

  const lineSpring = spring({ frame: frame - 20, fps, config: { damping: 200 } });
  const lineW = interpolate(lineSpring, [0, 1], [0, 120]);

  return (
    <AbsoluteFill>
      {/* Aerial background */}
      <Img
        src={staticFile("images/aerial-view.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${bgScale})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(90deg, rgba(10,15,30,0.9) 0%, rgba(10,15,30,0.3) 60%, rgba(10,15,30,0.6) 100%)",
        }}
      />

      {/* Text overlay */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          paddingLeft: 120,
        }}
      >
        <div
          style={{
            width: lineW,
            height: 3,
            backgroundColor: "#d4af37",
            marginBottom: 24,
          }}
        />
        <div
          style={{
            fontFamily,
            fontSize: 56,
            fontWeight: 700,
            color: "white",
            opacity: textOpacity,
            transform: `translateX(${textX}px)`,
            lineHeight: 1.15,
          }}
        >
          Your Community,
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 56,
            fontWeight: 700,
            color: "#d4af37",
            opacity: textOpacity,
            transform: `translateX(${textX}px)`,
            lineHeight: 1.15,
            marginTop: 8,
          }}
        >
          Elevated.
        </div>
        <div
          style={{
            fontFamily: "Arial, sans-serif",
            fontSize: 18,
            color: "rgba(255,255,255,0.5)",
            marginTop: 20,
            opacity: textOpacity,
            maxWidth: 500,
            lineHeight: 1.6,
          }}
        >
          From billing to bookings, complaints to compliance — everything under one roof.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
