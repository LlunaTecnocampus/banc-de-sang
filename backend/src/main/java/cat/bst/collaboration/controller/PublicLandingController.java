package cat.bst.collaboration.controller;

import cat.bst.collaboration.dto.PublicLandingDtos;
import cat.bst.collaboration.service.PublicLandingService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
public class PublicLandingController {
    private final PublicLandingService publicLandingService;

    public PublicLandingController(PublicLandingService publicLandingService) {
        this.publicLandingService = publicLandingService;
    }

    @GetMapping("/campaigns/{slug}")
    public PublicLandingDtos.CampaignLandingResponse campaign(@PathVariable String slug) {
        return publicLandingService.campaignLanding(slug);
    }

    @GetMapping("/rewards/{slug}")
    public PublicLandingDtos.RewardLandingResponse reward(@PathVariable String slug) {
        return publicLandingService.rewardLanding(slug);
    }
}
