import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DevicesPage } from "../features/devices/DevicesPage";
import { fetchPairedDevices, removeDeviceBinding } from "../lib/adminApi";

vi.mock("../lib/adminApi", async () => {
  const actual = await vi.importActual("../lib/adminApi");
  return {
    ...actual,
    fetchPairedDevices: vi.fn(),
    removeDeviceBinding: vi.fn()
  };
});

it("renders paired devices and supports removing a binding", async () => {
  const user = userEvent.setup();
  vi.mocked(fetchPairedDevices).mockResolvedValue({
    devices: [
      {
        id: "device-1",
        name: "Pixel 8",
        platform: "Android",
        lastSeen: "刚刚"
      }
    ]
  });
  vi.mocked(removeDeviceBinding).mockResolvedValue(undefined);

  render(<DevicesPage />);

  expect(await screen.findByText("Pixel 8")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "删除绑定" }));

  expect(removeDeviceBinding).toHaveBeenCalledWith("device-1");
  await waitFor(() => {
    expect(screen.queryByText("Pixel 8")).not.toBeInTheDocument();
  });
});
