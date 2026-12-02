package cat.bst.collaboration.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "organizations")
public class Organization {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private OrganizationType type;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "legal_name", length = 250)
    private String legalName;

    @Column(name = "logo_storage_key", length = 500)
    private String logoStorageKey;

    protected Organization() {}

    public Organization(OrganizationType type, String name, String legalName) {
        this.type = type;
        this.name = name;
        this.legalName = legalName;
    }

    public Long getId() { return id; }
    public OrganizationType getType() { return type; }
    public String getName() { return name; }
    public String getLegalName() { return legalName; }
    public String getLogoStorageKey() { return logoStorageKey; }
    public void setLogoStorageKey(String logoStorageKey) { this.logoStorageKey = logoStorageKey; }
}
