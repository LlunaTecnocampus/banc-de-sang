package cat.bst.collaboration.dto;

import cat.bst.collaboration.domain.CampaignStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public final class CampaignDtos {
    private CampaignDtos() {}

    public record LandingInput(
            @Size(max = 160) String slug,
            @NotBlank @Size(max = 200) String title,
            @NotBlank @Size(max = 10000) String body) {}

    public record OfferInput(
            @NotBlank @Size(max = 5000) String description,
            @NotNull Instant validFrom,
            @NotNull Instant validUntil,
            @Size(max = 2048) String externalOfferUrl) {}

    public record CampaignRequest(
            @NotBlank @Size(max = 200) String name,
            @NotBlank @Size(max = 10000) String description,
            @NotNull @Valid LandingInput campaignLanding,
            @NotNull @Valid OfferInput offer,
            @NotNull @Valid LandingInput rewardLanding) {}

    public record ReviewRequest(@NotNull CampaignStatus status, @Size(max = 5000) String comment) {}
    public record LandingResponse(Long id, String slug, String title, String body, String coverUrl) {}
    public record OfferResponse(Long id, String description, Instant validFrom, Instant validUntil,
                                String externalOfferUrl, boolean available, LandingResponse rewardLanding) {}
    public record OrganizationResponse(Long id, String name, String legalName, String logoUrl) {}
    public record CampaignResponse(
            Long id, String name, String description, CampaignStatus status,
            Long organizationId, String organizationName, Long createdByUserId,
            Long reviewedByUserId, String reviewComment, Instant createdAt, Instant updatedAt,
            LandingResponse campaignLanding, OfferResponse offer) {}

    public record DailyVisits(String date, long campaignLandingVisits, long rewardLandingVisits) {}
    public record StatisticsResponse(Long campaignId, long campaignLandingVisits, long rewardLandingVisits,
                                     List<DailyVisits> dailyVisits) {}
}
