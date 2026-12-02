package cat.bst.collaboration.repository;

import cat.bst.collaboration.domain.RewardLanding;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RewardLandingRepository extends JpaRepository<RewardLanding, Long> {
    boolean existsBySlug(String slug);
    boolean existsBySlugAndIdNot(String slug, Long id);
    @EntityGraph(attributePaths = {"offer", "offer.campaign", "offer.campaign.organization", "offer.campaign.createdBy"})
    Optional<RewardLanding> findBySlug(String slug);
    Optional<RewardLanding> findByOfferId(Long offerId);
}
