# Consent & Form Data Inventory — FBG Wood Flooring Corp.

Review date: 2026-12-04

| Entry point | Fields | Destination | Evidence |
|---|---|---|---|
| Estimate form (Netlify Forms, name=contact) | Required: name, phone. Optional: email, service, message. Separate required checkboxes: terms_accepted and privacy_notice_acknowledged. Hidden fields: terms_version, privacy_version, consent_language, consent_source. | Netlify form submissions | Netlify stores the submitted checkbox and version fields in the submission record. Use the Netlify submission record's server-side created date/time as the event timestamp. Confirm exact metadata visibility, retention, and export settings in the owner's Netlify account. |
| Live-chat-style form (#cform) | Name, email, message. Separate checkboxes for terms and privacy acknowledgement. | Opens the visitor's mail application through mailto; the site does not send the chat content to a server. | When both boxes are checked, the email body includes the separate acknowledgements and policy versions. The email provider's sent timestamp is the evidence; the website cannot independently verify that the visitor sent it. |

## Data minimization
- Name and phone remain required to respond to an estimate request.
- Email, service selection, and project message remain optional in the estimate form.
- No date of birth, government ID, payment-card number, or sensitive-data fields are requested.
- No custom IP collection or browser fingerprinting was added.
- No marketing consent is bundled with service-request processing.

## Evidence limitations
- Netlify submission records are the server-side evidence source for the estimate form. Confirm actual timestamp, access, retention, and export settings in the account.
- The live-chat mailto flow is not server-side. It cannot prove the checkbox state or independently create a trusted server timestamp; the email contains the two acknowledgement statements if sent.
- Hidden policy version values are submitted as record fields but are not cryptographic proof of what page source rendered. Retain the exact policy versions in Git.
- A checkbox is not identity verification.
