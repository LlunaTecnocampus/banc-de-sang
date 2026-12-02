package cat.bst.collaboration.repository;

import cat.bst.collaboration.domain.UserAccount;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {
    Optional<UserAccount> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByOrganizationId(Long organizationId);
    Optional<UserAccount> findByOrganizationId(Long organizationId);
    @EntityGraph(attributePaths = "organization")
    Optional<UserAccount> findWithOrganizationById(Long id);
}
