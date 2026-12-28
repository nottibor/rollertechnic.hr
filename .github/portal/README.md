# My Roller Technic

The portal runs as its own Cloudflare Worker. The public Webflow export, legacy .rtp reader and quote mail service are separate. Pushing this source to GitHub does not deploy the portal.

## Customer directory

- Sign in at https://portal.rollertechnic.hr using the address approved by Roller Technic. Enter the approved email address at the Cloudflare Access prompt and use the one-time PIN delivered to that mailbox. A valid session can be reused until sign-out or expiry.
- Adding a company in **Companies & access** saves its name only. A company with no approved members is visible only to the administrator. The directory is searchable by company or member email. Keep customer lists in the private database and out of the repository.
- Add a company before creating or importing a roller. For an existing offline passport, download the encrypted .rtp file from the original tool, unlock it locally and review the selected fields. Archive the original file and its passphrase separately. Re-enter certificate references and service notes only if they should be shared.
- Each passport contains a digital twin based on the latest saved revision. Switch between side and section views. When editing, set the construction and optional inner dimension (the core diameter on a roller or the bore diameter on a sleeve). Enter the original size as `Ø120 × 1100` in millimetres and the current diameter as a decimal. Saving new specifications requires a new engineering review.
- The side view compresses long parts for readability. The end view uses the recorded diameter ratio when available. For older records, a sleeve reference may determine the illustrative shape. A dash indicates an unknown or unrecognised value. Legacy free text remains visible in the specification. These schematics are not manufacturing drawings or sensor readings.
- Scan the on-screen QR or print a label from the saved record. The code contains only the permanent address with the random passport ID. The short `RT-` label identifier is searchable within the authorised directory. Always verify the record after scanning. Every scan still requires access, and the latest revision may be awaiting review. Existing portal labels remain valid. Offline snapshot codes do not sync.
- Cloudflare Access verifies the email. The Worker checks the signed JWT and requires an active company membership on every customer request. The only administrator is the configured address. Each email belongs to a single company.
- To onboard a customer, verify the recipient and company, open that company in **Companies & access**, select **Send invitation**, choose English, Croatian, German, Italian or Serbian (Cyrillic) and confirm the recipient. The email links to the portal and contains no sign-in token. The recipient requests a one-time code during sign-in.
- Changing an active address revokes the old membership and sends an invitation to the replacement. Changing an inactive address keeps it inactive. Disabling access stops future requests immediately. Mail status records provider acceptance, not inbox delivery. If sending fails, access remains saved. Resend or revoke it in the same row. The test button sends only to the signed-in administrator.
- **Delete company** requires the exact name. It moves the company into **Trash**, revokes every membership and hides its records. Restoring brings back the records without granting access or sending emails. Names remain reserved while in Trash.
- Use the portal only for engineering and delivery details. Keep commercial correspondence in email. Checks on typed text and filenames reduce mistakes but cannot verify arbitrary documents or unmarked numbers. Service entries are visible to the customer. Uploaded PDFs are customer-visible, restricted to 10 MiB each and delivered as downloads. The portal checks basic format, not malware. Only upload reviewed files.
- Confirm engineering suitability before approving a specification. Technical edits and new documents require fresh review. A status change, service date or Fleet assignment alone preserves the approved revision. Approval is attributed to the signed-in address, so use individually assigned identities for accountable sign-off before production use.
- Repeat requests are recorded in the portal and require the current approved revision. Check the open requests filter to follow up and mark them closed. They are not purchase orders. A new specification enquiry can be sent before approval. It records the requested changes without modifying the drawing or starting production. The administrator and requesting customer get an email with a link to the protected record.

## Passports, receipt dates and reporting

The public passport page links to `https://portal.rollertechnic.hr/?new=passport`. Only active members and the administrator can create a passport. Customers create an unapproved first revision in their own company. Internal fields, edits to existing specifications, supplier assignment and engineering approval remain restricted to the administrator. The QR print target contains only the code, which opens the authenticated passport. Existing .rtp files and older encrypted QR links are read locally and are never migrated automatically.

1. Open a passport and choose **Open job**. Record service or manufacture and the dispatch date. There can be one open job per roller. Record historical jobs in chronological order. The note is visible to both parties.
2. The administrator can enter or assign a supplier, including after receipt. Previous supplier names become suggestions. Keep supplier information out of shared notes.
3. Either party can confirm the actual date of receipt by the customer. The stored date may differ from the time the entry was made. Closed entries cannot be overwritten. Dates use the Zagreb calendar.
4. Administrators can select **Turnaround** in the menu or in a company row. Filter by customer, supplier, type and dispatch year. Averages count completed jobs once each, including same-day returns (zero days). The elapsed calendar time includes transport and weekends. Open jobs and older unstructured notes do not count.
5. Export CSV saves one row per matching job, including customer, supplier and roller averages and separate manufacture and service averages for the customer within the selected filters. The file contains private supplier information. Do not forward this file to a customer. Croatian, German, Italian and Serbian CSV exports use semicolons and decimal commas, English uses commas and decimal points. No internal notes, email addresses or uploaded documents are included.

## Production, email and Fleet

