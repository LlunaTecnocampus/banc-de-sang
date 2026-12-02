package cat.bst.collaboration.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "landing_visits")
public class LandingVisit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "campaign_id", nullable = false)
    private Campaign campaign;

    @Enumerated(EnumType.STRING)
    @Column(name = "landing_type", nullable = false, length = 16)
    private LandingType landingType;

    @Column(name = "visited_at", nullable = false)
    private Instant visitedAt;

    protected LandingVisit() {}

    public LandingVisit(Campaign campaign, LandingType landingType, Instant visitedAt) {
        this.campaign = campaign;
        this.landingType = landingType;
        this.visitedAt = visitedAt;
    }
}
