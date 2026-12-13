# ADR-0002 Google sign-in with stateless signed session cookies

- **Status**: Proposed
- **Context**: Email sending is deferred (D-021), passwords are a liability, and D1 writes are the scarcest free-tier resource.
- **Decision**: Owners sign in with Google (authorisation code, PKCE, nonce). The session is an HMAC-signed `__Host-` cookie holding owner id, `session_version` and expiry, so requests cause no session writes. Staff use a venue PIN stored as a peppered HMAC and receive a staff-scoped device cookie.
- **Consequences**: No password storage or reset flow. Revocation is by bumping `session_version` (a read per request that already loads the owner or venue). Owners without Google accounts are excluded until magic links arrive in P4.
