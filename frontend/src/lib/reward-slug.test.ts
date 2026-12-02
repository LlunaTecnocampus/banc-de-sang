import { describe, expect, it } from "vitest";
import { rewardSlugFromCampaignName } from "./campaigns";

describe("rewardSlugFromCampaignName", () => {
  it("normalizes the campaign name into a URL slug", () => {
    expect(rewardSlugFromCampaignName("  Batecs Solidaris d’Estiu! ")).toBe(
      "batecs-solidaris-d-estiu",
    );
  });
});
