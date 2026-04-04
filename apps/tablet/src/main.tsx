import { createRoot } from "react-dom/client";
import App from "./app/App";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("找不到 root 容器");
}

createRoot(rootElement).render(<App />);
