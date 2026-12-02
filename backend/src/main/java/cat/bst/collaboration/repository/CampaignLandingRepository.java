package cat.bst.collaboration.repository;

import cat.bst.collaboration.domain.CampaignLanding;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CampaignLandingRepository extends JpaRepository<CampaignLanding, Long> {
    boolean existsBySlug(String slug);
    boolean existsBySlugAndIdNot(String slug, Long id);
    @EntityGraph(attributePaths = {"campaign", "campaign.organization", "campaign.createdBy"})
    Optional<CampaignLanding> findBySlug(String slug);
    Optional<CampaignLanding> findByCampaignId(Long campaignId);
}
