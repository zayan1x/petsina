declare namespace Cloudflare {
  interface Env {
    GOOGLE_MAPS_API_KEY?: string;
    DB?: D1Database;
    BUCKET?: R2Bucket;
    AUTH_MODE?: string;
    CF_ACCESS_TEAM_DOMAIN?: string;
    CF_ACCESS_AUD?: string;
    SINA_OWNER_EMAIL?: string;
    FILE_STORAGE?: string;
    APP_SURFACE?: 'mobile' | 'crm';
    CRM_URL?: string;
    MOBILE_URL?: string;
    FIREBASE_PROJECT_ID?: string;
    FIREBASE_CLIENT_EMAIL?: string;
    FIREBASE_PRIVATE_KEY?: string;
    RESEND_API_KEY?: string;
    RESEND_FROM_EMAIL?: string;
  }
}
