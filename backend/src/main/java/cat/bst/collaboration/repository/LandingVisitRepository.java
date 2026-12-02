package cat.bst.collaboration.repository;

import cat.bst.collaboration.domain.LandingType;
import cat.bst.collaboration.domain.LandingVisit;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LandingVisitRepository extends JpaRepository<LandingVisit, Long> {
    long countByCampaignIdAndLandingType(Long campaignId, LandingType type);

    @Query(value = "select landing_type, (visited_at at time zone 'UTC')::date as visit_day, count(*) " +
            "from landing_visits where campaign_id = :campaignId and visited_at >= :from " +
            "group by landing_type, visit_day", nativeQuery = true)
    List<Object[]> countDailyByCampaignSince(@Param("campaignId") Long campaignId, @Param("from") Instant from);
}
