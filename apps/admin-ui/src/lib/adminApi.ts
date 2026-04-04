export async function fetchOverview() {
  const response = await fetch("/api/admin/overview");
  if (!response.ok) {
    throw new Error("无法加载概览数据");
  }

  return response.json();
}
