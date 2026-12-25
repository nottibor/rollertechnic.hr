# My Roller Technic

The portal runs as its own Cloudflare Worker. The public Webflow export, offline passport generator and quote mail service are separate. Pushing this source to GitHub does not deploy the portal.

## Pilot

- Sign in at https://portal.rollertechnic.hr using the address approved by Roller Technic. The Access team domain may use another brand. Check the sign-in hostname before entering a code.
- The administrator can start with **Add sample records**. This creates two fictional companies with four example rollers and no members. Repeating this action does not replace existing data. Sample records persist. Keep them separate from real work.
- Add a company before creating or importing a roller. For an existing offline passport, download the encrypted .rtp file from the original tool, unlock it locally and review the selected fields. Archive the original file and its passphrase separately. Re-enter certificate references and service notes only if they should be shared.
- Print a new QR from the saved record. The label contains a permanent link. Access checks still apply to each scan. Old offline codes are snapshots and do not sync.
- Only approved company members can read their company records. Each email belongs to one company. To onboard someone, verify their identity and company, assign their email in **Companies & access**, then explicitly allow that same address in this application's Cloudflare Access policy. The one-time PIN is sent when they request a login. Portal membership alone sends no email and does not override Access. To revoke access, disable membership, remove the individual Access grant and revoke their Access session.
- Use the portal only for engineering and delivery details. Keep commercial correspondence in email. Only administrators can open the original Trello links. Checks on typed text and filenames reduce mistakes but cannot verify arbitrary documents or unmarked numbers. Service entries are visible to the customer. Uploaded PDFs are customer-visible, restricted to 10 MiB each and delivered as downloads. The portal checks basic format, not malware. Only upload reviewed files.
- Confirm engineering suitability before approving a specification. Edits and new documents require fresh review. Approval is attributed to the signed-in address, so use individually assigned identities for accountable sign-off before production use.
- Repeat requests are recorded in the portal and require the current approved revision. Check the open requests filter to follow up and mark them closed. They are not purchase orders. No automated reminders, email invitations or order notifications are sent.

## Build and verification

Use Node 24 or newer in this folder. Run `npm ci` followed by `npm test`. Set `RT_ROOT` to a generated multilingual site root to include full .rtp export interoperability.

Set these deployment inputs in the build environment, keeping generated code out of Git.

- `RT_ACCESS_TEAM` is the Cloudflare Access team subdomain, without the domain suffix.
- `RT_ACCESS_AUD` is the application-specific Audience Tag in Access settings.
- `RT_ADMIN_EMAIL` is the approved administrator email.

Run `npm run build` from this folder. The script includes the original logo and the QR library from this repository. The result is `dist/worker.mjs`, a single ES module for the portal Worker. Deploy with bindings named `DB` (an EU D1 database) and `FILES` (a private EU R2 Standard bucket). Do not expose the bucket or deploy the compiled module to GitHub Pages. Keep the Access hostname and origin in build.mjs aligned. Review the access policy before connecting DNS.

Older deployments must remove the legacy empty column from rt_specs before using the revised write path. Check all revisions and use a verified recovery point.

The Worker checks the host, signed application JWT, audience, issuer, identity and expiry. Company authorization is checked in the API and file queries. Schema creation is deferred to the first administrator request. Before expanding the pilot, agree on retention, exercise a private restore, review administrator access and test a second company's denied access to the first company's records.


## Supplier board pilot

The portal Worker adds an English and Croatian board at /supplier under the existing login. It follows the passport language and theme. Imported board labels stay available even without matching cards. Use as template starts a new draft with the saved title, description, labels, dimensions and unchecked steps. History, attachments, assignments, links and dates stay with the original. This pilot supports one shared supplier team. All approved supplier editors see all jobs in that board, including comments and archived jobs. Assignment names are labels and have no login privileges. The assignment list is separate from the Cloudflare Access policy and the Worker configuration.

- Leave both SUPPLIER_ACCESS and SUPPLIER_EMAILS unset for private administrator review. With the switch absent even a previously configured supplier address cannot access the board. Keep the existing administrator and the normal customer Access policy. The administrator can open the supplier board and create four production lists or review a single Trello JSON export (file or paste). The importer starts an empty board only. A normal edit cannot re-import over it.
- Review descriptions, filenames, archived jobs, custom fields and comments for private or financial details before saving. An export may omit older comments. Attachment filenames are references only. No file bytes, Power-Ups, notifications, automations, sign-ins or ongoing synchronization are migrated. No write is made to Trello.
- The test preview uses fictional jobs stored only in the browser. Its imported JSON stays in memory until refresh. The Worker uses D1 tables rt_supplier_board and rt_supplier_audit and does not serve demo.js. Keep imports below 1.5 MiB of normalized data with room for subsequent edits. Changes use an optimistic revision check. Return to the tab or refresh to fetch other editors' saved changes. Resolve conflicting edits manually. The audit is a writer and timestamp log, not snapshots.
- Before onboarding, review and remove all sensitive content, including archived records and notes. This is one shared partner board. Confirm approved identities. Set the optional Worker binding SUPPLIER_EMAILS to comma-separated exact email addresses. Separately allow those same identities for this host only through Cloudflare Access. Keep customer and supplier addresses distinct, including disabled customer records. Confirm proof of isolation with a test identity before opening to others. Only after review, use SUPPLIER_ACCESS=enabled to release the whole board to those identities. Revoke a supplier by removing both grants and revoking the Access session.
- Run npm test. Supply RT_ROOT to include two optional passport interoperability checks. Build using the existing portal instructions. The public site and quote Worker do not need changes. Keep the previous Worker version available for rollback and back up D1 before importing a real board.
