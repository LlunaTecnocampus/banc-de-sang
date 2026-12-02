package cat.bst.collaboration.dto;

import cat.bst.collaboration.domain.OrganizationType;
import cat.bst.collaboration.domain.UserRole;
import jakarta.validation.constraints.*;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank @Email @Size(max = 320) String email,
            @NotBlank @Size(min = 12, max = 128) String password,
            @NotBlank @Size(max = 160) String displayName,
            @NotNull OrganizationType organizationType,
            @NotBlank @Size(max = 200) String organizationName,
            @Size(max = 250) String legalName) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record UserResponse(Long id, Long organizationId, String email, String displayName, UserRole role,
                               String organizationName) {}
    public record AuthResponse(String token, String tokenType, UserResponse user) {}
}
