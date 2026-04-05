import { AbsoluteFill } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import { Scene1Hero } from "./scenes/Scene1Hero";
import { Scene2Features } from "./scenes/Scene2Features";
import { Scene3Stats } from "./scenes/Scene3Stats";
import { Scene4Aerial } from "./scenes/Scene4Aerial";
import { Scene5CTA } from "./scenes/Scene5CTA";
import { PersistentOverlay } from "./components/PersistentOverlay";

export const MainVideo = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0f1e" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={120}>
          <Scene1Hero />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 20 })}
        />
        <TransitionSeries.Sequence durationInFrames={90}>
          <Scene2Features />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: 15 })}
        />
        <TransitionSeries.Sequence durationInFrames={80}>
          <Scene3Stats />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 15 })}
        />
        <TransitionSeries.Sequence durationInFrames={100}>
          <Scene4Aerial />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 20 })}
        />
        <TransitionSeries.Sequence durationInFrames={110}>
          <Scene5CTA />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <PersistentOverlay />
    </AbsoluteFill>
  );
};
