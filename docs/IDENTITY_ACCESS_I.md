# Cycle 042 — Identity & Access I
Parent f6c56c57ecfebb61970fb0b924d9b39dcb082ce8. Adds opt-in account login/register/Google PKCE callback, provider-neutral browser handler and Supabase SDK injection (official createClient supplied by deployment; no SDK dependency installed). Provider user record verified with getUser, confirmed email required, anonymous rejected, no user_metadata authorization. AES-256-GCM per-purpose authenticated cookies, Secure/HttpOnly/SameSite=Lax, 15-minute staff capability, up to one hour guest cookie. Internal staff vault issues/revokes access; guest browser can exchange an already-issued stay capability via POST (not one-time QR pairing). Explicit composition mounts private studio/team/stay without public internal bearer API. Mandatory external rate guard; no real providers or keys configured. Password recovery, invitation UI, one-time persistent guest pairing, session refresh/global provider logout and email verification across devices remain pending. Provider logout/revocation may lag until 15-minute internal capability expiry; guest logout clears browser only. SDK PKCE storage key behavior and email confirmation need native provider acceptance; no live auth claimed. 16 isolated JS checks passed with mock SDK/session/application and URL adapters; native crypto test authored, not executed here. No database changes, paid resources, SOMI, main merge or production. Changelog endpoint unavailable; consulted official Supabase getUser and PKCE docs.

## Private Studio hotel access v1 · #54

Apply 019 only in the disposable migration chain after 001–018. Set `accessEnabled: true` in the private persistent application pool configuration supplied to composeIdentityRuntime for this pilot. Absent means disabled. Commercial mode rejects the combination. Neither the locked service nor the staging launcher opts in. Continue to require HTTPS, independent trusted pools, verified upstream identity, private edge controls and rate limiting. This pilot adds no email sender or public API.

1. Sign in. In Studio choose **Join a hotel**. Share the account ID only with the verified hotel owner. This identifier grants nothing on its own.
2. As the owner, open the hotel and choose **Team access**. Verify the account through a trusted channel. Select a role and confirm. Deliver the single-use code privately. It expires after 24 hours. To replace a lost code, cancel the pending invitation first.
3. As the recipient, enter the code under **Join a hotel**, review the hotel and role, then confirm. A manager can edit the draft. Reception handles operations. Housekeeping and maintenance use their assigned queues. These are existing UNITY permissions. No ownership transfer, founder role, pricing or publication rights are issued.
4. The owner can cancel an outstanding invitation or revoke a team member. Revocation preserves task history and blocks subsequent authorized reads and actions, including in an existing session. Check work still assigned to a removed colleague. In-flight transactions, downloaded material, external provider sessions and independently issued guest credentials are separate. The original membership key permits one role per organization and account. Reissue for the same property after revocation. Reassignment across properties in one organization requires separate review.

The in-process action `hotel.access.v1` takes the property ID and an input object with `operation`. The persistent dispatcher resolves the actor from the staff vault on every call. The database role is the existing foundation executor. The NOLOGIN, NOBYPASSRLS guard owns only the fixed function. Migration 019 adds a restrictive membership read policy for every application role, including the directory. A fresh grant rotates access_id to protect against stale revokes.

| Operation | Input besides operation | Authority and output |
|---|---|---|
| list | none | Owner receives active supported members and pending invitations without hashes |
| issue | recipient, role, confirm=true | Owner receives id, expiresAt and code once |
| inspect | code, no property ID | Intended account receives property, city, role and deadline |
| accept | code, role, confirm=true | Account, property and role must match. Row lock permits a single acceptance |
| cancel | id, confirm=true | Owner cancels a pending code |
| revoke | id, confirm=true | Owner revokes the exact current grant |

Responses have version 1. The database stores only the code digest. Issue, accept, cancel and revoke append access.v1 events to the existing audit stream in the same transaction. Codes never belong in URLs, screenshots, Git, application logs or telemetry. Existing direct SQL administration remains outside this workflow.

To disable issuance, remove the opt-in. Existing memberships remain active until revoked. Before rolling back the application to #53, revoke pilot grants and cancel pending invitations. Keep 019 policies and revocation records in place. Removing the filter can restore revoked access. Do not drop tables or restore over an active database.
