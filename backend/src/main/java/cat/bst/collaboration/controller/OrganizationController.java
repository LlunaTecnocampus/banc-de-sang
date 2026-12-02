package cat.bst.collaboration.controller;

import cat.bst.collaboration.dto.CampaignDtos;
import cat.bst.collaboration.security.AppPrincipal;
import cat.bst.collaboration.service.OrganizationService;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/organizations")
public class OrganizationController {
    private final OrganizationService organizationService;

    public OrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @GetMapping
    public List<CampaignDtos.OrganizationResponse> list(@AuthenticationPrincipal AppPrincipal principal) {
        return organizationService.list(principal);
    }
}
