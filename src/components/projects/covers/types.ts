import type { ComponentType } from "react";

export interface ProjectCoverProps {
  /** Whether this slide is currently visible (pauses RAF when false to save CPU) */
  isActive: boolean;
}

export interface ProjectCoverSlide {
  id: string;
  label: string;
  component: ComponentType<ProjectCoverProps>;
}
