export interface WebhookLog {
  id: string;
  timestamp: string;
  source: string;
  payload: Record<string, unknown>;
  leadId: string | null;
  status: 'success' | 'error';
  errorMessage?: string;
}

export interface ApiIntegration {
  id: string;
  name: string;
  type: 'webhook_in' | 'rest_out';
  active: boolean;
  apiKey?: string;
  endpointUrl?: string;
  fieldMapping: Record<string, string>;
  createdAt: string;
  lastUsed?: string;
}
