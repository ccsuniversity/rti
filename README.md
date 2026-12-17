<p align="center"><img src="assets/img/ccsu-seal-192.png" width="110" alt="CCSU seal"></p>
<h1 align="center">Online RTI & Document Verification Portal · Chaudhary Charan Singh University, Meerut</h1>
<p align="center"><b>चौधरी चरण सिंह विश्वविद्यालय, मेरठ — ऑनलाइन आरटीआई एवं दस्तावेज़ सत्यापन पोर्टल</b><br><i>यत्र सत्यस्य परमं निधानम्</i></p>
<p align="center"><a href="https://ccsuniversity.github.io/rti/"><b>▶ Open the live portal</b></a> · <a href="https://www.ccsuniversity.ac">ccsuniversity.ac</a> · <a href="https://verification.ccsuniversity.ac">verification.ccsuniversity.ac</a> · <a href="https://ccsuniversityweb.com">Result Portal</a></p>

A fully static, bilingual (English / हिन्दी) portal for filing **Right to Information (RTI) applications** and **First Appeals** to Chaudhary Charan Singh University (CCSU), Meerut, under the RTI Act, 2005 and the Uttar Pradesh RTI Rules, 2015, plus a **Document Verification** section for marksheets, degrees, transcripts and WES. It runs on **GitHub Pages** with no backend, database, sign-up or third-party scripts.

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Instructions: who can apply, fee, word limit, timelines, how to send |
| `apply.html` | 3-step **Online RTI Form**: Personal Details → RTI Details → Payment & Submit |
| `track.html` | **Track Application** by reference number (30-day countdown) and **My Applications** (view / PDF / appeal / delete) |
| `appeal.html` | **First Appeal** (Sec 19(1)). Prefills from a saved application, works out the 30-day appeal deadline and asks for a delay reason if late |
| `verify.html` | **Document Verification**: the official instructions from verification.ccsuniversity.ac (Rs 390/- fee, bank and DD details, WES), plus a request form that produces a PDF summary and an e-mail draft |
| `faq.html`, `privacy.html`, `staff.html`, `404.html` | FAQ, privacy note, staff information (no login), not-found page |

**Reactive form features:** live validation with inline errors and green checks; Next/Submit stay disabled until the step is valid; an animated stepper; conditional fields (organisation name, BPL certificate, permanent address, UP district dropdown, "Other" department); instant PDF type and size checks (BPL ≤ 200 KB, supporting doc ≤ 2 MB); Aadhaar optional, with a Verhoeff checksum when filled; a live 3000-character / 500-word counter; a live fee box (₹10 or *Exempt* for BPL) and summary; a full review with **Edit** links; an autosaved draft with a **Resume draft** banner; and an English/Hindi toggle that is remembered across pages.

**On submit** the browser generates a reference number (`CCSU/RTI/YYYY/MMDD####`, appeals `CCSU/RTI/FA/…`, verification `CCSU/VER/…`) and a PDF (an acknowledgement slip plus the application in Form 2 format) using a locally vendored [jsPDF 4.2.1](assets/js/vendor/) (MIT). It then offers **Download PDF** and a prefilled **mailto:** draft. A copy is kept in `localStorage`. Verification e-mails go to registrar@ccsuniversity.ac for general requests, and to vigilance@ccsuniversity.ac and ccsu.vigilance@ccsuniversity.ac for WES.

## Configure: `assets/js/config.js`
Edit only this file. Keep the quotes, and leave a value `""` until it is notified.

| Key | Current value | Fill with |
|---|---|---|
| `rtiEmail` | `registrar@ccsuniversity.ac` (confirmed) | RTI cell e-mail (used by all RTI mailto buttons) |
| `pio.name`, `pio.designation`, `pio.email`, `pio.phone` | empty → shows "Public Information Officer (PIO), CCS University" | Officer details as notified by the University |
| `faa.name`, `faa.designation`, `faa.email`, `faa.phone` | empty → shows "First Appellate Authority, CCS University" | First Appellate Authority details |
| `pio.address`, `faa.address` | Registrar office, Ramgarhi, Meerut 250004 | Exact postal address of each officer |
| `fee.paymentUrl` | empty → no Pay button | Official online RTI fee link (a **Pay Fee** button then appears on Step 3) |
| `fee.payableTo` | empty | Payee for the RTI fee by DD / IPO |
| `staffContact` | RTI Cell, registrar@ccsuniversity.ac | Staff page contact |

## Deploy
GitHub Pages serves this repo from the `main` branch, root folder (`.nojekyll` included). There is no build step, so a push to `main` goes live within about a minute. To preview locally, run `python3 -m http.server` in the parent folder and open `http://localhost:8000/rti/`. PDF generation needs http(s), not `file://`.

## Privacy
Everything stays in the applicant's browser (`localStorage`). Uploaded files are only checked for type and size and are never read or sent. Data leaves the device only through the user-initiated `mailto:` link, or a printed copy sent by post.

## Legal basis (verified)
| Fact used in the portal | Source |
|---|---|
| Any citizen may seek information (Sec 3); no reasons required (Sec 6(2)) | [RTI Act, 2005](https://rti.gov.in/rti-act.pdf) |
| Reply within 30 days, or 48 hours for life or liberty (Sec 7(1)); deemed refusal (Sec 7(2)) | RTI Act, 2005 |
| No fee for persons below the poverty line (Sec 7(5)) | RTI Act, 2005 |
| First Appeal within 30 days; late appeal admissible for sufficient cause (Sec 19(1)) | RTI Act, 2005 |
| Second Appeal within 90 days to the State Information Commission (Sec 19(3)) | RTI Act, 2005 |
| Application fee ₹10 (Rule 5(1)); ₹2 per page (Rule 5(2)(i)); inspection ₹10 for the first hour, then ₹5 per 15 minutes (Rule 5(2)(iv)) | [Uttar Pradesh Right to Information Rules, 2015](https://lawhelpline.in/wp-content/uploads/2024/01/Right_to_information_Rules_2015.pdf), Notification No. 544/43-2-2015, 3 Dec 2015 (English translation) |
| Request must not exceed **500 words** (Rule 4(2)(c)); Form 2 or plain paper with the same details (Rule 4(1)) | UP RTI Rules, 2015 |
| Second appeals go to the Uttar Pradesh State Information Commission, Lucknow, filed online | [upsic.up.gov.in](https://upsic.up.gov.in) |
| Verification fee, bank account, DD payee, WES and contact e-mails | [verification.ccsuniversity.ac](https://verification.ccsuniversity.ac) |

This portal helps applicants prepare their requests. It does not replace the statutory process, and officer details must come from the University's notified list.

---
© 2026 Chaudhary Charan Singh University, Meerut · Ramgarhi, Meerut, Uttar Pradesh 250004 · [registrar@ccsuniversity.ac](mailto:registrar@ccsuniversity.ac)
