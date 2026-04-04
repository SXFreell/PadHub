export async function fetchOverview() {
  const response = await fetch("/api/admin/overview");
  if (!response.ok) {
    throw new Error("无法加载概览数据");
  }

  return response.json();
}

export function buildLayoutPayload() {
  return ["volume", "media", "apps", "shortcuts"] as const;
}

export async function saveLayout() {
  const response = await fetch("/api/admin/panel/layout", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      sections: [...buildLayoutPayload()]
    })
  });

  if (!response.ok) {
    throw new Error("布局保存失败");
  }
}
