# Tests

Tests will be added in Stage 2B. This file describes the planned test layers.

## Planned Test Layers

### 1. Adapter Integration Tests
- Call each adapter with known parameters
- Verify the adapter sends the correct HTTP request (path, query params)
- Verify the adapter returns data matching `Raw*Response` types
- Can use either real upstream calls or recorded HTTP fixtures

### 2. Service Normalization Unit Tests
- Feed known `Raw*Response` objects into each service method
- Verify the returned domain objects (`StoryFeed`, `SearchResultPage`, `OptionsSummary`, etc.) have correct field mappings
- No HTTP calls — these test pure transformation logic

### 3. MCP Smoke Tests
- Start the MCP server
- Call each tool with sample inputs via the MCP protocol
- Verify the response contains well-formed content (not a thrown error)
- These are end-to-end tests through the full stack

## Test Framework

Not yet chosen. Likely candidates:
- `vitest` (fast, ESM-native, good TypeScript support)
- `node:test` (built-in, zero dependencies)

Decision deferred to Stage 2B.
