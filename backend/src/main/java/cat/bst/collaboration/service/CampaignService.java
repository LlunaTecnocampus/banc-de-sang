package cat.bst.collaboration.service;

import cat.bst.collaboration.domain.*;
import cat.bst.collaboration.dto.CampaignDtos;
import cat.bst.collaboration.exception.ApiException;
import cat.bst.collaboration.repository.*;
import cat.bst.collaboration.security.AppPrincipal;
import java.net.URI;
import java.text.Normalizer;
import java.time.*;
import java.util.*;
import java.util.function.Predicate;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CampaignService {
    private static final Pattern SLUG_PATTERN = Pattern.compile("[a-z0-9]+(?:-[a-z0-9]+)*");

    private final CampaignRepository campaigns;
    private final OrganizationRepository organizations;
    private final UserAccountRepository users;
    private final CampaignLandingRepository campaignLandings;
    private final OfferRepository offers;
    private final RewardLandingRepository rewardLandings;
    private final LandingVisitRepository visits;
    private final FileStorageService fileStorage;

    public CampaignService(CampaignRepository campaigns, OrganizationRepository organizations, UserAccountRepository users,
                           CampaignLandingRepository campaignLandings, OfferRepository offers,
                           RewardLandingRepository rewardLandings, LandingVisitRepository visits,
                           FileStorageService fileStorage) {
        this.campaigns = campaigns;
        this.organizations = organizations;
        this.users = users;
        this.campaignLandings = campaignLandings;
        this.offers = offers;
        this.rewardLandings = rewardLandings;
        this.visits = visits;
        this.fileStorage = fileStorage;
    }

    @Transactional(readOnly = true)
    public List<CampaignDtos.CampaignResponse> list(AppPrincipal principal) {
        List<Campaign> rows = principal.role() == UserRole.BST_REVIEWER
                ? campaigns.findAllByOrderByCreatedAtDesc()
                : campaigns.findAllByOrganizationIdOrderByCreatedAtDesc(principal.organizationId());
        return rows.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CampaignDtos.CampaignResponse get(Long id, AppPrincipal principal) {
        return toResponse(accessibleCampaign(id, principal));
    }

    @Transactional
    public CampaignDtos.CampaignResponse create(CampaignDtos.CampaignRequest request, AppPrincipal principal) {
        UserAccount creator = users.findById(principal.id())
                .orElseThrow(() -> ApiException.unauthorized("User account no longer exists"));
        Organization organization = creator.getOrganization();
        if (creator.getRole() == UserRole.BST_REVIEWER) {
            throw ApiException.badRequest("BST reviewers must supply organizationId when creating a campaign");
        }
        return toResponse(createCampaign(request, creator, organization));
    }

    @Transactional
    public CampaignDtos.CampaignResponse createForOrganization(CampaignDtos.CampaignRequest request, AppPrincipal principal,
                                                                 Long organizationId) {
        if (principal.role() != UserRole.BST_REVIEWER) {
            throw ApiException.forbidden("Only BST reviewers can assign a campaign to an organization");
        }
        UserAccount creator = users.findById(principal.id())
                .orElseThrow(() -> ApiException.unauthorized("User account no longer exists"));
        Organization organization = organizations.findById(organizationId)
                .orElseThrow(() -> ApiException.notFound("Organization not found"));
        return toResponse(createCampaign(request, creator, organization));
    }

    private Campaign createCampaign(CampaignDtos.CampaignRequest request, UserAccount creator, Organization organization) {
        validateRequest(request);
        Campaign campaign = campaigns.save(new Campaign(organization, creator, request.name().trim(), request.description().trim()));
        String campaignSlug = uniqueCampaignSlug(request.campaignLanding().slug(), request.name());
        campaignLandings.save(new CampaignLanding(campaign, campaignSlug,
                request.campaignLanding().title().trim(), request.campaignLanding().body().trim()));
        Offer offer = offers.save(new Offer(campaign, request.offer().description().trim(), request.offer().validFrom(),
                request.offer().validUntil(), cleanUrl(request.offer().externalOfferUrl())));
        String rewardSlug = uniqueRewardSlug(request.rewardLanding().slug(), request.rewardLanding().title());
        rewardLandings.save(new RewardLanding(offer, rewardSlug, request.rewardLanding().title().trim(),
                request.rewardLanding().body().trim()));
        return campaign;
    }

    @Transactional
    public CampaignDtos.CampaignResponse update(Long id, CampaignDtos.CampaignRequest request, AppPrincipal principal) {
        validateRequest(request);
        Campaign campaign = accessibleCampaign(id, principal);
        campaign.update(request.name().trim(), request.description().trim());
        CampaignLanding landing = campaignLandings.findByCampaignId(id)
                .orElseThrow(() -> ApiException.notFound("Campaign landing not found"));
        Offer offer = offers.findByCampaignId(id).orElseThrow(() -> ApiException.notFound("Campaign offer not found"));
        RewardLanding reward = rewardLandings.findByOfferId(offer.getId())
                .orElseThrow(() -> ApiException.notFound("Reward landing not found"));
        landing.update(uniqueCampaignSlugForUpdate(request.campaignLanding().slug(), request.name(), landing),
                request.campaignLanding().title().trim(), request.campaignLanding().body().trim());
        offer.update(request.offer().description().trim(), request.offer().validFrom(), request.offer().validUntil(),
                cleanUrl(request.offer().externalOfferUrl()));
        reward.update(uniqueRewardSlugForUpdate(request.rewardLanding().slug(), request.rewardLanding().title(), reward),
                request.rewardLanding().title().trim(), request.rewardLanding().body().trim());
        return toResponse(campaign);
    }

    @Transactional
    public void delete(Long id, AppPrincipal principal) {
        Campaign campaign = accessibleCampaign(id, principal);
        campaignLandings.findByCampaignId(id).map(CampaignLanding::getCoverStorageKey).ifPresent(fileStorage::delete);
        campaigns.delete(campaign);
    }

    @Transactional
    public CampaignDtos.CampaignResponse review(Long id, CampaignDtos.ReviewRequest request, AppPrincipal principal) {
        if (principal.role() != UserRole.BST_REVIEWER) {
            throw ApiException.forbidden("Only BST reviewers can review campaigns");
        }
        if (request.status() == CampaignStatus.PENDING) {
            throw ApiException.badRequest("Review status must be ACTIVE or DENIED");
        }
        Campaign campaign = findCampaign(id);
        if (campaign.getStatus() != CampaignStatus.PENDING) {
            throw ApiException.conflict("Only pending campaigns can be reviewed");
        }
        campaign.review(request.status(), principal.id(), request.comment() == null ? null : request.comment().trim());
        return toResponse(campaign);
    }

    @Transactional(readOnly = true)
    public CampaignDtos.StatisticsResponse statistics(Long id, AppPrincipal principal) {
        Campaign campaign = accessibleCampaign(id, principal);
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        LocalDate fromDate = today.minusDays(27);
        Instant from = fromDate.atStartOfDay(ZoneOffset.UTC).toInstant();
        Map<LocalDate, long[]> daily = new HashMap<>();
        for (Object[] row : visits.countDailyByCampaignSince(campaign.getId(), from)) {
            LandingType type = LandingType.valueOf((String) row[0]);
            LocalDate date = row[1] instanceof java.sql.Date sqlDate ? sqlDate.toLocalDate() : LocalDate.parse(row[1].toString());
            long count = ((Number) row[2]).longValue();
            daily.computeIfAbsent(date, ignored -> new long[2])[type == LandingType.CAMPAIGN ? 0 : 1] = count;
        }
        List<CampaignDtos.DailyVisits> history = new ArrayList<>(28);
        for (int i = 0; i < 28; i++) {
            LocalDate day = fromDate.plusDays(i);
            long[] counts = daily.getOrDefault(day, new long[2]);
            history.add(new CampaignDtos.DailyVisits(day.toString(), counts[0], counts[1]));
        }
        return new CampaignDtos.StatisticsResponse(id,
                visits.countByCampaignIdAndLandingType(id, LandingType.CAMPAIGN),
                visits.countByCampaignIdAndLandingType(id, LandingType.REWARD), history);
    }

    @Transactional(readOnly = true)
    public CampaignDtos.CampaignResponse toResponse(Campaign campaign) {
        CampaignLanding landing = campaignLandings.findByCampaignId(campaign.getId())
                .orElseThrow(() -> ApiException.notFound("Campaign landing not found"));
        Offer offer = offers.findByCampaignId(campaign.getId())
                .orElseThrow(() -> ApiException.notFound("Campaign offer not found"));
        RewardLanding reward = rewardLandings.findByOfferId(offer.getId())
                .orElseThrow(() -> ApiException.notFound("Reward landing not found"));
        var campaignLandingDto = new CampaignDtos.LandingResponse(landing.getId(), landing.getSlug(),
                landing.getTitle(), landing.getBody(), fileUrl(landing.getCoverStorageKey()));
        var rewardDto = new CampaignDtos.LandingResponse(reward.getId(), reward.getSlug(), reward.getTitle(),
                reward.getBody(), null);
        var offerDto = new CampaignDtos.OfferResponse(offer.getId(), offer.getDescription(), offer.getValidFrom(),
                offer.getValidUntil(), offer.getExternalOfferUrl(), offer.isAvailable(Instant.now()), rewardDto);
        return new CampaignDtos.CampaignResponse(campaign.getId(), campaign.getName(), campaign.getDescription(),
                campaign.getStatus(), campaign.getOrganization().getId(), campaign.getOrganization().getName(),
                campaign.getCreatedBy().getId(), campaign.getReviewedByUserId(), campaign.getReviewComment(),
                campaign.getCreatedAt(), campaign.getUpdatedAt(), campaignLandingDto, offerDto);
    }

    @Transactional(readOnly = true)
    public Campaign accessibleCampaign(Long id, AppPrincipal principal) {
        Campaign campaign = findCampaign(id);
        if (principal.role() != UserRole.BST_REVIEWER
                && !Objects.equals(campaign.getOrganization().getId(), principal.organizationId())) {
            throw ApiException.notFound("Campaign not found");
        }
        return campaign;
    }

    @Transactional(readOnly = true)
    public Campaign findCampaign(Long id) {
        return campaigns.findById(id).orElseThrow(() -> ApiException.notFound("Campaign not found"));
    }

    public String fileUrl(String key) {
        return key == null ? null : "/api/files/" + key;
    }

    private void validateRequest(CampaignDtos.CampaignRequest request) {
        if (!request.offer().validFrom().isBefore(request.offer().validUntil())) {
            throw ApiException.badRequest("Offer validFrom must be earlier than validUntil");
        }
        cleanUrl(request.offer().externalOfferUrl());
    }

    private String cleanUrl(String value) {
        if (value == null || value.isBlank()) return null;
        try {
            URI uri = URI.create(value.trim());
            if (!List.of("http", "https").contains(uri.getScheme()) || uri.getHost() == null) {
                throw ApiException.badRequest("External offer URL must be an absolute HTTP or HTTPS URL");
            }
            return uri.toString();
        } catch (IllegalArgumentException ex) {
            throw ApiException.badRequest("Invalid external offer URL");
        }
    }

    private String uniqueCampaignSlug(String requested, String fallback) {
        return chooseSlug(requested, fallback, campaignLandings::existsBySlug);
    }

    private String uniqueRewardSlug(String requested, String fallback) {
        return chooseSlug(requested, fallback, rewardLandings::existsBySlug);
    }

    private String uniqueCampaignSlugForUpdate(String requested, String fallback, CampaignLanding current) {
        return chooseSlugForUpdate(requested, fallback, current.getSlug(),
                slug -> campaignLandings.existsBySlugAndIdNot(slug, current.getId()));
    }

    private String uniqueRewardSlugForUpdate(String requested, String fallback, RewardLanding current) {
        return chooseSlugForUpdate(requested, fallback, current.getSlug(),
                slug -> rewardLandings.existsBySlugAndIdNot(slug, current.getId()));
    }

    private String chooseSlugForUpdate(String requested, String fallback, String current, Predicate<String> exists) {
        if (requested == null || requested.isBlank()) return current;
        String slug = normalizeSlug(requested);
        if (exists.test(slug)) throw ApiException.conflict("Landing slug is already in use");
        return slug;
    }

    private String chooseSlug(String requested, String fallback, Predicate<String> exists) {
        if (requested != null && !requested.isBlank()) {
            String slug = normalizeSlug(requested);
            if (exists.test(slug)) throw ApiException.conflict("Landing slug is already in use");
            return slug;
        }
        String base = normalizeSlug(fallback);
        if (!exists.test(base)) return base;
        return base + "-" + UUID.randomUUID().toString().substring(0, 8);
    }

    private String normalizeSlug(String input) {
        String slug = Normalizer.normalize(input.trim().toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (slug.isBlank() || slug.length() > 160 || !SLUG_PATTERN.matcher(slug).matches()) {
            throw ApiException.badRequest("Landing slug must contain only lowercase letters, numbers, and hyphens");
        }
        return slug;
    }
}
