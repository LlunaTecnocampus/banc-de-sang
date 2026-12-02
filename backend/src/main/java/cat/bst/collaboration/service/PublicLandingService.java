package cat.bst.collaboration.service;

import cat.bst.collaboration.domain.*;
import cat.bst.collaboration.dto.CampaignDtos;
import cat.bst.collaboration.dto.PublicLandingDtos;
import cat.bst.collaboration.exception.ApiException;
import cat.bst.collaboration.repository.*;
import java.time.Instant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PublicLandingService {
    private final CampaignLandingRepository campaignLandings;
    private final RewardLandingRepository rewardLandings;
    private final LandingVisitRepository visits;
    private final CampaignService campaignService;

    public PublicLandingService(CampaignLandingRepository campaignLandings, RewardLandingRepository rewardLandings,
                                LandingVisitRepository visits, CampaignService campaignService) {
        this.campaignLandings = campaignLandings;
        this.rewardLandings = rewardLandings;
        this.visits = visits;
        this.campaignService = campaignService;
    }

    @Transactional
    public PublicLandingDtos.CampaignLandingResponse campaignLanding(String slug) {
        CampaignLanding landing = campaignLandings.findBySlug(slug)
                .orElseThrow(() -> ApiException.notFound("Campaign landing not found"));
        Campaign campaign = landing.getCampaign();
        requireActive(campaign);
        visits.save(new LandingVisit(campaign, LandingType.CAMPAIGN, Instant.now()));
        Organization organization = campaign.getOrganization();
        var organizationDto = new CampaignDtos.OrganizationResponse(organization.getId(), organization.getName(),
                organization.getLegalName(), campaignService.fileUrl(organization.getLogoStorageKey()));
        return new PublicLandingDtos.CampaignLandingResponse(landing.getSlug(), landing.getTitle(), landing.getBody(),
                campaignService.fileUrl(landing.getCoverStorageKey()), organizationDto, campaignService.toResponse(campaign));
    }

    @Transactional
    public PublicLandingDtos.RewardLandingResponse rewardLanding(String slug) {
        RewardLanding landing = rewardLandings.findBySlug(slug)
                .orElseThrow(() -> ApiException.notFound("Reward landing not found"));
        Offer offer = landing.getOffer();
        Campaign campaign = offer.getCampaign();
        requireActive(campaign);
        visits.save(new LandingVisit(campaign, LandingType.REWARD, Instant.now()));
        Instant now = Instant.now();
        Organization organization = campaign.getOrganization();
        var organizationDto = new CampaignDtos.OrganizationResponse(organization.getId(), organization.getName(),
                organization.getLegalName(), campaignService.fileUrl(organization.getLogoStorageKey()));
        return new PublicLandingDtos.RewardLandingResponse(landing.getSlug(), landing.getTitle(), landing.getBody(),
                campaign.getName(), organizationDto, offer.getExternalOfferUrl(),
                offer.getValidFrom(), offer.getValidUntil(), offer.isAvailable(now));
    }

    private void requireActive(Campaign campaign) {
        if (campaign.getStatus() != CampaignStatus.ACTIVE) {
            throw ApiException.notFound("Landing page not found");
        }
    }
}
