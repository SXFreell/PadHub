import { useEffect, useState } from "react";
import { buildLayoutPayload, fetchLayout, saveLayout, type LayoutSection } from "../../lib/adminApi";

export function LayoutPage() {
  const [sections, setSections] = useState<LayoutSection[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchLayout();
        if (active) {
          setSections(data.sections);
        }
      } catch {
        if (active) {
          setSections([
            { id: "volume", title: "音量区块", actionConcept: "引用动作配置中心中的快捷操作" },
            { id: "media", title: "媒体区块", actionConcept: "引用动作配置中心中的快捷操作" },
            { id: "apps", title: "应用区块", actionConcept: "引用动作配置中心中的应用动作" },
            { id: "shortcuts", title: "快捷区块", actionConcept: "引用动作配置中心中的快捷操作" }
          ]);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleSave() {
    try {
      await saveLayout(buildLayoutPayload());
      setMessage("固定四区块布局已同步到 Agent。");
    } catch {
      setMessage("同步失败，请稍后重试。");
    }
  }

  return (
    <section>
      <h2>布局与卡片</h2>
      <p>固定四区块布局保持不变，区块动作统一引用“动作配置中心”。</p>
      <ul>
        {sections.map((section) => (
          <li key={section.id}>
            <strong>{section.title}</strong>：{section.actionConcept}
          </li>
        ))}
      </ul>
      <button type="button" onClick={handleSave}>
        同步固定四区块布局
      </button>
      {message ? <p>{message}</p> : null}
    </section>
  );
}
