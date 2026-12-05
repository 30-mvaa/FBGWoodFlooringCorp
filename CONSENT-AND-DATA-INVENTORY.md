# Consent & Form Data Inventory — FBG Wood Flooring Corp.

Review date: 2026-12-04

| Entry point | Fields | Destination | Evidence |
|---|---|---|---|
| Estimate form (Netlify Forms, name=contact) | Required: name, phone. Optional: email, service, message. Separate required checkboxes: terms_accepted and privacy_notice_acknowledged. Hidden fields: terms_version, privacy_version, consent_language, consent_source. | Netlify form submissions | Netlify stores the submitted checkbox and version fields in the submission record. Use the Netlify submission record's server-side created date/time as the event timestamp. Confirm exact metadata visibility, retention, and export settings in the owner's Netlify account. |
| Live-chat-style form (#cform) | Name, email, message. Separate checkboxes for terms and privacy acknowledgement. | Posts to the existing Netlify contact form with source=website-live-chat, then opens the visitor's email application. | Netlify stores the checkbox values, policy versions, language, source, and submitted content in its form record. The visitor's email is a secondary contact route. |

## Data minimization
- Name and phone remain required to respond to an estimate request.
- Email, service selection, and project message remain optional in the estimate form.
- No date of birth, government ID, payment-card number, or sensitive-data fields are requested.
- No custom IP collection or browser fingerprinting was added.
- No marketing consent is bundled with service-request processing.

## Evidence limitations
- Netlify submission records are the server-side evidence source for both estimate and chat requests. Confirm actual timestamp, access, retention, and export settings in the account.
- The chat request is posted to Netlify before the email application opens. If the Netlify request fails, the chat flow does not proceed to the email fallback and displays a message directing the visitor to the estimate form or phone.
- Hidden policy version values are submitted as record fields but are not cryptographic proof of what page source rendered. Retain the exact policy versions in Git.
- A checkbox is not identity verification.
