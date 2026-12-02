package cat.bst.collaboration.repository;

import cat.bst.collaboration.domain.Offer;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OfferRepository extends JpaRepository<Offer, Long> {
    Optional<Offer> findByCampaignId(Long campaignId);
}
