import { useEffect, useState } from "react";
import {
  buildLayoutPayload,
  FIXED_LAYOUT_SECTIONS,
  fetchLayout,
  saveLayout,
  type LayoutSection
} from "../../lib/adminApi";

export function LayoutPage() {
  const [sections, setSections] = useState<LayoutSection[]>(FIXED_LAYOUT_SECTIONS);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchLayout();
        if (active) {
          setSections(data.sections);
          setMessage("");
        }
      } catch {
        if (active) {
          setSections(FIXED_LAYOUT_SECTIONS);
          setMessage("布局读取失败，当前展示本地默认区块。");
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
