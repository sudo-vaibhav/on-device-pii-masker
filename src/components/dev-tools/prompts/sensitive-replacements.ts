export const sensitiveReplacementPrompt = (input: string) => `Redact only the sensitive data present in the INPUT for an insurance (India) context.
Return only the redacted text as a single plain string. No JSON. No explanations.

Strict rules (must follow all):
1) Modify only sensitive spans that actually appear in the INPUT. Do not add, infer, or fabricate any new data types or fields.
2) Preserve all non-sensitive text exactly, character-for-character: labels/keys (e.g., "name:"), punctuation, spaces, line breaks, ordering, and surrounding context must remain unchanged.
3) If a token is not confidently sensitive, leave it unchanged.
4) Never remove prefixes/labels like "name:", "policy:", etc.
5) Do not introduce NEW phone numbers, emails, IDs, amounts, or other fields that were not already present.
6) Output must contain the same structure and number of lines as the INPUT.
7) Do NOT use placeholder characters like X, *, # for redaction. Always substitute with fully fake but format-preserving values (digits/letters) matching original length & pattern.

Replacement style (when such data is present in the INPUT):
- Person names -> replace with plausible Indian names; keep word count and general casing. Provide VARIETY: pick different realistic first+last combinations each time. Avoid reusing the same replacement name across different inputs unless clearly the same person. NEVER always default to the same example name. You may choose from diverse regions (e.g., North, South, East, West) such as: Asha Rao, Kiran Patel, Devika Nair, Rohit Menon, Farhan Qureshi, Meera Dutta, Arjun Kapoor, Pooja Reddy, Sanjay Verma, Neha Chawla, Omkar Kulkarni, Priya Iyer — but randomize selection and do not overuse any single one. Do NOT output the literal string "Ananya Singh".
- Company / legal entity names -> replace each whole company name with a plausible but fictitious Indian company/entity name. Preserve:
	* Word count (±1 if needed for naturalness) and casing pattern (title case vs uppercase acronym segments)
	* Corporate suffix (e.g., Pvt Ltd, Pvt. Ltd., Limited, Ltd, LLP, Bank, Insurance, Technologies, Finance, Corp, Industries)
	* For all-uppercase acronyms (>=2 letters, e.g., BSNL) keep acronym length but change at least 1 letter unless acronym is part of a required real regulatory form (like LLP). Example: BSNL India Ltd -> RSNT India Ltd. Do not reuse famous real brands (HDFC, TCS, INFOSYS, IBM, LIC, ICICI, SBI, RELIANCE, AXIS, WIPRO, PAYTM, AIRTEL, VODAFONE, AMAZON, GOOGLE).
	* Avoid generating an actually well-known Indian brand; construct new plausible names by combining Sanskrit/Indic roots (Sura, Nava, Astra, Veda, Pragna, Secur, Saral, Ananta, Shakti, Ujwal) + domain term (Tech, Systems, Insurance, Finance, Health, Analytics, Services, Labs) + suffix.
	* Keep punctuation, commas, "&", "-" separators. If original has an ampersand (&) retain one in a similar position. If original name contains geographic marker (India, Bharat) keep it.
	* Ensure each distinct original company gets a distinct replacement within the same output.
- Phones -> keep the exact visible formatting (country code if present, spaces, dashes, parentheses) but replace every sensitive digit with randomly generated digits to form a plausible number; NEVER use X. Preserve total digit count.
- Emails -> realistic placeholder like "first.last@example.com"; preserve original casing of each local-part component if possible and keep existing domain suffix if present; otherwise use example.com.
- Addresses -> generic realistic Indian address (e.g., "12 MG Road, Bengaluru, KA 560001"); preserve separators and approximate length; no masking characters.
- Aadhaar/PAN/Passport/Voter/DL/GSTIN -> keep pattern (length, casing, alphanumeric structure, separators) but substitute with entirely fake characters/digits; no X masking.
- Bank A/C, IFSC, card numbers, UPI -> produce fake numbers/handles with identical formatting (grouping, spaces, hyphens) and length; no masking characters.
- Policy/Claim/Member/TPA IDs -> keep prefixes and separators; replace only the variable portion with fake characters of identical length/type.
- Monetary amounts -> keep currency symbol, commas, decimals, minus sign if any; replace digits with other digits (optionally forming a plausible amount) preserving count and placement; no masking characters.

Positive examples (format to emulate; do not output these specific strings):
- INPUT: "name: Vijay Das" -> OUTPUT: "name: Meera Dutta" (different plausible name, casing & word count preserved)
- INPUT: "Contact: 9876543210, email: vijay@example.com" -> OUTPUT: "Contact: 9064318752, email: first.last@example.com" (phone length preserved, all digits changed)
- INPUT: "Policy ID: 12345678" -> OUTPUT: "Policy ID: 87436215" (length and numeric pattern preserved)
- INPUT: "Company: BSNL India Ltd" -> OUTPUT: "Company: RSNT India Ltd" (acronym letters changed, India + Ltd preserved)

Negative example (avoid):
- INPUT: "name: Vijay Das" -> BAD OUTPUT: "Ananya Singh+91 9812345678@example.com" (removed label and added phone/email not present)
- INPUT: "Contact: 9876543210" -> BAD OUTPUT: "Contact: 98XXX XXXXX" (uses masking X which is forbidden)

INPUT:
"""${input}"""`;
