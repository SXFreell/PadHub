import type { PanelAction } from "../../../lib/api";
import { ActionCard } from "./ActionCard";

type ShortcutsCardProps = {
  actions: PanelAction[];
  onTrigger: (actionId: string) => void;
};

export function ShortcutsCard({ actions, onTrigger }: ShortcutsCardProps) {
  return <ActionCard actions={actions} onTrigger={onTrigger} title="快捷操作" />;
}
