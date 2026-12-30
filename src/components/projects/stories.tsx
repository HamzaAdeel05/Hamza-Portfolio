import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { StoryId } from "@/lib/showcase";

/** One file per project, and each only loads with its own page. */
export const storyOf: Record<StoryId, ComponentType> = {
  visionary: dynamic(() => import("./visionary/VisionaryStory").then((m) => m.VisionaryStory)),
  insight: dynamic(() => import("./insight/InsightStory").then((m) => m.InsightStory)),
  momentum: dynamic(() => import("./momentum/MomentumStory").then((m) => m.MomentumStory)),
  "face-recognition": dynamic(() => import("./face/FaceStory").then((m) => m.FaceStory)),
  onegpt: dynamic(() => import("./onegpt/OnegptStory").then((m) => m.OnegptStory)),
  netflix: dynamic(() => import("./netflix/NetflixStory").then((m) => m.NetflixStory)),
  blogs: dynamic(() => import("./blogs/BlogsStory").then((m) => m.BlogsStory)),
  maple54: dynamic(() => import("./maple54/MapleStory").then((m) => m.MapleStory)),
  mediguide: dynamic(() => import("./mediguide/MediguideStory").then((m) => m.MediguideStory)),
  finwise: dynamic(() => import("./finwise/FinwiseStory").then((m) => m.FinwiseStory)),
  alaya: dynamic(() => import("./alaya/AlayaStory").then((m) => m.AlayaStory)),
  cuibex: dynamic(() => import("./cuibex/CuibexStory").then((m) => m.CuibexStory)),
};
