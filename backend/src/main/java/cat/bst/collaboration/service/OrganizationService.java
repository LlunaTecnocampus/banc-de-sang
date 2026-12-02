package cat.bst.collaboration.service;

import cat.bst.collaboration.domain.UserRole;
import cat.bst.collaboration.dto.CampaignDtos;
import cat.bst.collaboration.exception.ApiException;
import cat.bst.collaboration.repository.OrganizationRepository;
import cat.bst.collaboration.security.AppPrincipal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrganizationService {
    private final OrganizationRepository organizations;

    public OrganizationService(OrganizationRepository organizations) { this.organizations = organizations; }

    @Transactional(readOnly = true)
    public List<CampaignDtos.OrganizationResponse> list(AppPrincipal principal) {
        var rows = principal.role() == UserRole.BST_REVIEWER
                ? organizations.findAll()
                : List.of(organizations.findById(principal.organizationId())
                    .orElseThrow(() -> ApiException.notFound("Organization not found")));
        return rows.stream().map(organization -> new CampaignDtos.OrganizationResponse(
                organization.getId(), organization.getName(), organization.getLegalName(),
                organization.getLogoStorageKey() == null ? null : "/api/files/" + organization.getLogoStorageKey()))
                .toList();
    }
}
