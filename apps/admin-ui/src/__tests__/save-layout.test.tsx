import { buildLayoutPayload } from "../lib/adminApi";

it("buildLayoutPayload returns fixed panel sections in order", () => {
  expect(buildLayoutPayload()).toEqual([
    "volume",
    "media",
    "apps",
    "shortcuts"
  ]);
});
