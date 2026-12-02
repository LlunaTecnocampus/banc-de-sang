package cat.bst.collaboration.service;

import cat.bst.collaboration.domain.UserRole;
import cat.bst.collaboration.exception.ApiException;
import cat.bst.collaboration.repository.*;
import cat.bst.collaboration.security.AppPrincipal;
import java.util.Objects;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileManagementService {
    public record UploadResponse(String key, String url) {}

    private final FileStorageService storage;
    private final OrganizationRepository organizations;
    private final CampaignLandingRepository landings;
    private final CampaignService campaignService;

    public FileManagementService(FileStorageService storage, OrganizationRepository organizations,
                                CampaignLandingRepository landings, CampaignService campaignService) {
        this.storage = storage;
        this.organizations = organizations;
        this.landings = landings;
        this.campaignService = campaignService;
    }

    @Transactional
    public UploadResponse uploadLogo(Long organizationId, MultipartFile file, AppPrincipal principal) {
        var organization = organizations.findById(organizationId)
                .orElseThrow(() -> ApiException.notFound("Organization not found"));
        if (principal.role() != UserRole.BST_REVIEWER && !Objects.equals(principal.organizationId(), organizationId)) {
            throw ApiException.notFound("Organization not found");
        }
        String oldKey = organization.getLogoStorageKey();
        String key = storage.store(file, "organizations");
        organization.setLogoStorageKey(key);
        storage.delete(oldKey);
        return new UploadResponse(key, "/api/files/" + key);
    }

    @Transactional
    public UploadResponse uploadCover(Long campaignId, MultipartFile file, AppPrincipal principal) {
        campaignService.accessibleCampaign(campaignId, principal);
        var landing = landings.findByCampaignId(campaignId)
                .orElseThrow(() -> ApiException.notFound("Campaign landing not found"));
        String oldKey = landing.getCoverStorageKey();
        String key = storage.store(file, "campaigns");
        landing.setCoverStorageKey(key);
        storage.delete(oldKey);
        return new UploadResponse(key, "/api/files/" + key);
    }

}
