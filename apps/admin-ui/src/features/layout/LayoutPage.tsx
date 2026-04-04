import { useState } from "react";
import { saveLayout } from "../../lib/adminApi";

export function LayoutPage() {
  const [message, setMessage] = useState("");

  async function handleSave() {
    try {
      await saveLayout();
      setMessage("固定四区块布局已同步到 Agent。");
    } catch {
      setMessage("同步失败，请稍后重试。");
    }
  }

  return (
    <section>
      <h2>布局与卡片</h2>
      <p>布置屏幕组件与卡片、配置展示顺序、卡片动作等。</p>
      <button type="button" onClick={handleSave}>
        同步固定四区块布局
      </button>
      {message ? <p>{message}</p> : null}
    </section>
  );
}
