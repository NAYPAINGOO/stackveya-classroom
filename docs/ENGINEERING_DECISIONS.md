# Engineering decisions

1. **Modular monolith:** Next.js route handlers and domain services keep V1 understandable and avoid premature microservices.
2. **Supabase Auth + RLS:** database ownership policies provide defense in depth beyond UI route guards.
3. **Static website output:** HTML/CSS exports are easier for beginners to inspect, host and own; arbitrary generated server code is out of V1 scope.
4. **Server-side AI adapter:** API keys and provider details never enter browser bundles; provider can be swapped later.
5. **Deterministic fallback:** roadmap templates allow the core learning workflow to remain useful when AI is unavailable.
6. **Isolated preview:** untrusted generated HTML must not share the application's origin or receive script/same-origin sandbox privileges.
7. **Progress derived from records:** progress indicators must be computed from persisted completion data rather than seeded display numbers.
