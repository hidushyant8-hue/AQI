# Security Policy

## Client-Side Protections

VayuPulse runs purely client-side and enforces:

- **Input sanitization**: All user prompts pass through HTML entity escaping and length bounds before display or processing.
- **Prompt injection guardrails**: Outbound AI queries are checked against common instruction-override patterns and fall back to deterministic reasoning when triggered.
- **Zero-secret architecture**: Live atmospheric telemetry uses public Open-Meteo endpoints requiring no API keys. The optional Gemini integration reads `VITE_GEMINI_API_KEY` from local environment configuration.
- **Security headers**: Production deployments include strict CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and scoped `Permissions-Policy`.

## Reporting a Vulnerability

Please open a private security advisory in this repository if you discover a vulnerability.
