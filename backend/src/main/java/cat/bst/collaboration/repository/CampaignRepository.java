package cat.bst.collaboration.repository;

import cat.bst.collaboration.domain.Campaign;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CampaignRepository extends JpaRepository<Campaign, Long> {
    @EntityGraph(attributePaths = {"organization", "createdBy"})
    List<Campaign> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"organization", "createdBy"})
    List<Campaign> findAllByOrganizationIdOrderByCreatedAtDesc(Long organizationId);

}
