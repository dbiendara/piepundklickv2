import React from "react";
import type { StageElement } from "../../schema/manifest";
import type { VideoFormat } from "../../theme/theme";
import { StageElementRenderer } from "../components/StageElementRenderer";
import { BrandIntroScene, BrandOutroScene } from "./BrandScenes";
import { GenericSummaryScene, STORY_SCENES } from "./StoryScenes";

interface SceneRendererProps {
  scene: string;
  elements?: StageElement[];
  format: VideoFormat;
  isSpeaking?: boolean;
}

/**
 * Zentraler Szenen-Dispatcher:
 * - Rendert Brand-Szenen (`brand_intro`, `brand_outro`, `brand_short_outro`)
 * - Rendert alle 17 Story-Szenen aus `STORY_SCENES`
 * - Fällt bei unbekannten v1-Szenennamen sauber auf `GenericSummaryScene` zurück
 * - Rendert IMMER zusätzlich `elements[]` darüber via `StageElementRenderer`!
 */
export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  elements,
  format,
  isSpeaking = false,
}) => {
  const renderBaseScene = () => {
    if (scene === "brand_intro") {
      return <BrandIntroScene isSpeaking={isSpeaking} />;
    }
    if (scene === "brand_outro") {
      return <BrandOutroScene format={format} shortOutro={false} isSpeaking={isSpeaking} />;
    }
    if (scene === "brand_short_outro") {
      return <BrandOutroScene format={format} shortOutro={true} isSpeaking={isSpeaking} />;
    }

    const StoryComponent = STORY_SCENES[scene] ?? GenericSummaryScene;
    return <StoryComponent isSpeaking={isSpeaking} />;
  };

  return (
    <g>
      {renderBaseScene()}
      <StageElementRenderer elements={elements} isSpeaking={isSpeaking} />
    </g>
  );
};
