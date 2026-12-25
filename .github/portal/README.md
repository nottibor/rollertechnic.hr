# My Roller Technic

The portal runs as its own Cloudflare Worker. The public Webflow export, offline passport generator and quote mail service are separate. Pushing this source to GitHub does not deploy the portal.

## Customer directory

- Sign in at https://portal.rollertechnic.hr using the address approved by Roller Technic. The Access team domain may use another brand. Check the sign-in hostname before entering a code.
- Adding a company in **Companies & access** saves its name only. A company with no approved members is visible only to the administrator. The directory is searchable by company or member email. Keep customer lists in the private database and out of the repository.
- Add a company before creating or importing a roller. For an existing offline passport, download the encrypted .rtp file from the original tool, unlock it locally and review the selected fields. Archive the original file and its passphrase separately. Re-enter certificate references and service notes only if they should be shared.
- Print a new QR from the saved record. The label contains a permanent link. Access checks still apply to each scan. Old offline codes are snapshots and do not sync.
- Only approved company members can read their company records. Each email belongs to one company. To onboard someone, verify their identity and company, assign their email in **Companies & access**, then explicitly allow that same address in this application's Cloudflare Access policy. The one-time PIN is sent when they request a login. Portal membership alone sends no email and does not override Access. To revoke access, disable membership, remove the individual Access grant and revoke their Access session.
- Use the portal only for engineering and delivery details. Keep commercial correspondence in email. Checks on typed text and filenames reduce mistakes but cannot verify arbitrary documents or unmarked numbers. Service entries are visible to the customer. Uploaded PDFs are customer-visible, restricted to 10 MiB each and delivered as downloads. The portal checks basic format, not malware. Only upload reviewed files.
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
