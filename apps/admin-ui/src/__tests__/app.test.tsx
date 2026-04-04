import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

it("renders configuration shell with key sections", async () => {
  const user = userEvent.setup();
  render(<App />);

  expect(screen.getByText("PadHub 配置中心")).toBeInTheDocument();
  const nav = screen.getByRole("navigation");
  expect(within(nav).getByText("布局与卡片")).toBeInTheDocument();

  expect(screen.getByRole("heading", { name: "概览" })).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "布局与卡片" })
  ).not.toBeInTheDocument();

  const layoutButton = within(nav).getByRole("button", {
    name: "布局与卡片"
  });
  await user.click(layoutButton);

  expect(
    screen.getByRole("heading", { name: "布局与卡片" })
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "概览" })
  ).not.toBeInTheDocument();
});
