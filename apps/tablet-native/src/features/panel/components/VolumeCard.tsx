import type { PanelAction } from "../../../lib/api";
import { ActionCard } from "./ActionCard";

type VolumeCardProps = {
  actions: PanelAction[];
  onTrigger: (actionId: string) => void;
};

export function VolumeCard({ actions, onTrigger }: VolumeCardProps) {
  return <ActionCard actions={actions} onTrigger={onTrigger} title="音量" />;
}
