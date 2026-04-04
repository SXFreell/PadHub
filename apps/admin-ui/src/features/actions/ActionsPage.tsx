import { buildLayoutPayload } from "../../lib/adminApi";

export function ActionsPage() {
  const sections = buildLayoutPayload();

  return (
    <section>
      <h2>应用与快捷操作</h2>
      <p>这里会展示常用应用和快捷命令。</p>
      <p>当前固定区块：{sections.join(" / ")}</p>
    </section>
  );
}
