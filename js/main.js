/*  אחוזת שבעת המינים: page logic (vanilla JS, no libraries except Leaflet for the map).
    Everything the owner may want to change is in the "settings" part right below. */
"use strict";

(() => {
  /* =====================================================================
     הגדרות: כאן משנים פרטים. כל מה שמוגדר null לא מופיע באתר.
     ===================================================================== */

  // ===== פרטי העסק =====
  const BIZ = {
    name: "אחוזת שבעת המינים",
    phone: "052-717-0170",              // מגוגל מפות
    whatsapp: "972527170170",           // אותו מספר, בפורמט בינלאומי בלי 0 ובלי מקפים (לוודא שיש בו וואטסאפ)
    address: "רחוב הזוהר, מירון",        // מגוגל מפות
    googleMaps: "https://www.google.com/maps/place/Seven+Species+Mansion/@32.9876327,35.4387016,17z/data=!4m6!3m5!1s0x151c244bc4272637:0xc51a56c3f716c417!8m2!3d32.9876327!4d35.4387016!16s%2Fg%2F11cs6djf4h",
    rating: 4.8,                        // הדירוג בגוגל (דצמבר 2026). null = לא מוצג
  };

  // ===== המיקום במפה (מגוגל מפות) =====
  const PIN = [32.9876327, 35.4387016];

  // ===== המתחם במספרים (מופיע בפתיחה ובבאנר בסוף) =====
  const FACTS = {
    units: 8,          // יחידות אירוח
    bedrooms: 9,       // חדרי שינה סגורים
    beds: 38,          // מקומות לינה (באתרי הצימרים כתוב 35 עד 40)
    hall: 65,          // עד כמה איש באולם
  };

  // ===== מחירים ללילה בשקלים (מספר, או null כל עוד לא רוצים להציג) =====
  const PRICES = { weekday: null, weekend: null };

  // ===== רשתות חברתיות (כתובת מלאה, או null) =====
  const SOCIAL = { instagram: null, facebook: null };

  // ===== תמונות: שם הקובץ בתיקייה img/photos ותיאור קצר (מופיע בגלריה ומוקרא לקוראי מסך) =====
  const PHOTOS = {
    "facade": "הכניסה לאחוזה, עם עצי הדקל והמדרגות",
    "facade-2": "חזית האחוזה והחצר",
    "night": "הכניסה לאחוזה בערב, מוארת",
    "roof": "מרפסת הנוף, עם כיסא ביצה ופינת ישיבה",
    "roof-2": "מרפסת הנוף המוצלת, מול הרי הגליל",
    "roof-chair": "כיסא ביצה על המרפסת העליונה",
    "terrace": "פינת ישיבה על המרפסת המוצלת",
    "courtyard": "החצר הפנימית מאבן, עם פינות ישיבה",
    "courtyard-2": "פינת ישיבה בחצר האבן",
    "courtyard-door": "הכניסה ליחידה מהחצר הפנימית",
    "walkway": "המעבר המקורה בין היחידות",
    "yard-kids": "חצר המשחקים, עם נדנדה וטרמפולינה",
    "trampoline": "טרמפולינה על המרפסת, מול הנוף",
    "garden-swing": "נדנדה בגינה, בצל העץ",
    "garden-path": "השביל בגינה, עם דשא ונדנדה",
    "garden-palm": "נדנדת ספסל בגינה ועצי דקל",
    "sign": "השלט של אחוזת שבעת המינים על דלת יחידה 5",
    "hall": "האולם ערוך לסעודה, עם מפות לבנות ופרחים",
    "hall-table": "האולם עם שולחן ארוך",
    "hall-kitchen": "המטבח המאובזר של האולם",
    "lounge": "פינת אוכל וישיבה באולם",
    "bed-1": "חדר שינה עם מיטה זוגית",
    "bed-2": "חדר שינה עם מיטה זוגית וארון",
    "bed-3": "חדר שינה עם מיטה זוגית וכורסה",
    "bed-4": "חדר שינה עם מטבחון ופינת אוכל",
    "bed-5": "חדר שינה עם מיטות צמודות",
    "twin": "חדר עם שתי מיטות יחיד",
    "kids-room": "חדר ילדים בעליית הגג",
    "penthouse": "הפנטהאוז: סלון ופינת אוכל תחת קורות עץ",
    "penthouse-2": "הפנטהאוז: פינת אוכל וספה",
    "living": "סלון ביחידה, עם מטבחון",
    "living-2": "סלון ופינת אוכל ביחידה",
    "kitchenette": "מטבחון עם מקרר גדול וספה",
    "bath-jacuzzi": "חדר רחצה עם אמבטיית ג'קוזי",
    "bath-jacuzzi-2": "חדר רחצה עם אמבטיית ג'קוזי וכיור כפול",
    "bath": "חדר רחצה עם אמבטיה",
  };


  // ===== ארבעת הכרטיסים בחלק "המתחם": אילו תמונות נפתחות בכל אחד =====
  const SPACES = {
    units: { name: "יחידות האירוח", photos: ["bed-1", "living", "bath-jacuzzi", "penthouse", "penthouse-2", "bed-2", "twin", "kids-room", "living-2", "kitchenette", "bed-3", "bed-4", "bed-5", "bath-jacuzzi-2", "bath"] },
    hall: { name: "האולם", photos: ["hall", "hall-table", "lounge", "hall-kitchen"] },
    kids: { name: "החצר והילדים", photos: ["yard-kids", "trampoline", "garden-swing", "garden-path", "garden-palm"] },
    outside: { name: "מרפסות ונוף", photos: ["roof", "roof-2", "roof-chair", "terrace", "courtyard", "courtyard-2", "courtyard-door", "walkway", "night"] },
  };

  // ===== הגלריה: הטאבים, והתמונות בכל טאב =====
  const GALLERY = [
    { tab: "חוץ", title: "האחוזה מבחוץ", text: "אחוזת אבן עם עצי דקל, מדרגות רחבות וחצר ירוקה, בלב מושב מירון.",
      photos: ["facade", "facade-2", "night", "sign", "walkway"] },
    { tab: "יחידות", title: "יחידות האירוח", text: "שמונה יחידות עם חדרי שינה, סלון, מטבחון וחדר רחצה פרטי.",
      photos: ["bed-1", "penthouse", "living", "bed-3", "twin", "kids-room", "bath-jacuzzi", "kitchenette"] },
    { tab: "אולם", title: "האולם", text: "אולם לעד 65 איש עם מטבח מאובזר, לסעודות שבת ולשמחות.",
      photos: ["hall", "hall-table", "lounge", "hall-kitchen"] },
    { tab: "ילדים", title: "החצר והילדים", text: "דשא, נדנדות וטרמפולינות, ופינות ישיבה בצל להורים.",
      photos: ["yard-kids", "garden-swing", "trampoline", "garden-path", "garden-palm"] },
    { tab: "מרפסות", title: "מרפסות וחצר האבן", text: "מרפסות מוצלות מול הרי הגליל, וחצר פנימית מאבן.",
      photos: ["roof", "roof-2", "courtyard", "terrace", "courtyard-2", "roof-chair"] },
  ];

  // ===== שאלות נפוצות =====
  // התשובות לפי מה שכתוב באתרי הצימרים; כדאי שהמארחים יעברו עליהן.
  const FAQ = [
    { q: "כמה אנשים אפשר לארח באחוזה?",
      a: "באחוזה 8 יחידות אירוח ו-9 חדרי שינה סגורים, עם עד כ-38 מקומות לינה (3 עד 8 מיטות ביחידה). אפשר לשכור את כל המתחם לקבוצה או למשפחה מורחבת." },
    { q: "אפשר להזמין רק חלק מהיחידות?",
      a: "כן. לכל יחידה כניסה, סלון, מטבחון וחדר רחצה משלה, כך שאפשר להגיע גם כמשפחה אחת או כזוג. כתבו לנו את התאריכים ומספר האורחים, ונבדוק מה פנוי." },
    { q: "מה כולל האולם?",
      a: "האולם מתאים לעד 65 איש, ויש בו מטבח מאובזר ושני חדרי שירותים. הוא מתאים לסעודות שבת, לשבת חתן, לחלאקה ולשמחות משפחתיות, ואפשר לשכור אותו גם לאירוע באמצע השבוע." },
    { q: "האחוזה מתאימה לשמירת שבת?",
      a: "כן. בכל יחידה מקרר, מיחם, קומקום ופלטת שבת, והאחוזה נמצאת במושב מירון, קרוב לבתי הכנסת ולציון הרשב\"י." },
    { q: "כמה רחוק זה מציון הרשב\"י?",
      a: "כ-10 דקות הליכה. צפת ושמורת הר מירון נמצאות בנסיעה של 10 עד 15 דקות." },
    { q: "יש מקום לילדים?",
      a: "יש חצרות עם דשא, נדנדות, מגלשה וטרמפולינות, ומרפסות גדולות עם פינות ישיבה בצל." },
  ];

  // ===== הצהרת נגישות =====
  const ACCESS_CONTACT = { name: null, phone: BIZ.phone, email: null };
  // מה נגיש במתחם עצמו. כל עוד הרשימה ריקה, החלק הזה לא מופיע בהצהרה.
  const ACCESS_PLACE = [];
  const DOCS_UPDATED = "דצמבר 2026";

  /* =====================================================================
     מכאן והלאה: הקוד של האתר
     ===================================================================== */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const photo = (k) => `img/photos/${k}.jpg`;
  const touch = matchMedia("(pointer: coarse)").matches;
  document.documentElement.classList.add("js");

  /* ---------- Contact details everywhere ---------- */
  const waLink = (t) => `https://wa.me/${BIZ.whatsapp}?text=${encodeURIComponent(t)}`;
  const openWA = (msg) => {
    // On phones (and inside Instagram's browser) popups are unreliable, so open WhatsApp in the same tab.
    if (touch) location.href = waLink(msg);
    else window.open(waLink(msg), "_blank", "noopener");
  };
  const telHref = "tel:+972" + BIZ.phone.replace(/\D/g, "").replace(/^0/, "");
  $$("[data-tel]").forEach((a) => (a.href = telHref));
  $$("[data-phone-text]").forEach((s) => { s.textContent = BIZ.phone; s.dir = "ltr"; });
  $(".hdr-call").setAttribute("aria-label", `חיוג ${BIZ.phone}`);  // on small screens only the icon shows
  $$("[data-address]").forEach((s) => (s.textContent = BIZ.address));
  $$("[data-address-title]").forEach((s) => (s.textContent = BIZ.address));
  if (BIZ.rating) $$("[data-rating]").forEach((s) => (s.textContent = BIZ.rating.toFixed(1)));
  else $$("[data-rating]").forEach((s) => s.closest("li")?.remove());  // no rating yet: drop it
  $$("[data-fact]").forEach((b) => {
    const v = FACTS[b.dataset.fact];
    if (v) b.textContent = v; else b.closest("li")?.remove();
  });
  $$("[data-google-link]").forEach((a) => (a.href = BIZ.googleMaps));
  $$("[data-year]").forEach((s) => (s.textContent = new Date().getFullYear()));
  $$("[data-wa]").forEach((el) => {
    if (el.tagName === "A") el.href = waLink(el.dataset.wa);
    el.addEventListener("click", (e) => { e.preventDefault(); openWA(el.dataset.wa); });
  });
  $$("[data-social]").forEach((a) => {
    const url = SOCIAL[a.dataset.social];
    if (url) { a.href = url; a.closest("li").hidden = false; }
  });

  /* ---------- Header + mobile menu ---------- */
  const hdr = $(".hdr");
  const menuBtn = $(".menu-btn"), menu = $("#mobile-menu");
  const navLinks = $$(".nav a");
  const hero = $(".hero");
  const onScroll = () => {
    hdr.classList.toggle("solid", scrollY > 40 || !menu.hidden);
    document.body.classList.toggle("mbar-on", scrollY > hero.offsetHeight - 120);
    let cur = null;
    navLinks.forEach((a) => { const t = $(a.getAttribute("href")); if (t && t.getBoundingClientRect().top <= innerHeight * 0.4) cur = a; });
    navLinks.forEach((a) => (a === cur ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const setMenu = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "סגירת התפריט" : "תפריט");
    menuBtn.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
    document.body.style.overflow = open ? "hidden" : "";
    onScroll();
  };
  menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });
  $$("a, button", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("resize", () => { if (innerWidth > 1080 && !menu.hidden) setMenu(false); });

  /* ---------- Prices, when set ---------- */
  const nis = (n) => "₪" + n.toLocaleString("he-IL");
  const facts = [
    PRICES.weekday && `אמצע שבוע: ${nis(PRICES.weekday)} ללילה`,
    PRICES.weekend && `סוף שבוע: ${nis(PRICES.weekend)} ללילה`,
  ].filter(Boolean);
  if (facts.length) {
    const ul = $(".facts");
    ul.innerHTML = facts.map((f) => `<li>${f}</li>`).join("");
    ul.hidden = false;
  }

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox"), lbImg = $(".lb-frame img"), lbCap = $(".lb-frame figcaption");
  let lbList = [], lbIdx = 0, lbOpener = null;
  const lbShow = (i) => {
    lbIdx = (i + lbList.length) % lbList.length;
    const k = lbList[lbIdx];
    lbImg.src = photo(k); lbImg.alt = PHOTOS[k] || "";
    lbCap.textContent = PHOTOS[k] || "";
    $(".lb-count").textContent = `${lbIdx + 1} מתוך ${lbList.length}`;
    [1, -1].forEach((d) => { const n = lbList[(lbIdx + d + lbList.length) % lbList.length]; new Image().src = photo(n); });
  };
  const lbOpen = (list, i, title) => {
    lbList = list; lbOpener = document.activeElement;
    $(".lb-name").textContent = title;
    lb.hidden = false; document.body.style.overflow = "hidden";
    lbShow(i);
    $(".lb-close").focus();
  };
  const lbClose = () => { lb.hidden = true; document.body.style.overflow = ""; lbOpener?.focus?.(); };
  $(".lb-close").addEventListener("click", lbClose);
  $(".lb-next").addEventListener("click", () => lbShow(lbIdx + 1));
  $(".lb-prev").addEventListener("click", () => lbShow(lbIdx - 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-stage")) lbClose(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") lbClose();
    else if (e.key === "ArrowLeft") lbShow(lbIdx + 1);   // RTL: left = next
    else if (e.key === "ArrowRight") lbShow(lbIdx - 1);
    else if (e.key === "Tab") { // keep focus inside
      const f = $$("button", lb); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 45) lbShow(lbIdx + (dx > 0 ? 1 : -1)); // RTL: the next photo comes from the left
  });

  /* ---------- Spaces: each card opens its photos ---------- */
  $$("[data-space]").forEach((b) => {
    const s = SPACES[b.dataset.space];
    b.setAttribute("aria-label", `${s.name}: ${s.photos.length} תמונות`);
    b.addEventListener("click", () => lbOpen(s.photos, 0, s.name));
  });

  /* ---------- Amenities: sideways row with arrows ---------- */
  const rail = $(".rail"), prev = $(".rail-prev"), next = $(".rail-next");
  const step = () => rail.firstElementChild.offsetWidth + 16;
  // RTL: scrollLeft is 0 at the start and goes negative
  const railState = () => {
    const max = rail.scrollWidth - rail.clientWidth;
    prev.disabled = Math.abs(rail.scrollLeft) < 4;
    next.disabled = Math.abs(rail.scrollLeft) > max - 4;
  };
  next.addEventListener("click", () => rail.scrollBy({ left: -step(), behavior: "smooth" }));
  prev.addEventListener("click", () => rail.scrollBy({ left: step(), behavior: "smooth" }));
  rail.addEventListener("scroll", railState, { passive: true });
  addEventListener("resize", railState);
  railState();

  /* ---------- Gallery: tabs, a big photo and thumbnails ---------- */
  const gxMain = $(".gx-main"), gxImg = $("img", gxMain);
  const gxTabs = $(".gx-tabs"), gxThumbs = $(".gx-thumbs"), gxCard = $(".gx-card");
  let gxTab = 0, gxIdx = 0;
  gxTabs.innerHTML = GALLERY.map((g, i) => `<button type="button" role="tab" aria-selected="${i === 0}">${g.tab}</button>`).join("");
  const gxShow = (i) => {
    const list = GALLERY[gxTab].photos;
    gxIdx = i;
    const k = list[i];
    gxImg.style.opacity = 0;
    setTimeout(() => { gxImg.src = photo(k); gxImg.alt = PHOTOS[k]; gxImg.style.opacity = 1; }, 160);
    $(".gx-cap b").textContent = GALLERY[gxTab].title;
    $(".gx-cap span").textContent = PHOTOS[k];
    $$("button", gxThumbs).forEach((b, j) => b.setAttribute("aria-current", j === i));
  };
  const gxSet = (t) => {
    gxTab = t;
    const g = GALLERY[t];
    $$("button", gxTabs).forEach((b, j) => b.setAttribute("aria-selected", j === t));
    $("img", gxCard).src = photo(g.photos[1] || g.photos[0]);
    $("h3", gxCard).textContent = g.title;
    $("p", gxCard).textContent = g.text;
    gxThumbs.innerHTML = g.photos.map((k) => `<button type="button" aria-label="${PHOTOS[k]}"><img src="${photo(k)}" alt="" loading="lazy"></button>`).join("");
    $$("button", gxThumbs).forEach((b, j) => b.addEventListener("click", () => gxShow(j)));
    gxShow(0);
  };
  $$("button", gxTabs).forEach((b, j) => b.addEventListener("click", () => gxSet(j)));
  gxSet(0);
  gxMain.addEventListener("click", () => lbOpen(GALLERY[gxTab].photos, gxIdx, GALLERY[gxTab].title));
  const allPhotos = [...new Set(GALLERY.flatMap((g) => g.photos))];
  $(".gx-all").addEventListener("click", () => lbOpen(allPhotos, 0, "כל התמונות"));

  /* ---------- Questions ---------- */
  $(".faq-list").innerHTML = FAQ.map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${f.q}</summary><p>${f.a}</p></details>`).join("");

  /* ---------- Availability request (WhatsApp) ---------- */
  const bookDlg = $("#dlg-book"), form = $("form", bookDlg);
  const fIn = form.elements.in, fOut = form.elements.out;
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const addDays = (s, n) => { const d = new Date(s + "T12:00"); d.setDate(d.getDate() + n); return iso(d); };
  const nightsBetween = () => Math.round((new Date(fOut.value + "T12:00") - new Date(fIn.value + "T12:00")) / 864e5);
  const heDate = (s) => new Date(s + "T12:00").toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "numeric" });
  const nightsText = (n) => (n === 1 ? "לילה אחד" : `${n} לילות`);
  const showNights = () => {
    const n = fIn.value && fOut.value ? nightsBetween() : 0;
    $(".nights", form).textContent = n > 0 ? nightsText(n) : "";
  };
  fIn.min = iso(new Date());
  fIn.addEventListener("change", () => {
    fOut.min = fIn.value ? addDays(fIn.value, 1) : fIn.min;
    if (fIn.value && (!fOut.value || fOut.value <= fIn.value)) fOut.value = addDays(fIn.value, 1);
    showNights();
  });
  fOut.addEventListener("change", showNights);
  // once a date is chosen, clear the earlier error
  [fIn, fOut].forEach((f) => f.addEventListener("change", () => {
    if (f.getAttribute("aria-invalid")) { f.removeAttribute("aria-invalid"); $(".f-error", form).hidden = true; }
  }));
  let bookOpener = null;
  const openBook = () => {
    closeDocs();
    bookOpener = document.activeElement;
    bookDlg.showModal(); document.body.style.overflow = "hidden";
    fIn.focus();
  };
  $$("[data-book]").forEach((b) => b.addEventListener("click", openBook));
  bookDlg.addEventListener("close", () => { document.body.style.overflow = ""; bookOpener?.focus?.(); });
  bookDlg.addEventListener("click", (e) => { if (e.target === bookDlg) bookDlg.close(); });
  $(".dlg-close", bookDlg).addEventListener("click", () => bookDlg.close());
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $(".f-error", form);
    const bad = !fIn.value ? fIn : !fOut.value || fOut.value <= fIn.value ? fOut : null;
    [fIn, fOut].forEach((f) => f.removeAttribute("aria-invalid"));
    if (bad) {
      bad.setAttribute("aria-invalid", "true");
      err.textContent = bad === fIn ? "בחרו תאריך הגעה" : "תאריך העזיבה צריך להיות אחרי תאריך ההגעה";
      err.hidden = false; bad.focus();
      return;
    }
    err.hidden = true;
    const a = Math.max(1, +form.elements.adults.value || 1), k = Math.max(0, +form.elements.kids.value || 0);
    const name = form.elements.name.value.trim(), note = form.elements.note.value.trim();
    const msg = [
      `שלום, אשמח לבדוק זמינות ב${BIZ.name}.`,
      `הגעה: ${heDate(fIn.value)}`,
      `עזיבה: ${heDate(fOut.value)} (${nightsText(nightsBetween())})`,
      `אורחים: ${a === 1 ? "מבוגר אחד" : a + " מבוגרים"}${k ? (k === 1 ? " וילד אחד" : ` ו-${k} ילדים`) : ""}`,
      name && `שם: ${name}`,
      note && `הערה: ${note}`,
    ].filter(Boolean).join("\n");
    openWA(msg);
    bookDlg.close();
  });


  /* ---------- Booking bar under the opening photo ----------
     Dates and guests are picked right on the home page; the button opens the full form already filled in. */
  const qb = $("#quick-book");
  const qIn = qb.elements.in, qOut = qb.elements.out;
  qIn.min = iso(new Date());
  qIn.addEventListener("change", () => {
    qOut.min = qIn.value ? addDays(qIn.value, 1) : qIn.min;
    if (qIn.value && (!qOut.value || qOut.value <= qIn.value)) qOut.value = addDays(qIn.value, 1);
  });
  qb.addEventListener("submit", (e) => {
    e.preventDefault();
    fIn.value = qIn.value;
    fOut.min = fIn.value ? addDays(fIn.value, 1) : fIn.min;
    fOut.value = qOut.value;
    form.elements.adults.value = Math.min(70, Math.max(1, +qb.elements.guests.value || 2));
    form.elements.kids.value = 0;
    [fIn, fOut].forEach((f) => f.removeAttribute("aria-invalid"));
    $(".f-error", form).hidden = true;
    showNights();
    openBook();
    // go straight to what is still missing
    (!fIn.value ? fIn : !fOut.value ? fOut : form.elements.name).focus();
  });
  /* ---------- Accessibility statement + privacy policy ---------- */
  $$(".doc-updated").forEach((s) => (s.textContent = DOCS_UPDATED));
  const telA = (p) => `<a href="tel:+972${p.replace(/\D/g, "").replace(/^0/, "")}" dir="ltr">${p}</a>`;
  $(".acc-contact").innerHTML = [
    ACCESS_CONTACT.name && `<li>אחראי/ת נגישות: ${ACCESS_CONTACT.name}</li>`,
    ACCESS_CONTACT.phone && `<li>טלפון: ${telA(ACCESS_CONTACT.phone)}</li>`,
    ACCESS_CONTACT.email && `<li>דוא״ל: <a href="mailto:${ACCESS_CONTACT.email}" dir="ltr">${ACCESS_CONTACT.email}</a></li>`,
  ].filter(Boolean).join("");
  if (ACCESS_PLACE.length) {
    $(".acc-place-list").innerHTML = ACCESS_PLACE.map((x) => `<li>${x}</li>`).join("");
    $(".acc-place").hidden = false;
  }
  const docs = { accessibility: $("#dlg-accessibility"), privacy: $("#dlg-privacy") };
  let docOpener = null;
  function closeDocs() { Object.values(docs).forEach((d) => d.open && d.close()); }
  const openDoc = (name) => {
    const d = docs[name];
    if (!d || d.open) return;
    closeDocs();
    docOpener = document.activeElement;
    d.showModal(); d.scrollTop = 0; document.body.style.overflow = "hidden";
    d.querySelector(".dlg-close").focus();
    history.replaceState(null, "", `#${name}`);
  };
  Object.values(docs).forEach((d) => {
    d.addEventListener("close", () => {
      document.body.style.overflow = "";
      if (/^#(accessibility|privacy)$/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
      docOpener?.focus?.();
    });
    d.querySelector(".dlg-close").addEventListener("click", () => d.close());
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  });
  $$("[data-dlg]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openDoc(a.dataset.dlg); }));
  if (/^#(accessibility|privacy)$/.test(location.hash)) openDoc(location.hash.slice(1));

  /* ---------- Map: satellite / street map with a pin on the villa ---------- */
  const ll = PIN.join(",");
  $$('a[href^="https://waze.com/ul"]').forEach((a) => (a.href = `https://waze.com/ul?ll=${ll}&navigate=yes`));
  $$('a[href^="https://www.google.com/maps/search"]').forEach((a) => (a.href = BIZ.googleMaps));
  const mapEl = $(".map-canvas");
  if (window.L && mapEl) {
    const map = L.map(mapEl, {
      center: PIN, zoom: 17, minZoom: 9, maxZoom: 19,
      zoomControl: false, scrollWheelZoom: false, dragging: !touch, tap: false,
    });
    L.control.zoom({ position: "bottomleft", zoomInTitle: "הגדלה", zoomOutTitle: "הקטנה" }).addTo(map);
    map.attributionControl.setPrefix(false);
    const esri = (service, opts = {}) => L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/${service}/MapServer/tile/{z}/{y}/{x}`,
      { maxNativeZoom: 19, maxZoom: 19, ...opts });
    const layers = {
      k: L.layerGroup([
        esri("World_Imagery", { attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics" }),
        esri("Reference/World_Transportation", { opacity: .7 }),
        esri("Reference/World_Boundaries_and_Places"),
      ]),
      m: esri("World_Street_Map", { attribution: "&copy; Esri, HERE, Garmin, &copy; OpenStreetMap" }),
    };
    let mapType = "k"; // k = לוויין, m = מפה
    const setMap = () => {
      Object.entries(layers).forEach(([t, l]) => (t === mapType ? l.addTo(map) : map.removeLayer(l)));
      $$(".map-switch button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === mapType));
    };
    $$(".map-switch button").forEach((b) => b.addEventListener("click", () => { if (mapType !== b.dataset.t) { mapType = b.dataset.t; setMap(); } }));
    setMap();
    L.marker(PIN, {
      icon: L.divIcon({
        className: "vl-pin",
        html: `<b class="vl-tag">${BIZ.name}</b><svg class="vl-drop" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31s-11-10.4-11-19a11 11 0 0 1 22 0c0 8.6-11 19-11 19z"/><circle cx="12" cy="12" r="4.2"/></svg>`,
        iconSize: [0, 0], iconAnchor: [0, 0],
      }),
      keyboard: false, title: BIZ.name,
    }).addTo(map);
    // on phones: one finger scrolls the page, two fingers move the map
    if (touch) {
      mapEl.addEventListener("touchstart", (e) => (e.touches.length > 1 ? map.dragging.enable() : map.dragging.disable()), { passive: true });
      mapEl.addEventListener("touchend", () => map.dragging.disable(), { passive: true });
    }
    new ResizeObserver(() => map.invalidateSize()).observe(mapEl);
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    // cards in the same row come in one after another
    reveals.forEach((el) => {
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      const i = sibs.indexOf(el);
      if (sibs.length > 2 && i > 0) el.style.transitionDelay = `${Math.min(i, 6) * 80}ms`;
    });
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -4% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add("in"));
})();
