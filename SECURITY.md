# Security

## Assets

- The user's approximate location and profile (age group, conditions, commute). They are personal and sensitive.
- The Gemini API key (server only).
- Availability of the API functions and of the upstream services.

## Trust boundaries

1. **Browser to our API.** Untrusted input. Every request is validated with zod.
2. **Our API to Open-Meteo and Gemini.** Upstream responses are validated and never trusted. Timeouts: 8 s for air data, 22 s per AI attempt, 50 s total.
3. **AI text to the screen.** Gemini output is treated as untrusted text and rendered as plain text only.

## Abuse cases and mitigations

| Abuse | Mitigation |
| --- | --- |
| Script injection (XSS) | CSP `default-src 'self'` and `script-src 'self'`; no inline scripts or style attributes (a test enforces this); no `dangerouslySetInnerHTML` (a test enforces this); AI text is plain text. |
| Clickjacking | `frame-ancestors 'none'`. |
| Prompt injection through the question or history | The system prompt treats user text as data; control characters are stripped; answers are zod-validated. |
| Abuse of the Ask Saans endpoint | `/api/ask` validates the question (400 characters) and the history (6 turns, 800 characters each) with zod, and is rate limited like the other endpoints. The question is sent and shown as plain text. |
| Made-up numbers from the AI | `numberGuard` rejects any answer with a number that is not in the facts the server computed. The rule-based advice is returned instead. |
| Client sends fake air numbers | The server fetches the air data itself and never reads client-supplied numbers. |
| Oversized or malformed requests | POST with `application/json` only, 8 KB cap checked while streaming, UTF-8 and JSON checks, strict schemas, `405`, `413`, `415` and `400` responses. |
| Request flooding and cost abuse | Rate limit of 20 requests per minute per client IP. |
| Information leaks in errors | Fixed error codes and messages; no user input, coordinates or upstream details. |
| Location tracking | No accounts, cookies or analytics. Coordinates are rounded to 2 decimals (about 1 km) on the device; the server never logs them; they are not put in the AI prompt. |
| Secret exposure | The key lives only in server environment variables. `.env*` is git-ignored, and only `.env.example` is committed. |
| Vulnerable dependencies | Four runtime dependencies, exact versions pinned, `npm audit --omit=dev --audit-level=high` in CI. |
| Transport downgrade | HSTS with preload, `upgrade-insecure-requests`. |

Other headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: geolocation=(self), camera=(), microphone=()`, `Cross-Origin-Opener-Policy: same-origin`.

## Known limits

- **Rate limiting is per instance.** The counter is in memory, so each warm serverless instance counts on its own. It limits bursts, not a distributed attack. A shared store (for example Redis) or the platform firewall would be needed for a global limit.
- **`x-forwarded-for` trust.** The client key comes from the platform header (`x-vercel-forwarded-for` first). Behind another proxy this header must be set by that proxy.
- **Third parties.** Open-Meteo receives the rounded coordinates. Gemini receives the computed facts, the profile summary and the user's question, not the coordinates.
- **Modelled data.** Air quality is modelled, not measured. It is not an emergency or medical service.

## Reporting a vulnerability

Please open a private security advisory on the GitHub repository, or an issue that does not include exploit details. Do not include personal data.
