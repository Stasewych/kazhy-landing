import "./index.css";
import { Composition } from "remotion";
import { HeroScene } from "./kazhy/HeroScene";
import { IslandStates } from "./kazhy/IslandStates";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HeroScene"
        component={HeroScene}
        durationInFrames={360}
        fps={30}
        width={1600}
        height={1000}
      />
      <Composition
        id="IslandStates"
        component={IslandStates}
        durationInFrames={300}
        fps={30}
        width={1000}
        height={640}
      />
    </>
  );
};
