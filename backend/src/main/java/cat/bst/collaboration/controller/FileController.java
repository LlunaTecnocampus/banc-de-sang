package cat.bst.collaboration.controller;

import cat.bst.collaboration.security.AppPrincipal;
import cat.bst.collaboration.service.FileManagementService;
import cat.bst.collaboration.service.FileStorageService;
import jakarta.validation.constraints.NotNull;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@Validated
@RequestMapping("/api/files")
public class FileController {
    private final FileStorageService storage;
    private final FileManagementService fileManagement;

    public FileController(FileStorageService storage, FileManagementService fileManagement) {
        this.storage = storage;
        this.fileManagement = fileManagement;
    }

    @PostMapping(value = "/organizations/{organizationId}/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public FileManagementService.UploadResponse uploadLogo(@PathVariable Long organizationId,
            @RequestPart("file") @NotNull MultipartFile file,
            @AuthenticationPrincipal AppPrincipal principal) {
        return fileManagement.uploadLogo(organizationId, file, principal);
    }

    @PostMapping(value = "/campaigns/{campaignId}/cover", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public FileManagementService.UploadResponse uploadCover(@PathVariable Long campaignId,
            @RequestPart("file") @NotNull MultipartFile file,
            @AuthenticationPrincipal AppPrincipal principal) {
        return fileManagement.uploadCover(campaignId, file, principal);
    }

    @GetMapping("/{category}/{filename}")
    public ResponseEntity<Resource> getFile(@PathVariable String category, @PathVariable String filename) {
        String key = category + "/" + filename;
        Resource resource = storage.load(key);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(storage.contentType(key)))
                .cacheControl(CacheControl.noCache())
                .header("X-Content-Type-Options", "nosniff")
                .body(resource);
    }

}
