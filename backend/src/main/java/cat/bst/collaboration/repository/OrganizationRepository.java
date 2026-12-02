package cat.bst.collaboration.repository;

import cat.bst.collaboration.domain.Organization;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrganizationRepository extends JpaRepository<Organization, Long> {
    Optional<Organization> findFirstByNameIgnoreCase(String name);
}
