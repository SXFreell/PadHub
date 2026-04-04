import type { PanelAction } from "../../../lib/api";
import { ActionCard } from "./ActionCard";

type MediaCardProps = {
  actions: PanelAction[];
  onTrigger: (actionId: string) => void;
};

export function MediaCard({ actions, onTrigger }: MediaCardProps) {
  return <ActionCard actions={actions} onTrigger={onTrigger} title="媒体控制" />;
}
