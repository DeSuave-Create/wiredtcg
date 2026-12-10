# Architecture rules
- Serve password-protected downloads from private Supabase Storage through a server-validated secret and a 60-second signed attachment URL; public CDN files cannot enforce download protection.
- Keep offline download attempt limits in a service-only table with an atomic RPC so limits persist across edge instances.
- Keep offline simulator access on its own lazy-loaded Extras subpage; never persist visitor passwords or signed links in browser storage.
- Deny direct client storage writes by default; product uploads use the password-authorized service, preventing write policies from granting access to unrelated buckets.- Serve the WIRED browser game as unmodified static files under `public/wired-game/`; site routes launch it with a full-page navigation and never wrap or port it into React, so its relative paths, same-origin iframes and browser-local saves keep working.
- Edit files under `public/wired-game/` only when the owner names the file and the change; fix asset-path bugs by adding files at the requested path instead, so the delivered build stays traceable to the owner's source.
- Gate the temporary QA redemption code on the hostname inside `web-progression.js` (local, Lovable preview, `wiredtcg.com`, `www.wiredtcg.com`, and `wired-tcg.lovable.app`) and expose it through the profile view; unrelated hosts must reject it even if the UI is bypassed.
- Game progression rules are covered by `node --test tests/*.test.cjs`; the game has no Vitest setup because it is plain static JS.
