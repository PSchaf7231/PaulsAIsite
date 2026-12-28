# Buyer email access

Use the Buyer Page footer link, then Sign in with email, or visit /b/sign-in on the main site. Open the email on the intended device, then confirm. It gives access only to the buyer dashboard. It does not log the visitor into the original Madison conversation or synchronize browser favorites and edits.

## Deployment

- Use the canonical HTTPS site origin for NEXT_PUBLIC_SITE_URL. Set RESEND_API_KEY and RESEND_FROM with a verified sender. PAX_NOTIFICATIONS must allow email (email or both, default email). Disable click tracking for authentication links so the URL fragment is preserved.
- Existing lead storage holds only credential hashes and expiration times. No database migration is required. Vercel previews disable both delivery and redemption.
- Existing website buyer inquiries with email qualify. Self-service lookup uses the newest eligible record among the ten most recent leads for that email. A phone alone cannot establish mailbox ownership.
- Put only dedicated purchase forms in FACEBOOK_BUYER_FORM_IDS as comma-separated numeric IDs. Keep them in the existing FACEBOOK_FORM_IDS webhook allowlist too. Check older forms before mapping them. Processed leads on mapped forms without a prior intent can request access. Existing seller and renter intents are excluded.
- Automatic invitations default off. Enable FACEBOOK_BUYER_INVITES=true only after confirming the mapped FACEBOOK_EMAIL_CONSENT_FIELD captures the appropriate permission. Newly processed mapped buyers with affirmative consent receive a separate invitation in addition to existing follow-up. Existing contacts are never bulk mailed. Failed invitations can be requested again at /b/sign-in.
- Links are single use for 15 minutes. Limit requests to one per minute and three per rolling hour per lead. Sessions last up to 30 days, with ten devices retained. Sign-out revokes the email device only. The original website visitor session and local data remain separate.

## Verification

Use a controlled test address after configuring live delivery. Check a buyer form, a non-buyer form and consent refusal. Confirm the link on another device and verify reuse fails. The automated tests use a simulated mailbox and local storage only.
