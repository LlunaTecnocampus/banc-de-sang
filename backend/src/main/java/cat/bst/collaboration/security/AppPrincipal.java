package cat.bst.collaboration.security;

import cat.bst.collaboration.domain.UserRole;

public record AppPrincipal(Long id, Long organizationId, String email, UserRole role) {}
