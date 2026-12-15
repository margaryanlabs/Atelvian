# IMPERIAL — release candidate verification

Scope: Private Collection preview only. Existing server routes, private access, session and consent boundaries remain in place. This is not a production deployment.

## Changes
- Five illustrative discovery interfaces, four website preview modes, four service orchestration stages, ROI simulator, guest and owner workspaces, and twelve hotel design compositions.
- Responsive cover assets, Fold-width layouts, compact touch navigation, keyboard-accessible tab switching and persistent chapter access.
- Local fixture photos only. Confirm actual property media rights and approved commercial terms before sharing a private invitation.
- No external AI, PMS, live analytics or real bookings are implied by this preview.

## Verification
- Isolated actual-source rendering with mock context: 24/24 design/language checks, twelve distinct hero compositions.
- Isolated client logic with mock DOM: 31 checks passed for tab activation, keyboard navigation, mismatched panel guard and ROI calculations.
- Existing browser suite expanded to 18 layouts across six viewport sizes, with keyboard, booking and guest/staff workflow assertions. Prepared, not executed.
- GitHub Actions has repeatedly reported startup_failure with no jobs. Local checkout attempt could not resolve github.com. Full Node suite and browser QA remain unverified.

## Required before release
1. Run npm run verify:release on Node 22+.
2. Run node scripts/verify-private-collection.cjs with Playwright and Chromium, capture and inspect desktop/mobile/Fold screenshots; optionally repeat on WebKit.
3. Resolve actual layout overflow, contrast and interaction defects; verify asset requests and no JavaScript errors.
4. Verify authorized private invitation, expiry, access isolation, CSRF, consent and session logout.
5. Approve exact commit and preview deployment separately. No production promotion without passing acceptance gates.

