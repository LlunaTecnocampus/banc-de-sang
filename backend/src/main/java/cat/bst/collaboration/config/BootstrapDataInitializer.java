package cat.bst.collaboration.config;

import cat.bst.collaboration.domain.*;
import cat.bst.collaboration.repository.*;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class BootstrapDataInitializer implements ApplicationRunner {
    private final OrganizationRepository organizations;
    private final UserAccountRepository users;
    private final CampaignRepository campaigns;
    private final CampaignLandingRepository campaignLandings;
    private final OfferRepository offers;
    private final RewardLandingRepository rewardLandings;
    private final PasswordEncoder passwordEncoder;

    @Value("${bst.bootstrap.reviewer-enabled:false}") private boolean reviewerEnabled;
    @Value("${bst.bootstrap.reviewer-email:}") private String reviewerEmail;
    @Value("${bst.bootstrap.reviewer-password:}") private String reviewerPassword;
    @Value("${bst.bootstrap.reviewer-name:BST Reviewer}") private String reviewerName;

    @Value("${bst.demo-data.enabled:false}") private boolean demoEnabled;
    @Value("${bst.demo-data.mercadona-email:}") private String mercadonaEmail;
    @Value("${bst.demo-data.mercadona-password:}") private String mercadonaPassword;
    @Value("${bst.demo-data.tecnocampus-email:}") private String tecnocampusEmail;
    @Value("${bst.demo-data.tecnocampus-password:}") private String tecnocampusPassword;
    @Value("${bst.demo-data.pccomponentes-email:}") private String pccomponentesEmail;
    @Value("${bst.demo-data.pccomponentes-password:}") private String pccomponentesPassword;

    public BootstrapDataInitializer(OrganizationRepository organizations, UserAccountRepository users,
                                    CampaignRepository campaigns, CampaignLandingRepository campaignLandings,
                                    OfferRepository offers, RewardLandingRepository rewardLandings,
                                    PasswordEncoder passwordEncoder) {
        this.organizations = organizations;
        this.users = users;
        this.campaigns = campaigns;
        this.campaignLandings = campaignLandings;
        this.offers = offers;
        this.rewardLandings = rewardLandings;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        UserAccount reviewer = null;
        if (reviewerEnabled || demoEnabled) reviewer = ensureReviewer();
        if (demoEnabled) seedDemoData(reviewer);
    }

    private UserAccount ensureReviewer() {
        if (reviewerEmail == null || reviewerEmail.isBlank()) {
            throw new IllegalStateException("BST_REVIEWER_EMAIL is required when reviewer bootstrap or demo data is enabled");
        }
        String email = normalizeEmail(reviewerEmail);
        var existing = users.findByEmailIgnoreCase(email);
        if (existing.isPresent()) {
            if (existing.get().getRole() != UserRole.BST_REVIEWER) {
                throw new IllegalStateException("Configured reviewer email belongs to a non-reviewer account");
            }
            return existing.get();
        }
        requireStrongPassword(reviewerPassword, "BST_REVIEWER_PASSWORD");
        Organization bstOrganization = organizations.save(new Organization(
                OrganizationType.PUBLIC, "Banc de Sang i Teixits", "Banc de Sang i Teixits"));
        return users.save(new UserAccount(bstOrganization, email, reviewerName.trim(),
                passwordEncoder.encode(reviewerPassword), UserRole.BST_REVIEWER));
    }

    private void seedDemoData(UserAccount reviewer) {
        requireStrongPassword(mercadonaPassword, "DEMO_MERCADONA_PASSWORD");
        requireStrongPassword(tecnocampusPassword, "DEMO_TECNOCAMPUS_PASSWORD");
        requireStrongPassword(pccomponentesPassword, "DEMO_PCCOMPONENTES_PASSWORD");
        Organization mercadona = ensureOrganization("Mercadona", OrganizationType.COMPANY);
        Organization tecnocampus = ensureOrganization("TecnoCampus", OrganizationType.EDUCATIONAL);
        Organization pccomponentes = ensureOrganization("PCComponentes", OrganizationType.COMPANY);
        ensurePartner(mercadona, mercadonaEmail, "Mercadona Partner", mercadonaPassword);
        ensurePartner(tecnocampus, tecnocampusEmail, "TecnoCampus Partner", tecnocampusPassword);
        ensurePartner(pccomponentes, pccomponentesEmail, "PCComponentes Partner", pccomponentesPassword);

        seedCampaign(mercadona, "Batecs Solidaris", "Sumem batecs, compartim vida. Una campanya de Mercadona per promoure la donació de sang.",
                "batecs-solidaris", "La comunitat de Mercadona dona sang.",
                "Junts amb el Banc de Sang i Teixits, fem el pas per donar.", "Batecs Solidaris", "Moltes gràcies",
                "2026-10-10", "2026-11-11", null, CampaignStatus.ACTIVE, reviewer);
        seedCampaign(tecnocampus, "Tecnodona", "La comunitat del TecnoCampus se suma a la donació de sang.",
                "tecnodona", "La comunitat de TecnoCampus dona sang.",
                "Un petit gest que pot canviar moltes vides.", "Tecnodona", "", "2026-11-11", "2026-12-11",
                null, CampaignStatus.DENIED, reviewer);
        seedCampaign(pccomponentes, "Dona sang amb PCComponentes",
                "La nostra comunitat té el poder de donar vida. PCComponentes i el Banc de Sang i Teixits unim forces per impulsar la donació de sang.",
                "dona-sang-amb-pccomponentes", "La comunitat de PCComponentes dona sang.",
                "Junts amb el Banc de Sang i Teixits, fem el pas per donar.", "Dona i emporta’t un 10% de descompte",
                "Moltes gràcies", "2026-11-18", "2026-12-18", "https://www.pccomponentes.com/",
                CampaignStatus.ACTIVE, reviewer);
        seedCampaign(mercadona, "Batecs Solidaris · Novembre",
                "Una nova oportunitat per sumar-nos a la donació de sang.",
                "batecs-solidaris-novembre", "Batecs Solidaris · Novembre",
                "Una nova oportunitat per sumar-nos a la donació de sang.", "", "",
                "2026-11-18", "2026-12-20", null, CampaignStatus.PENDING, reviewer);
    }

    private Organization ensureOrganization(String name, OrganizationType type) {
        return organizations.findFirstByNameIgnoreCase(name)
                .orElseGet(() -> organizations.save(new Organization(type, name, name)));
    }

    private void ensurePartner(Organization organization, String email, String displayName, String password) {
        if (users.existsByOrganizationId(organization.getId())) return;
        if (email == null || email.isBlank()) throw new IllegalStateException("Demo user email is required for " + organization.getName());
        String normalized = normalizeEmail(email);
        if (users.existsByEmailIgnoreCase(normalized)) {
            throw new IllegalStateException("Configured demo user email is already assigned to another account: " + normalized);
        }
        users.save(new UserAccount(organization, normalized, displayName, passwordEncoder.encode(password), UserRole.PARTNER_USER));
    }

    private void seedCampaign(Organization organization, String name, String description,
                              String campaignSlug, String landingTitle, String landingBody,
                              String rewardTitle, String rewardBody,
                              String validFrom, String validUntil, String externalUrl,
                              CampaignStatus status, UserAccount reviewer) {
        if (campaignLandings.findBySlug(campaignSlug).isPresent()) return;
        UserAccount creator = users.findByOrganizationId(organization.getId())
                .orElseThrow(() -> new IllegalStateException("Missing demo account for " + organization.getName()));
        Campaign campaign = campaigns.save(new Campaign(organization, creator, name, description));
        if (status != CampaignStatus.PENDING) campaign.review(status, reviewer.getId(),
                status == CampaignStatus.ACTIVE ? "Seeded frontend sample approved campaign" : "Seeded frontend sample denied campaign");
        campaignLandings.save(new CampaignLanding(campaign, campaignSlug, landingTitle, landingBody));
        Instant start = LocalDate.parse(validFrom).atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant end = LocalDate.parse(validUntil).plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant().minusNanos(1);
        Offer offer = offers.save(new Offer(campaign,
                rewardTitle == null || rewardTitle.isBlank() ? "No reward" : rewardTitle,
                start, end, externalUrl));
        rewardLandings.save(new RewardLanding(offer, campaignSlug + "-recompensa",
                rewardTitle == null || rewardTitle.isBlank() ? name : rewardTitle, rewardBody == null ? "" : rewardBody));
    }

    private void requireStrongPassword(String password, String property) {
        if (password == null || password.length() < 12) {
            throw new IllegalStateException(property + " must be configured and contain at least 12 characters");
        }
    }

    private String normalizeEmail(String email) { return email.trim().toLowerCase(Locale.ROOT); }
}
