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
- [x] Accept WIRED-QA-ALLSTYLES in the Redeem Code window on testing hosts only.
- [ ] Enable the same six-style QA code on wiredtcg.com and verify live redemption.
- [ ] Remove the QA code when the owner finishes testing. Waits on the owner.
