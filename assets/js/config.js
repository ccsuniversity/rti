/*
 * ============================================================================
 *  CCSU ONLINE RTI PORTAL  —  CONFIGURATION
 *  Edit ONLY this file to set officer details, the RTI e-mail and fee payment.
 *  Leave a value as "" (empty) if it is not yet notified; the portal will then
 *  show the generic designation text instead. Never put personal data of
 *  applicants here.
 * ============================================================================
 */
window.CCSU_RTI_CONFIG = {
  universityName: "Chaudhary Charan Singh University, Meerut",
  universityNameHi: "चौधरी चरण सिंह विश्वविद्यालय, मेरठ",
  address: "Chaudhary Charan Singh University, Ramgarhi, Meerut, Uttar Pradesh 250004",

  // E-mail to which applicants send their generated application / appeal (mailto).
  rtiEmail: "registrar@ccsuniversity.ac",

  // ---- Public Information Officer (fill from the University's notified list) ----
  pio: {
    title: "Public Information Officer (PIO), CCS University",
    name: "",          // e.g. officer's name as notified  (TO BE FILLED)
    designation: "",   // e.g. Deputy Registrar           (TO BE FILLED)
    email: "",         // leave "" to use rtiEmail
    phone: "",
    address: "Office of the Registrar, Chaudhary Charan Singh University, Ramgarhi, Meerut, Uttar Pradesh 250004"
  },

  // ---- First Appellate Authority ----
  faa: {
    title: "First Appellate Authority, CCS University",
    name: "",          // (TO BE FILLED)
    designation: "",   // (TO BE FILLED)
    email: "",         // leave "" to use rtiEmail
    phone: "",
    address: "Chaudhary Charan Singh University, Ramgarhi, Meerut, Uttar Pradesh 250004"
  },

  // ---- Fee (Rule 5(1), UP RTI Rules 2015: Rs 10; BPL exempt under Sec 7(5), RTI Act) ----
  fee: {
    amount: 10,
    paymentUrl: "",    // official online payment link, if any. "" = no Pay button
    payableTo: "",     // e.g. "Finance Officer, CCS University, Meerut" for DD / IPO (TO BE FILLED)
    note: "The application fee is payable in the mode notified by the University (cash against receipt, demand draft, banker's cheque or Indian Postal Order payable to the University, or its official online link). Quote the receipt / DD / IPO / UTR number below."
  },

  // ---- Staff page contact ----
  staffContact: {
    office: "RTI Cell, Office of the Registrar, CCS University, Meerut",
    email: "registrar@ccsuniversity.ac",
    phone: ""
  },

  referencePrefix: "CCSU/RTI",
  appealPrefix: "CCSU/RTI/FA",
  replyDays: 30,        // Sec 7(1) RTI Act
  firstAppealDays: 30,  // Sec 19(1)
  secondAppealDays: 90  // Sec 19(3)
};
