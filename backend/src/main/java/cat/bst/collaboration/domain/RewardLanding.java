package cat.bst.collaboration.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "reward_landings")
public class RewardLanding {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "offer_id", nullable = false, unique = true)
    private Offer offer;

    @Column(nullable = false, unique = true, length = 160)
    private String slug;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "text")
    private String body;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected RewardLanding() {}

    public RewardLanding(Offer offer, String slug, String title, String body) {
        this.offer = offer;
        this.slug = slug;
        this.title = title;
        this.body = body;
    }

    @PrePersist
    void onCreate() { Instant now = Instant.now(); createdAt = now; updatedAt = now; }
    @PreUpdate
    void onUpdate() { updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public Offer getOffer() { return offer; }
    public String getSlug() { return slug; }
    public String getTitle() { return title; }
    public String getBody() { return body; }
    public void update(String slug, String title, String body) {
        this.slug = slug;
        this.title = title;
        this.body = body;
    }
}
