import type { PanelAction } from "../../../lib/api";
import { ActionCard } from "./ActionCard";

type AppsCardProps = {
  actions: PanelAction[];
  onTrigger: (actionId: string) => void;
};

export function AppsCard({ actions, onTrigger }: AppsCardProps) {
  return <ActionCard actions={actions} onTrigger={onTrigger} title="应用启动" />;
}
