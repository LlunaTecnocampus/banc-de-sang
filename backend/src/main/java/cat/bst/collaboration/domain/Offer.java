package cat.bst.collaboration.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "offers")
public class Offer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "campaign_id", nullable = false, unique = true)
    private Campaign campaign;

    @Column(nullable = false, columnDefinition = "text")
    private String description;

    @Column(name = "valid_from", nullable = false)
    private Instant validFrom;

    @Column(name = "valid_until", nullable = false)
    private Instant validUntil;

    @Column(name = "external_offer_url", length = 2048)
    private String externalOfferUrl;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Offer() {}

    public Offer(Campaign campaign, String description, Instant validFrom, Instant validUntil, String externalOfferUrl) {
        this.campaign = campaign;
        this.description = description;
        this.validFrom = validFrom;
        this.validUntil = validUntil;
        this.externalOfferUrl = externalOfferUrl;
    }

    @PrePersist
    void onCreate() { Instant now = Instant.now(); createdAt = now; updatedAt = now; }
    @PreUpdate
    void onUpdate() { updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public Campaign getCampaign() { return campaign; }
    public String getDescription() { return description; }
    public Instant getValidFrom() { return validFrom; }
    public Instant getValidUntil() { return validUntil; }
    public String getExternalOfferUrl() { return externalOfferUrl; }
    public boolean isAvailable(Instant at) { return !at.isBefore(validFrom) && at.isBefore(validUntil); }

    public void update(String description, Instant validFrom, Instant validUntil, String externalOfferUrl) {
        this.description = description;
        this.validFrom = validFrom;
        this.validUntil = validUntil;
        this.externalOfferUrl = externalOfferUrl;
    }
}
