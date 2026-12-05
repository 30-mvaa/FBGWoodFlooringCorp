# Legal & Jurisdiction Review — FBG Wood Flooring Corp.

Review date: 2026-12-04  
Repository facts reviewed: the public site identifies FBG Wood Flooring Corp., Bronx, New York, serves New York and nearby New Jersey communities, and uses Netlify Forms for its estimate form.

## Applicable framework identified from current site facts

1. **New York consumer protection / website tracking.** The New York Attorney General's business guide explains that privacy statements and tracking controls must be accurate and not misleading. It also notes that, as of its guide publication, New York did not have a comprehensive state privacy law specifically governing online tracking. Official guidance: https://ag.ny.gov/resources/organizations/business-guidance/website-privacy-controls
2. **New York SHIELD Act.** Where the business maintains covered private information of New York residents, reasonable administrative, technical, and physical safeguards and breach-notification duties may apply. Official guidance: https://ag.ny.gov/resources/organizations/data-breach-reporting/shield-act
3. **New York General Business Law § 218-a.** Covers refund-policy disclosure for retail mercantile establishments and online retailers selling goods; its precise application depends on whether the business sells goods/merchandise online. Official text: https://www.nysenate.gov/legislation/laws/GBS/218-A
4. **New York City rule § 5-37.** NYC's rule states that sellers of consumer goods and services must comply with GBL § 218-a. The NYC Department of Consumer and Worker Protection also explains that consumer-service businesses are included. Official sources: https://codelibrary.amlegal.com/codes/newyorkcity/latest/NYCrules/0-0-0-18965 and https://www.nyc.gov/assets/dca/downloads/pdf/consumers/ImportantInformationaboutRefunds.pdf

## Jurisdiction limits and unresolved items

- The site facts support a New York / NYC review. They do not establish that Colombia's SIC or Law 1581 applies. Colombian applicability requires a real Colombia establishment, offering, data collection/processing, or other statutory nexus; none is evidenced in the public repository reviewed.
- The website also lists service areas in New Jersey. New Jersey privacy-law applicability depends on statutory scope and thresholds; customer volumes, revenue, and data processing practices were not available for this review.
- The owner must confirm the full legal mailing address, legal entity registration, actual service contract, deposits, payment terms, warranty terms, refund/cancellation practice, Netlify account settings, hosting provider, and whether any other analytics/pixels are enabled outside the repository.
- NYC may require refund-policy notices at the business location / point of sale in addition to an online notice. This repository change cannot place a physical sign.
- This is an engineering implementation and preliminary issue-spotting review, not a legal opinion or certification of compliance.

## Verification required before launch

1. Enable Netlify form detection and redeploy; Netlify only processes deployed forms when form detection is enabled. See https://docs.netlify.com/manage/forms/setup/
2. Submit a controlled test and verify the separate checkbox fields and policy-version fields appear in the Netlify submission record. Confirm access controls, timestamp display, export, and deletion/retention settings. See https://docs.netlify.com/manage/forms/submissions/
3. Inspect browser cookies/storage and network requests in a clean session and after clicking a video. The static source review does not reveal all host-side cookies.
4. Obtain documentary rights for every image in IMAGE-RIGHTS-REGISTER.md or replace the unverified asset.
5. Owner/legal counsel should review all four policies against the actual signed work order, actual payment practices, and local rules before public release.
