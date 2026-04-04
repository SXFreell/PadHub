import { AppsCard } from "./components/AppsCard";
import { MediaCard } from "./components/MediaCard";
import { ShortcutsCard } from "./components/ShortcutsCard";
import { VolumeCard } from "./components/VolumeCard";

export function ControlPanelScreen() {
  return (
    <>
      <VolumeCard />
      <MediaCard />
      <AppsCard />
      <ShortcutsCard />
    </>
  );
}