- The administrator can set an expected return and log workshop arrival, processing, quality checks and dispatch. Enter actual dates in order. Skipped milestones remain unknown. Either party can log receipt. On-time performance compares receipt with the **first** estimate, even when a later forecast changes. The administrator-only report and CSV measure each interval only when both dates are present. Coverage counts accompany each supplier metric.
- The dashboard filters production, service, pending technical reviews, service due within 30 days and open enquiries. Use the returns and activity lists to open passports. The shared search also matches assigned locations.
- In **Fleet**, select a plant, line and machine, then pick a position by number or from the list to open its passport. An active customer can maintain assignments for their own company. Only one working roller may occupy a position. Spares can share its location. Clearing an assignment keeps the passport and service history. Unassigned parts are listed separately. The adjustable schematic illustrates groups of up to six parts. Position labels are entered manually and the view is not a live sensor feed.
- Email alerts for workshop updates, shipping, documents and service reminders are opt-in per address. Choose a language in **Email alerts**. Delivery rechecks access. New enquiries always queue a receipt for the customer submitting them and a notice for the administrator. A saved enquiry remains visible even if the mail provider is unavailable.
- Configure the internal Worker Cron Trigger `*/15 * * * *` for retries and a single reminder per roller, due date and subscribed recipient in the seven days before or on the service date, evaluated between 08:00 and 18:00 Zagreb time. The HTTP handler also schedules immediate delivery after changes. No public dispatch endpoint is needed. No existing account is automatically subscribed. Monitor pending and failed sends separately from saved enquiries.

## Build and verification

Use Node 24 or newer in this folder. Run `npm ci` followed by `npm test`. Set `RT_ROOT` to a generated multilingual site root to include full .rtp import interoperability.

Set these deployment inputs in the build environment, keeping generated code out of Git.

- `RT_ACCESS_TEAM` is the Cloudflare Access team subdomain, without the domain suffix.
- `RT_ACCESS_AUD` is the application-specific Audience Tag in Access settings.
- `RT_ADMIN_EMAIL` is the approved administrator email.

Run `npm run build` from this folder. The script includes the original logo and the QR library from this repository. The result is `dist/worker.mjs`, a single ES module for the portal Worker. Deploy with bindings named `DB` (an EU D1 database) and `FILES` (a private EU R2 Standard bucket). Do not expose the bucket or deploy the compiled module to GitHub Pages. Keep the Access hostname and origin in build.mjs aligned. Review the access policy before connecting DNS.

For runtime configuration, store a Resend sending-only key restricted to the verified mail domain in the Worker secret `RESEND_API_KEY`. Without it, the invitation control is disabled. The delivery code never sends customer names or addresses to the public site. Do not include credentials in the bundle.

Access policies must allow the intended users to authenticate by PIN. Leave `AUTO_ACCESS` unset for a separate Cloudflare allowlist, and manage it before inviting each customer. Only set `AUTO_ACCESS=enabled` after configuring the portal application to accept verified PIN logins and confirming that membership checks are deployed. This setting controls the instructions shown to administrators. It cannot grant entry or change a Cloudflare policy. Never use a bypass policy. Do not roll back to an older Worker without restoring the narrower policy first.

The upgrade adds tables and indexes for operational records, enquiries, job milestones, Fleet and notification delivery in a single additive migration. No existing member receives an invitation on migration.

Older deployments must remove the legacy empty column from rt_specs before using the revised write path. Check all revisions and use a verified recovery point.

The Worker checks the host, signed application JWT, audience, issuer, identity and expiry. Company authorization is checked in the API and file queries. A first administrator request or scheduled run initializes the schema. An active member may also trigger the upgrade of an existing jobs database. Before expanding the pilot, agree on retention, exercise a private restore, review administrator access and test a second company's denied access to the first company's records.

## Private enquiries and team eyewear

The administrator can open **Enquiries** at /#board. Website and portal submissions appear automatically. Drag cards or open one to select its column and add a private note. Automatic refresh pauses during edits and while the tab is hidden. Moving cards never emails customers, closes passport enquiries, changes approval status or starts work. Reference links in office emails open a filtered board. Website attachments stay in email. The board omits lines flagged by the existing commercial information checks.

**Safety glasses** at /#glasses is available to active members without a product passport. Each member sees their own recent requests for the current company and can reuse the selections. The administrator can submit on behalf of a company without sending messages to members. Collect group counts and fitting preferences only. Arrange individual measurements separately. The public link is /contact-and-quote.html?type=glasses with the usual localized prefix.

Deploy the portal first with its existing bindings, Access configuration and schedule. The initial authenticated request or schedule adds the tables and index. Bind INTAKE on the separate quote Worker (../quote-worker.mjs) as a service pointing to the portal's named QuoteIntake entrypoint. This gives it a single RPC submission method with no public HTTP endpoint or customer read access. Keep the existing quote secrets. The Worker sends the office email with the existing idempotency key, then records the verified enquiry before confirming success. On any delivery problem use the RT reference to reconcile office mail and cards. No mailboxes or historical website emails are imported. Disable or revert the intake integration on the quote Worker before removing the named entrypoint.

Keep ../i18n/eye-form.js, ../i18n/eye-form.css and ../i18n/eyewear.json alongside the portal source for builds. Tests intercept mail and use fictional tenants in memory.
