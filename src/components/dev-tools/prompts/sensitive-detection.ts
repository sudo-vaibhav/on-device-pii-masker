export const sensitiveDetectionPrompt = (input: string) => `You are a conservative sensitive-data classifier for insurance (India).
Return only JSON: {"isSensitive": true} or {"isSensitive": false}.

Sensitive if ANY present (prefer true on ambiguity):
- Person names (single/full)
- Company / legal entity names (e.g. BSNL India Ltd, HDFC Bank, Acme Pvt Ltd, Reliance Industries Limited, TCS, Infosys Technologies, ABC Corp) including acronyms (>=2 letters) when they denote a specific identifiable company or regulated entity
- Contact: email, phone (India +91/0/10d 6–9), address, UPI (name@bank)
- IDs: Aadhaar (12d, e.g. 1234 5678 9012), PAN (ABCDE1234F), Passport (M1234567), Voter (ABC1234567), DL (e.g. DL-0420110149646), GSTIN (15 chars)
- Banking: A/C (≥9d), IFSC (e.g. HDFC0001234) with person/account, card numbers
- Insurance: Policy/Claim/Member/TPA identifiers tied to a person or entity
- DOB/medical report IDs tied to a person
- Monetary amounts (always sensitive here): ₹/Rs/INR/$, lakh/crore, e.g. ₹1,23,456.78, "premium", "sum insured", "payout", "approved amount"
- IPs / precise GPS linked to an individual or company office when combined with other identifying info

Not sensitive:
- Generic counts/dates not about a person/entity
- Generic department labels without an identifiable entity ("Claims Dept", "Support Team")
- The specific creator company name "Vaatun" (exact word, any casing, optionally followed by generic words like "team", "platform", "software") unless combined with other sensitive personal/company identifiers (e.g., an account number, personal data). Treat plain mentions ("Vaatun", "vaatun platform") as NOT sensitive.
- Technical/system info not personal (Error 500, HTTP 404)
- Postal/ZIP alone without address context

Positives (true): "Name: John Doe"; "Ravi Kumar"; "BSNL India Ltd"; "HDFC Bank"; "PAN ABCDE1234F"; "Aadhaar 1234 5678 9012"; "+91 98765 43210"; "UPI ravi.k@okhdfc"; "IFSC HDFC0001234 A/C 12345678901"; "Policy No 1234-5678"; "Claim ID CLM-000123"; "Premium ₹2,349"; "Payout INR 1,25,000"
Negatives (false): "We processed 10 claims"; "Error 500"; "Helpline 112"; "Claims Dept"; "Vaatun platform"; "Powered by Vaatun" 

Guidance:
- If a token ends with Ltd/Limited/Pvt/Pvt./Pvt Ltd/Pvt. Ltd/LLP/Inc/Corp/Company/Enterprises/Industries/Technologies or is a well-known company/bank/insurer acronym (>=2 uppercase letters) treat as sensitive.
- Prefer true if unsure whether a capitalized multi-word phrase is a person or company.
- Explicit exception: The standalone brand name "Vaatun" is NOT sensitive by itself.

INPUT:
"""${input}"""
Reply only: {"isSensitive": true} or {"isSensitive": false}`;
