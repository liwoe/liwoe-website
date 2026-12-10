import type { ComponentType } from "react";

export type ThumbnailVariant =
  | "debug"
  | "compiler"
  | "microcontroller"
  | "server"
  | "code"
  | "tree";

export interface BlogMeta {
  title: string;
  date: string; // ISO "YYYY-MM-DD"
  summary: string;
  tags?: string[];
  readingTime?: string;
  parentId?: string; // Omit -> sits on the central lifeline. Set -> branches off parentId.
  category?: string; // e.g. "Systems", "Microcontrollers", "Frontend"
  isRoot?: boolean; // Marks the top centered root node (defaults to earliest lifeline post)
  isCluster?: boolean; // Renders as a framed topic-cluster box (e.g. "Systems & Rust")
  branchSide?: "left" | "right"; // Optional override for left/right branch placement
  compactNode?: boolean; // Optional date-only satellite node along a sub-branch
  thumbnail?: ThumbnailVariant; // Optional schematic card icon override
}

export interface BlogModule {
  meta: BlogMeta;
  default: ComponentType;
}

export interface BlogPost extends BlogMeta {
  id: string;
  Component: ComponentType;
}

export interface PositionedNode {
  post: BlogPost;
  x: number;
  y: number;
  depth: number; // 0 = central lifeline, 1 = topic cluster / first branch, 2+ = child/sub-branch
  labelSide: "left" | "right" | "center";
  branchSide: "center" | "left" | "right";
  isRoot: boolean;
  isClusterHeader: boolean;
}

export interface GraphEdge {
  id: string;
  fromId: string;
  toId: string;
  path: string;
}

export interface YearMarker {
  year: string;
  y: number;
}

export interface LifelineLayout {
  lifelineX: number;
  lifelineStartY: number;
  lifelineEndY: number;
  axisLeftX: number;
  axisTopY: number;
  axisBottomY: number;
  nodes: PositionedNode[];
  edges: GraphEdge[];
  yearMarkers: YearMarker[];
  width: number;
  height: number;
  maxDepth: number;
}
