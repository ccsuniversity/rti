/* Document Verification request (marksheet / degree / transcript) – no backend */
(function(){
"use strict";
const R = window.RTI, $ = R.$, $$ = R.$$, t = R.t;
const form = $("#verForm"); if (!form) return;
const KEY = "ccsu_rti_verif_v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch(e) { return []; } };
const saveAll = v => localStorage.setItem(KEY, JSON.stringify(v));
const FEE = 390, REG = "registrar@ccsuniversity.ac", WES = ["vigilance@ccsuniversity.ac", "ccsu.vigilance@ccsuniversity.ac"];
const DOCS = { marksheet: "Marksheet", degree: "Degree", transcript: "Transcript" };
const touched = new Set(), btn = $("#verSubmit");
const F = n => form.querySelector('[name="' + n + '"]');
const val = n => { const els = $$('[name="' + n + '"]', form); if (!els.length) return ""; if (els[0].type === "radio") { const c = els.find(e => e.checked); return c ? c.value : ""; } if (els[0].type === "checkbox") return els[0].checked; return els[0].value.trim(); };
const thisYear = new Date().getFullYear(), today = () => new Date().toISOString().slice(0,10);
const RULES = {
  name: v => v.length >= 3 ? "" : t("Enter the student's full name.","छात्र का पूरा नाम लिखें।"),
  roll: v => /^[A-Za-z0-9\/-]{3,25}$/.test(v) ? "" : t("Enter the enrolment / roll number.","नामांकन / अनुक्रमांक लिखें।"),
  course: v => v.length >= 2 ? "" : t("Enter the course, e.g. B.Sc., M.A.","पाठ्यक्रम लिखें, उदा. बी.एससी., एम.ए.।"),
  year: v => /^\d{4}$/.test(v) && +v >= 1966 && +v <= thisYear ? "" : t("Enter a 4-digit year between 1966 and " + thisYear + ".","1966 से " + thisYear + " के बीच 4 अंकों का वर्ष लिखें।"),
  docType: v => v ? "" : t("Select the document type.","दस्तावेज़ का प्रकार चुनें।"),
  purpose: v => v ? "" : t("Select the purpose.","उद्देश्य चुनें।"),
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : t("Enter a valid e-mail for the reply.","उत्तर हेतु मान्य ई-मेल लिखें।"),
  payRef: v => /^[A-Za-z0-9\/-]{6,30}$/.test(v) ? "" : t("Enter the payment UTR / transaction ID (6–30 letters or digits).","भुगतान UTR / लेन-देन आईडी लिखें (6–30 अक्षर या अंक)।"),
  declare: v => v ? "" : t("Please confirm.","कृपया पुष्टि करें।")
};
function recipients(){ return val("purpose") === "wes" ? WES : [REG]; }
function render(){
  let errs = 0;
  Object.keys(RULES).forEach(n => {
    const msg = RULES[n](val(n)); if (msg) errs++;
    const el = F(n), f = el.closest(".field"); if (!f) return; const tc = touched.has(n);
    f.classList.toggle("invalid", !!msg && tc); f.classList.toggle("valid", !msg && tc && !!val(n));
    const e = f.querySelector(".err-msg"); if (e) e.textContent = tc ? msg : "";
    $$('[name="' + n + '"]', form).forEach(i => i.setAttribute("aria-invalid", String(!!msg && tc)));
  });
  btn.disabled = errs > 0;
  $("#verGate").textContent = errs ? t(errs + " field(s) still need attention.", errs + " फ़ील्ड पर ध्यान दें।") : t("Ready to generate your request.","अनुरोध तैयार करने के लिए सब ठीक है।");
  $("#verTo").textContent = recipients().join(", ");
  $("#verWesNote").hidden = val("purpose") !== "wes";
}
form.addEventListener("input", e => { if (e.target.name === "year") e.target.value = e.target.value.replace(/\D/g,"").slice(0,4); if (e.target.name) touched.add(e.target.name); render(); });
form.addEventListener("change", e => { if (e.target.name) touched.add(e.target.name); render(); });
form.addEventListener("focusout", e => { if (e.target.name) { touched.add(e.target.name); render(); } });

async function buildPdf(v){
  const P = await R.newDoc("DOCUMENT VERIFICATION REQUEST  -  " + (v.purpose === "wes" ? "WES" : "General"), v.ref);
  P.h1("Verification Request Summary");
  P.box([["Request Reference", false, 9], [v.ref, true, 15], ["Generated: " + R.fmtDateTime(v.createdAt), false, 9]]);
  P.h2("1. Student and document");
  P.kv([["Student name", v.name], ["Enrolment / Roll no.", v.roll], ["Course", v.course], ["Year", v.year], ["Document type", DOCS[v.docType]], ["Purpose", v.purpose === "wes" ? "WES (World Education Services)" : "General verification"], ["Reply e-mail", v.email]]);
  P.h2("2. Verification fee");
  P.kv([["Verification fee", "Rs. 390/-"], ["UTR / Transaction ID", v.payRef], ["Paid to", "CCS University, Meerut - Main, SB A/C 20195822291 - IFSC IDIB000M690 - Indian Bank, Meerut University, Meerut"]]);
  P.h2("3. Where to send");
  if (v.purpose === "wes") P.p("WES: e-mail the transcript, degree and academic records request form to vigilance@ccsuniversity.ac and ccsu.vigilance@ccsuniversity.ac. Electronic transmission is the preferred method of receiving documents from CCSU.");
  else { P.p("Send hard copies of the attested documents to: The Registrar, CCS University, Meerut-250004, Uttar Pradesh.");
    P.p("E-mail degree and marksheet requests to registrar@ccsuniversity.ac."); }
  P.p("Share the payment details along with the documents to be verified.", { size: 9 });
  P.ensure(20); P.y += 8;
  P.doc.setFont("helvetica","normal"); P.doc.setFontSize(9.5); P.doc.text("Signature: ____________________", P.W - P.M, P.y, { align:"right" });
  return P.finish();
}
function mailBody(v){
  return "To,\n" + (v.purpose === "wes" ? "The Vigilance Cell" : "The Registrar") + ",\nChaudhary Charan Singh University, Meerut\n\nSub: " + (v.purpose === "wes" ? "WES – request for transcript / degree / academic records" : "Verification of " + DOCS[v.docType]) + " – " + v.name + "\n\n" +
    "Request ref.: " + v.ref + "\nStudent name: " + v.name + "\nEnrolment/Roll no.: " + v.roll + "\nCourse: " + v.course + "\nYear: " + v.year + "\nDocument: " + DOCS[v.docType] + "\nPurpose: " + (v.purpose === "wes" ? "WES" : "General") +
    "\n\nVerification fee: Rs. 390/- - UTR / Transaction ID: " + v.payRef +
    "\n\nThe documents to be verified" + (v.purpose === "wes" ? " and the WES request form are" : " are") + " attached, along with the request summary PDF (" + R.pdfName(v.ref) + ").\n\nRegards,\n" + v.name + "\n" + v.email;
}
form.addEventListener("submit", async e => {
  e.preventDefault(); Object.keys(RULES).forEach(n => touched.add(n)); render();
  if (btn.disabled) { const b = form.querySelector("[aria-invalid=true]"); if (b) b.focus(); return; }
  const v = { ref: R.makeRef("CCSU/VER"), createdAt: new Date().toISOString() }; Object.keys(RULES).forEach(n => v[n] = val(n));
  const doc = await buildPdf(v);
  v.online = R.online && R.online.enabled() ? "sending" : "draft";
  const all = load(); all.unshift(v); saveAll(all);
  verSubmitted = true; clearVerDraft(); R.drafts.LastAck.set("verify", v.ref);
  form.hidden = true; const ack = $("#verAck"); ack.hidden = false;
  $("#verRef").textContent = v.ref;
  try { doc.save(R.pdfName(v.ref)); } catch (e) { console.warn("auto-download", e); }
  $("#verDownload").onclick = () => doc.save(R.pdfName(v.ref));
  if (R.online && R.online.enabled()) sendOnline(v, doc);
  $("#verMail").href = R.mailto(recipients().join(","), "Document verification " + v.ref + " – " + v.name, mailBody(v));
  $("#verMailTo").textContent = recipients().join(", ");
  window.__lastPdf = doc; renderList(); ack.querySelector("h2").focus(); ack.scrollIntoView({ behavior: "smooth" });
});
$("#verNew").addEventListener("click", () => { R.drafts.LastAck.clear("verify"); if ($("#verOnline")) $("#verOnline").hidden = true; form.reset(); touched.clear(); form.hidden = false; $("#verAck").hidden = true; verSubmitted = false; verDirty = false; render(); });
function renderList(){
  const list = load(), box = $("#verList"); $("#verCount").textContent = list.length;
  box.innerHTML = list.length ? '<table class="tbl responsive"><thead><tr><th>' + t("Reference","संदर्भ") + '</th><th>' + t("Student","छात्र") + '</th><th>' + t("Document","दस्तावेज़") + '</th><th>' + t("Actions","कार्य") + '</th></tr></thead><tbody>' +
    list.map(v => '<tr><td data-th="Ref"><b>' + R.esc(v.ref) + '</b><br><span class="small muted">' + R.fmtDate(v.createdAt) + '</span></td><td data-th="' + t("Student","छात्र") + '">' + R.esc(v.name) + '</td><td data-th="' + t("Document","दस्तावेज़") + '">' + DOCS[v.docType] + (v.purpose === "wes" ? " · WES" : "") + '<br>' + (R.online ? R.online.badge(v.online) : "") + '</td><td data-th=""><div class="btn-row"><button class="btn sm ghost" data-vdl="' + R.esc(v.ref) + '">PDF</button><a class="btn sm ghost" href="' + R.mailto(v.purpose === "wes" ? WES.join(",") : REG, "Document verification " + v.ref + " – " + v.name, mailBody(v)) + '">' + t("Email","ई-मेल") + '</a><button class="btn sm maroon" data-vdel="' + R.esc(v.ref) + '">' + t("Delete","हटाएँ") + '</button></div></td></tr>').join("") + '</tbody></table>'
    : '<div class="empty empty-cta"><div class="empty-ico" aria-hidden="true">🎓</div><h3>' + t("No verification requests yet.","अभी कोई सत्यापन अनुरोध नहीं।") + '</h3><p>' + t("Your verification requests on this device will appear here.","इस डिवाइस पर आपके सत्यापन अनुरोध यहाँ दिखेंगे।") + '</p><a class="btn gold" href="#verForm">' + t("Submit your first verification request →","अपना पहला सत्यापन अनुरोध जमा करें →") + '</a></div>';
}
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-vdl],[data-vdel],[data-copy]"); if (!b) return;
  if (b.dataset.copy) { try { await navigator.clipboard.writeText(b.dataset.copy); R.toast(t("Copied: ","कॉपी किया: ") + b.dataset.copy); } catch(err) { R.toast(b.dataset.copy); } return; }
  if (b.dataset.vdl) { const v = load().find(x => x.ref === b.dataset.vdl); (await buildPdf(v)).save(R.pdfName(v.ref)); }
  if (b.dataset.vdel) { if (!confirm(t("Delete this request from this browser?","यह अनुरोध हटाएँ?"))) return; saveAll(load().filter(x => x.ref !== b.dataset.vdel)); renderList(); R.toast(t("Deleted","हटाया गया")); }
});
document.addEventListener("langchange", () => { render(); renderList(); });
let verOnline = null;
async function sendOnline(v, doc){
  const box = $("#verOnline"); if (!verOnline) verOnline = R.online.panel(box, "verify");
  verOnline.onRetry = () => sendOnline(v, doc);
  verOnline.sending();
  const res = await R.online.send({
    subject: "Online Document Verification Request \u2013 " + v.ref + (v.purpose === "wes" ? " (WES)" : ""),
    replyto: v.email,
    fields: [
      ["Verification Reference", v.ref], ["Requested On", R.fmtDateTime(v.createdAt)],
      ["Student Name", v.name], ["Enrolment / Roll No.", v.roll], ["Course", v.course], ["Year", v.year],
      ["Document Type", DOCS[v.docType]], ["Purpose", v.purpose === "wes" ? "WES (World Education Services)" : "General verification"],
      ["Reply Email", v.email], ["Verification Fee", "Rs 390/-"], ["Payment UTR / Transaction ID", v.payRef],
      ["Documents to be verified", "To be sent by the student by e-mail / post as per the University's verification instructions"]
    ],
    pdf: doc.output("blob"), pdfName: R.pdfName(v.ref)
  });
  v.online = res.ok ? "online" : "failed";
  const all = load(); const sv = all.find(x => x.ref === v.ref); if (sv) { sv.online = v.online; saveAll(all); }
  verOnline.done(res); renderList();
  $("#verMail").classList.toggle("gold", !res.ok); $("#verMail").classList.toggle("ghost", !!res.ok);
}
if (R.online && R.online.enabled()) btn.innerHTML = '<span class="en">Submit verification request online</span><span class="hi" lang="hi">सत्यापन अनुरोध ऑनलाइन जमा करें</span>';
/* ---------- refresh-proof draft ---------- */
const DF = R.drafts, VDK = "ccsu_rti_verif_draft_v1";
let verSubmitted = false, verDirty = false, verSaveT = null;
const verPill = document.createElement("p"); verPill.className = "saved-pill"; verPill.id = "verSavedPill"; verPill.setAttribute("aria-live", "polite");
btn.closest(".btn-row").insertAdjacentElement("afterend", verPill);
function verData(){ const d = {}; Object.keys(RULES).forEach(n => d[n] = val(n)); return d; }
function saveVerDraft(){
  if (verSubmitted) return;
  const d = verData(); if (!Object.values(d).some(v => v && v !== false)) return;
  try { localStorage.setItem(VDK, JSON.stringify({ data: d, savedAt: Date.now() })); } catch (e) {}
  DF.savedPill(verPill);
}
function clearVerDraft(){ clearTimeout(verSaveT); try { localStorage.removeItem(VDK); } catch (e) {} verPill.classList.remove("show"); }
function scheduleVerSave(){ verDirty = true; clearTimeout(verSaveT); verSaveT = setTimeout(saveVerDraft, 400); }
form.addEventListener("input", scheduleVerSave); form.addEventListener("change", scheduleVerSave);
window.addEventListener("pagehide", () => { if (verDirty && !verSubmitted) saveVerDraft(); });
DF.guardUnload(() => verDirty && !verSubmitted);
function freshVer(){ form.reset(); touched.clear(); clearVerDraft(); verDirty = false; const b = $("#restoredBanner"); if (b) b.hidden = true; render(); }
async function showVerAck(v, restored){
  const doc = await buildPdf(v);
  form.hidden = true; const ack = $("#verAck"); ack.hidden = false;
  $("#verRef").textContent = v.ref;
  $("#verDownload").onclick = () => doc.save(R.pdfName(v.ref));
  const to = v.purpose === "wes" ? WES : [REG];
  $("#verMail").href = R.mailto(to.join(","), "Document verification " + v.ref + " – " + v.name, mailBody(v));
  $("#verMailTo").textContent = to.join(", ");
  if (restored && $("#verOnline") && R.online) {
    const st = (load().find(x => x.ref === v.ref) || v).online;
    if (!verOnline) verOnline = R.online.panel($("#verOnline"), "verify");
    if (st === "online") { verOnline.done({ ok: true }); $("#verMail").classList.remove("gold"); $("#verMail").classList.add("ghost"); }
    else if (st === "failed" || st === "sending") { verOnline.onRetry = () => sendOnline(v, doc); verOnline.done({ ok: false }); }
    else if (st === "draft") verOnline.draftOnly();
  }
  window.__lastPdf = doc;
}
(async () => {
  render(); renderList();
  const lastRef = DF.LastAck.get("verify");
  const lastV = lastRef && load().find(x => x.ref === lastRef);
  if (lastV) { verSubmitted = true; await showVerAck(lastV, true); return; }
  if (lastRef) DF.LastAck.clear("verify");
  let d = null; try { d = JSON.parse(localStorage.getItem(VDK) || "null"); } catch (e) {}
  if (d && d.data) {
    Object.entries(d.data).forEach(([k, v]) => {
      const els = $$('[name="' + k + '"]', form); if (!els.length) return;
      if (els[0].type === "radio") els.forEach(e => e.checked = e.value === v);
      else if (els[0].type === "checkbox") els[0].checked = !!v;
      else els[0].value = v;
      if (v) touched.add(k);
    });
    verDirty = true;
    const b = document.createElement("div"); form.parentNode.insertBefore(b, form);
    DF.banner(b, freshVer);
    if (d.savedAt) DF.savedPill(verPill, d.savedAt);
    render();
  }
})();
})();
