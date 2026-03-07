export interface LLMGatewayConfig {
  baseUrl: string;
  apiKey?: string;
  model: string;
  maxTokens: number;
  temperature: number;
}

const defaultConfig: LLMGatewayConfig = {
  baseUrl: process.env.LITELLM_BASE_URL || 'http://localhost:4000',
  apiKey: process.env.LITELLM_API_KEY,
  model: process.env.LITELLM_MODEL || 'gpt-4o-mini',
  maxTokens: 1024,
  temperature: 0.3,
};

export function getGatewayConfig(overrides?: Partial<LLMGatewayConfig>): LLMGatewayConfig {
  return { ...defaultConfig, ...overrides };
}
