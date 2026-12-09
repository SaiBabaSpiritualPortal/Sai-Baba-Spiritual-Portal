/* Site-wide configuration. No secrets belong here – everything in this file is public. */
window.SAI_CONFIG = {
  GA_ID: "G-ZGTECZT0GM",
  SITE_URL: "https://saibabaspiritualportal.github.io/Sai-Baba-Spiritual-Portal/",
  // Existing Google Apps Script web app that returns stories from the Google Sheet (read only).
  MIRACLES_READ_API: "https://script.google.com/macros/s/AKfycbxEMxINPnuddrqy72-FXAyVRyTW5I-UjvnEYlFuHslNuId6jUC5RqXg9Kdgvmm2B1DCJw/exec",
  // Set this to the URL of the NEW moderated Apps Script (apps-script/Code.gs) once deployed.
  // While empty, the website does not pretend to accept stories: it links to the Google Form instead.
  MIRACLES_SUBMIT_API: "",
  MIRACLES_FORM_URL: "https://docs.google.com/forms/d/e/1FAIpQLSc67HpyGedHobqRiVFJNhZ-TC8m-KtLVhiHeiBFV65j4W5SNg/viewform",
  // Existing Apps Script used by the contact form.
  CONTACT_API: "https://script.google.com/macros/s/AKfycbx-aZ4Oem8Hs6ZaXyplSz5MROxlOYHxNvZquux6q9cOzrN0tHwg99tN91CyOgPz6MCV/exec"
};
