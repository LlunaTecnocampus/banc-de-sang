package cat.bst.collaboration.dto;

import java.time.Instant;

public final class PublicLandingDtos {
    private PublicLandingDtos() {}

    public record CampaignLandingResponse(
            String slug, String title, String body, String coverUrl,
            CampaignDtos.OrganizationResponse organization, CampaignDtos.CampaignResponse campaign) {}

    public record RewardLandingResponse(
            String slug, String title, String body, String campaignName,
            String organizationName, String externalOfferUrl,
            Instant validFrom, Instant validUntil, boolean available) {}
}
