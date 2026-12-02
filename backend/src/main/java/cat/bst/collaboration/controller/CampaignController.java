package cat.bst.collaboration.controller;

import cat.bst.collaboration.dto.CampaignDtos;
import cat.bst.collaboration.security.AppPrincipal;
import cat.bst.collaboration.service.CampaignService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/campaigns")
public class CampaignController {
    private final CampaignService campaignService;

    public CampaignController(CampaignService campaignService) { this.campaignService = campaignService; }

    @GetMapping
    public List<CampaignDtos.CampaignResponse> list(@AuthenticationPrincipal AppPrincipal principal) {
        return campaignService.list(principal);
    }

    @GetMapping("/{id}")
    public CampaignDtos.CampaignResponse get(@PathVariable Long id, @AuthenticationPrincipal AppPrincipal principal) {
        return campaignService.get(id, principal);
    }

    @PostMapping
    public ResponseEntity<CampaignDtos.CampaignResponse> create(
            @Valid @RequestBody CampaignDtos.CampaignRequest request,
            @RequestParam(required = false) Long organizationId,
            @AuthenticationPrincipal AppPrincipal principal) {
        var created = organizationId == null
                ? campaignService.create(request, principal)
                : campaignService.createForOrganization(request, principal, organizationId);
        return ResponseEntity.created(URI.create("/api/campaigns/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    public CampaignDtos.CampaignResponse update(@PathVariable Long id,
            @Valid @RequestBody CampaignDtos.CampaignRequest request,
            @AuthenticationPrincipal AppPrincipal principal) {
        return campaignService.update(id, request, principal);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, @AuthenticationPrincipal AppPrincipal principal) {
        campaignService.delete(id, principal);
    }

    @PatchMapping("/{id}/review")
    public CampaignDtos.CampaignResponse review(@PathVariable Long id,
            @Valid @RequestBody CampaignDtos.ReviewRequest request,
            @AuthenticationPrincipal AppPrincipal principal) {
        return campaignService.review(id, request, principal);
    }

    @GetMapping("/{id}/statistics")
    public CampaignDtos.StatisticsResponse statistics(@PathVariable Long id,
            @AuthenticationPrincipal AppPrincipal principal) {
        return campaignService.statistics(id, principal);
    }
}
