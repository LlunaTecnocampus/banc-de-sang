package cat.bst.collaboration.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "campaign_landings")
public class CampaignLanding {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "campaign_id", nullable = false, unique = true)
    private Campaign campaign;

    @Column(nullable = false, unique = true, length = 160)
    private String slug;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "text")
    private String body;

    @Column(name = "cover_storage_key", length = 500)
    private String coverStorageKey;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected CampaignLanding() {}

    public CampaignLanding(Campaign campaign, String slug, String title, String body) {
        this.campaign = campaign;
        this.slug = slug;
        this.title = title;
        this.body = body;
    }

    @PrePersist
    void onCreate() { Instant now = Instant.now(); createdAt = now; updatedAt = now; }
    @PreUpdate
    void onUpdate() { updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public Campaign getCampaign() { return campaign; }
    public String getSlug() { return slug; }
    public String getTitle() { return title; }
    public String getBody() { return body; }
    public String getCoverStorageKey() { return coverStorageKey; }
    public void setCoverStorageKey(String coverStorageKey) { this.coverStorageKey = coverStorageKey; }
    public void update(String slug, String title, String body) {
        this.slug = slug;
        this.title = title;
        this.body = body;
    }
}
