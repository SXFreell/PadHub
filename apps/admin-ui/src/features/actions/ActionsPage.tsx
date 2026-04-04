import { useEffect, useState } from "react";
import { fetchActionCatalog, type ActionCatalog } from "../../lib/adminApi";

export function ActionsPage() {
  const [catalog, setCatalog] = useState<ActionCatalog>({
    appActions: [],
    quickActions: []
  });
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadActions() {
      try {
        const data = await fetchActionCatalog();
        if (active) {
          setCatalog(data);
        }
      } catch {
        if (active) {
          setError("动作列表加载失败，请稍后重试。");
        }
      }
    }

    void loadActions();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <h2>动作配置中心</h2>
      <p>这里是唯一的动作配置入口，布局区块只引用这里的动作。</p>
      {error ? <p>{error}</p> : null}
      <article>
        <h3>应用动作</h3>
        <ul>
          {catalog.appActions.length === 0 ? <li>暂无应用动作</li> : null}
          {catalog.appActions.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      </article>
      <article>
        <h3>快捷操作</h3>
        <ul>
          {catalog.quickActions.length === 0 ? <li>暂无快捷操作</li> : null}
          {catalog.quickActions.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      </article>
    </section>
  );
}
