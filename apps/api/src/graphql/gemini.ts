export const geminiTypeDefs=/* GraphQL */`
 type GeminiUsage { requests: Int! successes: Int! failures: Int! tokens: Float! }
 type GeminiSettings { enabled: Boolean! model: String! keyConfigured: Boolean! systemPrompt: String! temperature: Float! maxOutputTokens: Int! dailyLimit: Int! userDailyLimit: Int! usage: GeminiUsage! }
 input GeminiSettingsInput { enabled: Boolean! model: String! apiKey: String clearKey: Boolean systemPrompt: String! temperature: Float! maxOutputTokens: Int! dailyLimit: Int! userDailyLimit: Int! }
 type GeminiResult { text: String! model: String! inputTokens: Int outputTokens: Int totalTokens: Int latencyMs: Int! }
 extend type Query { adminGeminiSettings: GeminiSettings! }
 extend type Mutation {
  adminSaveGeminiSettings(input: GeminiSettingsInput!): GeminiSettings!
  adminTestGemini: GeminiResult!
  refineVideoPrompt(orgId: ID!,prompt: String!): GeminiResult!
 }
`;
export {geminiQueries,geminiMutations} from '../controllers/gemini.controller.js';
