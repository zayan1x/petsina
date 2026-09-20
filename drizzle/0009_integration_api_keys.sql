CREATE TABLE integration_api_keys (
 id TEXT PRIMARY KEY NOT NULL,
 tenant_id TEXT NOT NULL REFERENCES tenants(id),
 name TEXT NOT NULL,
 prefix TEXT NOT NULL,
 token_hash TEXT NOT NULL,
 scopes TEXT NOT NULL,
 created_by TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 last_used_at INTEGER,
 revoked_at INTEGER,
 revoked_by TEXT,
 window_start INTEGER NOT NULL DEFAULT 0,
 request_count INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX idx_integration_token_hash ON integration_api_keys(token_hash);
CREATE INDEX idx_integration_tenant ON integration_api_keys(tenant_id,created_at);
