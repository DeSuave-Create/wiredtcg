# Protected offline simulator download
- [x] Store the download password securely and upload the ZIP to private storage.
- [x] Add server-side password checks and abuse protection.
- [x] Create /extras/offlinesim with password and download controls.
- [x] Verify blocked access, successful download, and mobile layout.

# Windows installer replacement
- [ ] Upload the Windows installer to private storage, replacing the ZIP download. Blocked: the 137,677,312-byte installer exceeds the project-wide Supabase Storage limit; the owner must raise it to at least 150 MB in Supabase Settings → Storage.
- [ ] Update the protected page and download service for the installer. Blocked by the installer upload; retain the functional ZIP download until the installer is available.
- [ ] Test password protection and installer downloads on desktop and mobile. Blocked by the installer upload.
# WIRED v0.5.0c browser game
- [x] Add the game files unchanged under /wired-game/.
- [x] Test Classic Solo (cards, end turn, AI turn).
- [x] Test Classic FFA.
- [x] Test Evolution profile creation, board play, embedded battles, save and resume.
- [x] Make the site's Simulation link open the new game full-window.

# Temporary QA redemption code
- [x] Accept the QA code in the Redeem Code window (now WIRED-QA-UNLOCKALL: all styles and all characters).
- [x] Enable the same six-style QA code on wiredtcg.com and verify live redemption.
- [ ] Remove the QA code when the owner finishes testing. Waits on the owner.

# Clean game addresses
- [x] Audit address parameters used by the game's menus and match screens.
- [x] Move match settings into a per-tab settings service; keep legacy addresses working.
- [x] Add /play, /play/classic(/solo|/ffa), /play/evolution(/adventure|/lab) entry addresses.
- [x] Test Solo, FFA, Evolution resume, Combat Laboratory, embedded battles, refresh, Back/Forward and direct visits in the preview.
- [ ] Publish and check the new addresses on wiredtcg.com. Waits on the owner asking to publish.

# Battlefield redesign and Simulation speed
- [x] Build the approved Battle / Planning layout into Classic Free-for-All as a removable layer (wide screens).
- [x] Make /simulation and /play leave the site shell before its code downloads.
- [ ] Solo (1v1) and Evolution battle screens still use the original layout. Waits on the owner asking.
- [ ] Game files are re-downloaded on every visit because hosting sends no cache headers. Cannot be changed from the project.
- [ ] Publish. Waits on the owner asking.
- [x] Match Free-for-All to the approved previews: chibis on the far left, card sizes and positions, top buttons as in the previews (owner feedback 04:20).
- [x] Solo vs AI gets the same layout (owner answer: FFA and Solo for now).

# WIRED v0.5.0g owner-supplied update
- [x] Replace the browser game with the owner's v0.5.0g archive and its built-in interface.
- [x] Carry forward only the site's clean-address integration, Evolution asset-path fix and approved temporary QA unlock.
- [x] Test game selection, Classic Solo and FFA, Evolution profile creation, board play, save and resume; all 22 automated tests pass.
- [x] Publish and verify wiredtcg.com/simulation opens v0.5.0g without browser errors.
