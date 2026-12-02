CREATE TABLE organizations (
    id BIGSERIAL PRIMARY KEY,
    type VARCHAR(32) NOT NULL,
    name VARCHAR(200) NOT NULL,
    legal_name VARCHAR(250),
    logo_storage_key VARCHAR(500),
    CONSTRAINT ck_organizations_type CHECK (type IN ('COMPANY', 'NON_PROFIT', 'EDUCATIONAL', 'PUBLIC', 'OTHER'))
);

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    organization_id BIGINT NOT NULL UNIQUE REFERENCES organizations(id),
    email VARCHAR(320) NOT NULL UNIQUE,
    display_name VARCHAR(160) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(32) NOT NULL,
    CONSTRAINT ck_users_role CHECK (role IN ('PARTNER_USER', 'BST_REVIEWER'))
);

CREATE TABLE campaigns (
    id BIGSERIAL PRIMARY KEY,
    organization_id BIGINT NOT NULL REFERENCES organizations(id),
    created_by_user_id BIGINT NOT NULL REFERENCES users(id),
    name VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    reviewed_by_user_id BIGINT REFERENCES users(id),
    review_comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_campaigns_status CHECK (status IN ('PENDING', 'ACTIVE', 'DENIED')),
    CONSTRAINT ck_campaigns_review_fields CHECK (
        (status = 'PENDING' AND reviewed_by_user_id IS NULL)
        OR (status IN ('ACTIVE', 'DENIED') AND reviewed_by_user_id IS NOT NULL)
    )
);
CREATE INDEX ix_campaigns_organization_id ON campaigns(organization_id);
CREATE INDEX ix_campaigns_status ON campaigns(status);
CREATE INDEX ix_campaigns_created_at ON campaigns(created_at DESC);

CREATE TABLE campaign_landings (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT NOT NULL UNIQUE REFERENCES campaigns(id) ON DELETE CASCADE,
    slug VARCHAR(160) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    cover_storage_key VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE offers (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT NOT NULL UNIQUE REFERENCES campaigns(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    valid_from TIMESTAMPTZ NOT NULL,
    valid_until TIMESTAMPTZ NOT NULL,
    external_offer_url VARCHAR(2048),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_offers_validity CHECK (valid_from < valid_until)
);

CREATE TABLE reward_landings (
    id BIGSERIAL PRIMARY KEY,
    offer_id BIGINT NOT NULL UNIQUE REFERENCES offers(id) ON DELETE CASCADE,
    slug VARCHAR(160) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE landing_visits (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    landing_type VARCHAR(16) NOT NULL,
    visited_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_landing_visits_type CHECK (landing_type IN ('CAMPAIGN', 'REWARD'))
);
CREATE INDEX ix_landing_visits_campaign_type_time ON landing_visits(campaign_id, landing_type, visited_at);

-- PostgreSQL cannot express the inverse half of the organization/user one-to-one
-- in a simple FK. All application creation flows create both rows atomically.
