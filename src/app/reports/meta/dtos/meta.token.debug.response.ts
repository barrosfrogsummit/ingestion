interface GranularScope {
  scope: string;
}

export default interface DebugTokenResponse {
  data: {
    app_id: string;
    type: string;
    application: string;
    data_access_expires_at: number;
    expires_at: number;
    is_valid: boolean;
    scopes: string[];
    granular_scopes: GranularScope[];
    user_id: string;
  };
}
