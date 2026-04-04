export async function fetchOverview() {
  const response = await fetch("/api/admin/overview");
  if (!response.ok) {
    throw new Error("无法加载概览数据");
  }

  return response.json();
}

export type LayoutSectionId = "volume" | "media" | "apps" | "shortcuts";

export type LayoutSection = {
  id: LayoutSectionId;
  title: string;
  actionConcept: string;
};

export type ActionItem = {
  id: string;
  name: string;
};

export type ActionCatalog = {
  appActions: ActionItem[];
  quickActions: ActionItem[];
};

export type PairedDevice = {
  id: string;
  name: string;
  platform: string;
  lastSeen: string;
};

export const FIXED_LAYOUT_SECTIONS: LayoutSection[] = [
  { id: "volume", title: "音量区块", actionConcept: "引用动作配置中心中的快捷操作" },
  { id: "media", title: "媒体区块", actionConcept: "引用动作配置中心中的快捷操作" },
  { id: "apps", title: "应用区块", actionConcept: "引用动作配置中心中的应用动作" },
  { id: "shortcuts", title: "快捷区块", actionConcept: "引用动作配置中心中的快捷操作" }
];

export function buildLayoutPayload() {
  return FIXED_LAYOUT_SECTIONS.map((section) => section.id) as readonly LayoutSectionId[];
}

export async function fetchLayout() {
  const response = await fetch("/api/admin/panel/layout");
  if (!response.ok) {
    throw new Error("布局读取失败");
  }

  const data = (await response.json()) as { sections?: Array<Partial<LayoutSection> & { id: LayoutSectionId }> };

  return {
    sections: (data.sections ?? []).map((section) => {
      const fallback = FIXED_LAYOUT_SECTIONS.find((item) => item.id === section.id);
      return {
        id: section.id,
        title: section.title ?? fallback?.title ?? section.id,
        actionConcept: section.actionConcept ?? fallback?.actionConcept ?? "引用动作配置中心中的动作"
      };
    })
  };
}

export async function saveLayout(sectionIds: readonly LayoutSectionId[] = buildLayoutPayload()) {
  const response = await fetch("/api/admin/panel/layout", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      sections: [...sectionIds]
    })
  });

  if (!response.ok) {
    throw new Error("布局保存失败");
  }
}

export async function fetchActionCatalog() {
  const response = await fetch("/api/admin/actions");
  if (!response.ok) {
    throw new Error("动作列表加载失败");
  }

  return response.json() as Promise<ActionCatalog>;
}

export async function fetchPairedDevices() {
  const response = await fetch("/api/admin/devices");
  if (!response.ok) {
    throw new Error("设备列表加载失败");
  }

  return response.json() as Promise<{ devices: PairedDevice[] }>;
}

export async function removeDeviceBinding(deviceId: string) {
  const response = await fetch(`/api/admin/devices/${encodeURIComponent(deviceId)}`, {
    method: "DELETE"
  });
  if (!response.ok) {
    throw new Error("设备解绑失败");
  }
}
