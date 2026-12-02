package cat.bst.collaboration.service;

import cat.bst.collaboration.domain.Organization;
import cat.bst.collaboration.domain.UserAccount;
import cat.bst.collaboration.domain.UserRole;
import cat.bst.collaboration.dto.AuthDtos;
import cat.bst.collaboration.exception.ApiException;
import cat.bst.collaboration.repository.OrganizationRepository;
import cat.bst.collaboration.repository.UserAccountRepository;
import cat.bst.collaboration.security.JwtService;
import java.util.Locale;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserAccountRepository users;
    private final OrganizationRepository organizations;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserAccountRepository users, OrganizationRepository organizations,
                      PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.organizations = organizations;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (users.existsByEmailIgnoreCase(email)) throw ApiException.conflict("Email is already registered");
        Organization organization = organizations.save(new Organization(
                request.organizationType(), request.organizationName().trim(),
                request.legalName() == null ? null : request.legalName().trim()));
        UserAccount user = users.save(new UserAccount(organization, email, request.displayName().trim(),
                passwordEncoder.encode(request.password()), UserRole.PARTNER_USER));
        return authResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        UserAccount user = users.findByEmailIgnoreCase(normalizeEmail(request.email()))
                .filter(candidate -> passwordEncoder.matches(request.password(), candidate.getPasswordHash()))
                .orElseThrow(() -> ApiException.unauthorized("Invalid email or password"));
        return authResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserResponse currentUser(Long id) {
        return users.findById(id).map(this::toUserResponse)
                .orElseThrow(() -> ApiException.unauthorized("User account no longer exists"));
    }

    public AuthDtos.UserResponse toUserResponse(UserAccount user) {
        var organization = user.getOrganization();
        return new AuthDtos.UserResponse(user.getId(), organization.getId(),
                user.getEmail(), user.getDisplayName(), user.getRole(),
                organization.getName());
    }

    private AuthDtos.AuthResponse authResponse(UserAccount user) {
        return new AuthDtos.AuthResponse(jwtService.createToken(user), "Bearer", toUserResponse(user));
    }

    private String normalizeEmail(String email) { return email.trim().toLowerCase(Locale.ROOT); }
}
