/* First Appeal form – Section 19(1) */
(function(){
"use strict";
const R = window.RTI, C = R.C, $ = R.$, $$ = R.$$, t = R.t;
const form = $("#appealForm"); if (!form) return;
const sel = $("#appPick"), btn = $("#appealSubmit");
const touched = new Set();
R.Store.apps().forEach(a => sel.add(new Option(a.ref + " – " + a.r.subject.slice(0, 50), a.ref)));
const F = n => form.querySelector('[name="' + n + '"]');
const val = n => { const el = F(n); return el.type === "checkbox" ? el.checked : el.value.trim(); };
function prefill(ref){
  const a = R.Store.findApp(ref); const info = $("#prefillInfo");
  if (!a) { info.hidden = true; return; }
  F("appRef").value = a.ref; F("name").value = a.p.name; F("email").value = a.p.email; F("mobile").value = a.p.mobile;
  F("address").value = R.addrStr(a.p.comm); F("appDate").value = a.submittedAt.slice(0,10); F("subject").value = a.r.subject;
  ["appRef","name","email","mobile","address","appDate","subject"].forEach(n => touched.add(n));
  info.hidden = false; info.innerHTML = "✓ " + t("Details prefilled from your saved application ","आपके सहेजे गए आवेदन से विवरण भरा गया ") + "<b>" + R.esc(a.ref) + "</b>.";
  sel.value = a.ref; render();
}
sel.addEventListener("change", () => prefill(sel.value));
const RULES = {
  appRef: v => v.length >= 6 ? "" : t("Enter the RTI application reference number.","आरटीआई आवेदन संदर्भ संख्या लिखें।"),
  name: v => v.length >= 3 ? "" : t("Enter your name.","अपना नाम लिखें।"),
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : t("Enter a valid e-mail address.","मान्य ई-मेल लिखें।"),
  mobile: v => !v || /^[6-9]\d{9}$/.test(v) ? "" : t("10-digit mobile number.","10 अंकों का मोबाइल नंबर।"),
  address: v => v.length >= 10 ? "" : t("Enter your postal address.","अपना डाक पता लिखें।"),
  appDate: v => !v ? t("Enter the date of your RTI application.","आवेदन की तिथि लिखें।") : v > new Date().toISOString().slice(0,10) ? t("Date cannot be in the future.","तिथि भविष्य की नहीं हो सकती।") : "",
  replyDate: v => { if (val("noReply")) return ""; if (!v) return t("Enter the PIO's reply date, or tick 'No reply'.","लोक सूचना अधिकारी के उत्तर की तिथि लिखें या 'उत्तर नहीं' चुनें।"); if (val("appDate") && v < val("appDate")) return t("Reply date is before the application date.","उत्तर तिथि आवेदन तिथि से पहले है।"); if (v > new Date().toISOString().slice(0,10)) return t("Date cannot be in the future.","तिथि भविष्य की नहीं हो सकती।"); return ""; },
  noReply: v => { if (!v) return ""; const d = val("appDate"); if (d && R.daysBetween(d, new Date()) <= C.replyDays) return t("The 30-day reply period has not ended yet (it ends on ","30 दिन की उत्तर अवधि अभी समाप्त नहीं हुई (समाप्ति: ") + R.fmtDate(R.addDays(d, C.replyDays)) + ")."; return ""; },
  grounds: v => v.length < 30 ? t("Explain the grounds of appeal (at least 30 characters).","अपील के आधार लिखें (कम से कम 30 अक्षर)।") : v.length > 3000 ? t("Maximum 3000 characters.","अधिकतम 3000 अक्षर।") : "",
  relief: () => "", subject: () => "",
  delayReason: v => (deadline().late && v.length < 10) ? t("Explain the reason for delay so the FAA can consider condoning it.","विलंब का कारण बताएँ।") : "",
  declare: v => v ? "" : t("Please accept the declaration.","कृपया घोषणा स्वीकार करें।")
};
function deadline(){
  const nr = val("noReply"), base = nr ? (val("appDate") ? R.addDays(val("appDate"), C.replyDays) : null) : (val("replyDate") ? new Date(val("replyDate")) : null);
  if (!base) return {};
  const last = R.addDays(base, C.firstAppealDays), left = R.daysBetween(new Date(), last);
  return { last, left, late: left < 0 };
}
function render(){
  const dl = deadline(), box = $("#appealDeadline");
  F("replyDate").disabled = val("noReply"); $("#replyDateField").classList.toggle("closed", val("noReply"));
  $("#delayField").classList.toggle("closed", !dl.late); F("delayReason").disabled = !dl.late;
  if (dl.last) { box.hidden = false; box.className = "notice " + (dl.late ? "err" : "ok");
    box.innerHTML = dl.late ? "⚠ " + t("The 30-day period for the First Appeal ended on ","प्रथम अपील की 30 दिन की अवधि समाप्त हुई: ") + "<b>" + R.fmtDate(dl.last) + "</b>. " + t("You can still file; the FAA may admit it if you show sufficient cause for the delay (proviso to Sec 19(1)).","आप फिर भी अपील कर सकते हैं; पर्याप्त कारण होने पर प्रथम अपीलीय अधिकारी इसे स्वीकार कर सकते हैं।")
      : "⏳ " + t("Last date to file this First Appeal: ","प्रथम अपील की अंतिम तिथि: ") + "<b>" + R.fmtDate(dl.last) + "</b> (" + dl.left + " " + t("days left","दिन शेष") + ")."; }
  else box.hidden = true;
  let errs = 0;
  Object.keys(RULES).forEach(n => {
    const el = F(n); if (!el) return; const msg = el.disabled ? "" : RULES[n](val(n)); if (msg) errs++;
    const f = el.closest(".field"); if (!f) return; const t1 = touched.has(n);
    f.classList.toggle("invalid", !!msg && t1); f.classList.toggle("valid", !msg && t1 && !!val(n) && !el.disabled);
    const e = f.querySelector(".err-msg"); if (e) e.textContent = t1 ? msg : ""; el.setAttribute("aria-invalid", String(!!msg && t1));
  });
  btn.disabled = errs > 0;
  $("#appealGate").textContent = errs ? t(errs + " field(s) still need attention.", errs + " फ़ील्ड पर ध्यान दें।") : t("Ready to generate your appeal.","आपकी अपील तैयार करने के लिए सब ठीक है।");
  $("#groundsCount").textContent = val("grounds").length + " / 3000";
}
form.addEventListener("input", e => { if (e.target.name === "mobile") e.target.value = e.target.value.replace(/\D/g,"").slice(0,10); if (e.target.name) touched.add(e.target.name); render(); });
form.addEventListener("change", e => { if (e.target.name) touched.add(e.target.name); render(); });
form.addEventListener("focusout", e => { if (e.target.name) { touched.add(e.target.name); render(); } });
form.addEventListener("submit", async e => {
  e.preventDefault(); Object.keys(RULES).forEach(n => touched.add(n)); render(); if (btn.disabled) { const bad = form.querySelector("[aria-invalid=true]"); if (bad) bad.focus(); return; }
  const dl = deadline();
  const ap = { ref: R.makeRef(C.appealPrefix), createdAt: new Date().toISOString(), appRef: val("appRef"), name: val("name"), email: val("email"), mobile: val("mobile"), address: val("address"),
    appDate: val("appDate"), subject: val("subject"), noReply: val("noReply"), replyDate: val("noReply") ? "" : val("replyDate"), grounds: val("grounds"), relief: val("relief"),
    lastDate: dl.last ? dl.last.toISOString() : "", late: !!dl.late, delayReason: dl.late ? val("delayReason") : "" };
  const doc = await R.buildAppealPdf(ap);
  ap.online = R.online && R.online.enabled() ? "sending" : "draft";
  R.Store.saveAppeal(ap);
  form.hidden = true; const ack = $("#appealAck"); ack.hidden = false;
  $("#apRef").textContent = ap.ref;
  try { doc.save(R.pdfName(ap.ref)); } catch (e) { console.warn("auto-download", e); }
  $("#apDownload").onclick = () => doc.save(R.pdfName(ap.ref));
  if (R.online && R.online.enabled()) sendOnline(ap, doc); else if ($("#apOnline")) { $("#apOnline").hidden = false; R.online && R.online.panel($("#apOnline"), "appeal").draftOnly(); }
  $("#apMail").href = R.mailto(R.faaEmail(), "First Appeal " + ap.ref + " (RTI " + ap.appRef + ")", R.appealMailBody(ap));
  window.__lastPdf = doc; window.scrollTo({ top: 0, behavior: "smooth" }); ack.querySelector("h2").focus();
});
let apOnline = null;
async function sendOnline(ap, doc){
  const box = $("#apOnline"); if (!apOnline) apOnline = R.online.panel(box, "appeal");
  apOnline.onRetry = () => sendOnline(ap, doc);
  apOnline.sending();
  const res = await R.online.send({
    subject: "Online RTI First Appeal \u2013 " + ap.ref,
    replyto: ap.email,
    fields: [
      ["First Appeal Reference", ap.ref], ["RTI Application Reference", ap.appRef], ["Filed On", R.fmtDateTime(ap.createdAt)],
      ["Appellant Name", ap.name], ["Email", ap.email], ["Mobile", ap.mobile ? "+91 " + ap.mobile : "-"], ["Postal Address", ap.address],
      ["Date of RTI Application", ap.appDate], ["Subject of RTI Application", ap.subject || "-"],
      ["PIO Reply", ap.noReply ? "No reply received within 30 days" : "Reply dated " + ap.replyDate],
      ["Grounds of Appeal", ap.grounds], ["Relief Sought", ap.relief || "-"],
      ["Last Date for First Appeal", ap.lastDate ? R.fmtDate(ap.lastDate) : "-"], ["Filed Late", ap.late ? "Yes" : "No"], ["Reason for Delay", ap.delayReason || "-"]
    ],
    pdf: doc.output("blob"), pdfName: R.pdfName(ap.ref)
  });
  ap.online = res.ok ? "online" : "failed";
  const all = R.Store.appeals(); const sv = all.find(x => x.ref === ap.ref); if (sv) { sv.online = ap.online; R.Store.saveAppeal(sv); }
  apOnline.done(res);
  $("#apMail").classList.toggle("gold", !res.ok); $("#apMail").classList.toggle("ghost", !!res.ok);
}
if (R.online && R.online.enabled()) btn.innerHTML = '<span class="en">Submit First Appeal online</span><span class="hi" lang="hi">प्रथम अपील ऑनलाइन जमा करें</span>';
document.addEventListener("langchange", render);
const q = new URLSearchParams(location.search).get("ref"); if (q) prefill(q);
render();
})();
