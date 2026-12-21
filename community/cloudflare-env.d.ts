declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    OURVOICE_OWNER_EMAIL?: string;
    BUCKET?: R2Bucket;
  }
}
