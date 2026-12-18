/* Weekly opening schedule for the 15 chapters (pacing, not access control).
 *
 * HOW TO USE (edit this block only):
 * - Each chapter opens by itself at its "opens" time. Times are Vancouver
 *   time: since November 2026 B.C. stays on UTC-7 all year, so every time
 *   ends in -07:00 (7 pm Vancouver = 7:45 am the next day in Nepal).
 * - To open a week early, set its status to "open".
 * - To hold a week back, set its status to "closed". It stays closed until you
 *   change it back to "auto" (or "open").
 * - Leave status as "auto" to follow the date.
 * - To read every chapter yourself before it opens, visit the course page once
 *   with ?preview=all at the end of the address (for example index.html?preview=all).
 *   ?preview=off turns it off again. Readers are not told about this.
 *
 * Note: this paces the course. The chapters are still in the page source and in
 * the public GitHub repository; it is not a lock for paid material.
 */
window.JD_COURSE_SCHEDULE = {
  chapters: [
    { chapter: 1,  opens: "2027-02-01T19:00:00-07:00", status: "auto" },
    { chapter: 2,  opens: "2027-02-08T19:00:00-07:00", status: "auto" },
    { chapter: 3,  opens: "2027-02-15T19:00:00-07:00", status: "auto" },
    { chapter: 4,  opens: "2027-02-22T19:00:00-07:00", status: "auto" },
    { chapter: 5,  opens: "2027-03-01T19:00:00-07:00", status: "auto" },
    { chapter: 6,  opens: "2027-03-08T19:00:00-07:00", status: "auto" },
    { chapter: 7,  opens: "2027-03-15T19:00:00-07:00", status: "auto" },
    { chapter: 8,  opens: "2027-03-22T19:00:00-07:00", status: "auto" },
    { chapter: 9,  opens: "2027-03-29T19:00:00-07:00", status: "auto" },
    { chapter: 10, opens: "2027-04-05T19:00:00-07:00", status: "auto" },
    { chapter: 11, opens: "2027-04-12T19:00:00-07:00", status: "auto" },
    { chapter: 12, opens: "2027-04-19T19:00:00-07:00", status: "auto" },
    { chapter: 13, opens: "2027-04-26T19:00:00-07:00", status: "auto" },
    { chapter: 14, opens: "2027-05-03T19:00:00-07:00", status: "auto" },
    { chapter: 15, opens: "2027-05-10T19:00:00-07:00", status: "auto" }
  ]
};

/* ---- nothing below needs editing ---- */
(function () {
  "use strict";
  var S = window.JD_COURSE_SCHEDULE;
  var GROUPS = {"1":["pathshala","practice"],"2":["chapter2","planetExample","chapter2exam"],"3":["chapter3","chapter3exam"],"4":["chapter4","istakala","localSunrise"],"5":["chapter5","padaPractice","dashaBalance"],"6":["chapter6","antardasha","tribhagi","yogini"],"7":["chapter7"],"8":["chapter8"],"9":["chapter9"],"10":["chapter10"],"11":["chapter11"],"12":["chapter12"],"13":["chapter13"],"14":["chapter14"],"15":["chapter15"]};
  var NE = (document.documentElement.lang || "ne").slice(0, 2) !== "en";
  var params = new URLSearchParams(location.search);
  try {
    if (params.get("preview") === "all") localStorage.setItem("jd-schedule-preview", "1");
    if (params.get("preview") === "off") localStorage.removeItem("jd-schedule-preview");
  } catch (e) {}
  var preview = false;
  try { preview = localStorage.getItem("jd-schedule-preview") === "1"; } catch (e) {}

  function isOpen(entry, now) {
    if (entry.status === "open") return true;
    if (entry.status === "closed") return false;
    return now >= new Date(entry.opens).getTime();
  }
  function byChapter(n) { return S.chapters.filter(function (c) { return c.chapter === n; })[0]; }
  var now = Date.now();
  window.jdChapterOpen = function (n) { var c = byChapter(n); return preview || !c || isOpen(c, Date.now()); };

  var DEV = "०१२३४५६७८९";
  function dev(s) { return NE ? String(s).replace(/[0-9]/g, function (d) { return DEV[+d]; }) : String(s); }
  function parts(date, tz) {
    var p = {};
    new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit", hourCycle: "h23", weekday: "short" })
      .formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
    return p;
  }
  var NE_MONTHS = ["जनवरी","फेब्रुअरी","मार्च","अप्रिल","मे","जुन","जुलाई","अगस्ट","सेप्टेम्बर","अक्टोबर","नोभेम्बर","डिसेम्बर"];
  var EN_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var NE_DAYS = { Sun: "आइतबार", Mon: "सोमबार", Tue: "मङ्गलबार", Wed: "बुधबार", Thu: "बिहीबार", Fri: "शुक्रबार", Sat: "शनिबार" };
  var EN_DAYS = { Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday" };
  function when(date, tz, withTime) {
    var p = parts(date, tz), h = +p.hour, m = p.minute, mon = +p.month - 1;
    if (NE) {
      var part = h < 4 ? "राति" : h < 12 ? "बिहान" : h < 16 ? "दिउँसो" : h < 20 ? "साँझ" : "राति";
      var h12 = h % 12 || 12;
      return NE_DAYS[p.weekday] + ", " + dev(+p.day) + " " + NE_MONTHS[mon] + " " + dev(p.year) + (withTime ? ", " + part + " " + dev(h12 + ":" + m) + " बजे" : "");
    }
    var ap = h < 12 ? "a.m." : "p.m.";
    return EN_DAYS[p.weekday] + ", " + EN_MONTHS[mon] + " " + (+p.day) + ", " + p.year + (withTime ? ", " + ((h % 12) || 12) + ":" + m + " " + ap : "");
  }
  function shortDate(date) {
    var p = parts(date, "America/Vancouver"), mon = +p.month - 1;
    return NE ? dev(+p.day) + " " + NE_MONTHS[mon] : EN_MONTHS[mon].slice(0, 3) + " " + (+p.day);
  }
  function title(n) {
    var card = document.querySelector('.chapter-card[data-chapter="' + n + '"] h3');
    return card ? card.textContent.trim() : "";
  }
  function num(n) { return dev(String(n).padStart(2, "0")); }
  function opensText(entry) {
    var d = new Date(entry.opens);
    if (entry.status === "closed") return NE ? "यो अध्याय खुल्ने मिति पछि घोषणा गरिनेछ।" : "The opening date for this chapter will be announced.";
    return NE
      ? "यो अध्याय " + when(d, "America/Vancouver", true) + " (भ्याङ्कुभर समय) मा खुल्छ। नेपालमा: " + when(d, "Asia/Kathmandu", true) + "।"
      : "This chapter opens on " + when(d, "America/Vancouver", true) + " Vancouver time (" + when(d, "Asia/Kathmandu", true) + " in Nepal).";
  }
  function lockedCard(entry, big) {
    var box = document.createElement("div");
    box.className = "sched-locked-card" + (big ? " is-focus" : "");
    box.id = "sched-chapter-" + entry.chapter;
    var eb = document.createElement("p"); eb.className = "eyebrow";
    eb.textContent = (NE ? "अध्याय " : "Chapter ") + num(entry.chapter) + (NE ? " · छिट्टै खुल्छ" : " · Opening soon");
    var h = document.createElement(big ? "h1" : "h3"); h.textContent = title(entry.chapter);
    var p = document.createElement("p"); p.textContent = opensText(entry);
    var a = document.createElement("a"); a.href = "index.html#weeklySchedule"; a.textContent = NE ? "साप्ताहिक तालिका हेर्नुहोस्" : "See the weekly schedule";
    box.append(eb, h, p, a);
    return box;
  }

  function apply() {
    if (preview) {
      var tag = document.createElement("p"); tag.className = "sched-preview-tag";
      tag.textContent = NE ? "पूर्वावलोकन: सबै अध्याय देखिँदै छन् (?preview=off ले बन्द गर्छ)" : "Preview: all chapters shown (?preview=off turns this off)";
      document.body.append(tag);
    }
    var focus = Number(params.get("chapter"));
    S.chapters.forEach(function (entry) {
      var open = preview || isOpen(entry, now);
      var card = document.querySelector('.chapter-card[data-chapter="' + entry.chapter + '"]');
      if (card && !open) {
        card.classList.add("is-scheduled");
        var link = card.querySelector(".chapter-link");
        if (link) link.textContent = entry.status === "closed" ? (NE ? "मिति पछि घोषणा हुनेछ" : "Date to be announced") : (NE ? "खुल्ने: " : "Opens ") + shortDate(new Date(entry.opens));
        card.setAttribute("aria-label", title(entry.chapter) + ". " + opensText(entry));
      }
      if (open) return;
      var ids = GROUPS[String(entry.chapter)] || [];
      ids.forEach(function (id) { var s = document.getElementById(id); if (s) s.classList.add("sched-hidden"); });
      var first = document.getElementById(ids[0]);
      if (first && !document.getElementById("sched-chapter-" + entry.chapter)) first.before(lockedCard(entry, focus === entry.chapter));
    });
    // A locked chapter opened directly: show only its notice.
    var fe = byChapter(focus);
    if (fe && !(preview || isOpen(fe, now))) {
      document.body.classList.add("sched-focus-locked");
      var c = document.getElementById("sched-chapter-" + focus);
      if (c) c.classList.add("is-visible");
    }
    renderSchedule();
  }

  function renderSchedule() {
    var dash = document.getElementById("dashboard");
    if (!dash || document.getElementById("weeklySchedule")) return;
    var box = document.createElement("div");
    box.id = "weeklySchedule"; box.className = "sched-panel";
    var h = document.createElement("h3"); h.className = "dashboard-subheading";
    h.textContent = NE ? "साप्ताहिक तालिका" : "Weekly schedule";
    var intro = document.createElement("p"); intro.className = "sched-intro";
    var first = new Date(S.chapters[0].opens);
    intro.textContent = NE
      ? "पाठ्यक्रम " + when(first, "America/Vancouver", false) + " मा सुरु हुन्छ। हरेक सोमबार साँझ ७ बजे (भ्याङ्कुभर समय), अर्थात् नेपालमा मङ्गलबार बिहान ७:४५ बजे, एउटा नयाँ अध्याय खुल्छ।"
      : "The course begins on " + when(first, "America/Vancouver", false) + ". A new chapter opens every Monday at 7 p.m. Vancouver time, which is Tuesday 7:45 a.m. in Nepal.";
    var ol = document.createElement("ol"); ol.className = "sched-list";
    S.chapters.forEach(function (entry) {
      var open = preview || isOpen(entry, now);
      var li = document.createElement("li"); li.className = open ? "is-open" : "is-waiting";
      var n = document.createElement("span"); n.className = "sched-n"; n.textContent = num(entry.chapter);
      var t = document.createElement(open ? "a" : "span"); t.className = "sched-t"; t.textContent = title(entry.chapter);
      if (open) t.href = "index.html?chapter=" + entry.chapter;
      var d = document.createElement("span"); d.className = "sched-d";
      d.textContent = entry.status === "closed" ? (NE ? "मिति पछि" : "Date to come") : when(new Date(entry.opens), "America/Vancouver", false);
      var st = document.createElement("span"); st.className = "sched-s";
      st.textContent = open ? (NE ? "खुला" : "Open") : (NE ? "खुल्न बाँकी" : "Not yet open");
      li.append(n, t, d, st); ol.append(li);
    });
    box.append(h, intro, ol);
    var anchor = dash.querySelector(".dashboard-subheading") || dash.firstElementChild;
    if (anchor) anchor.before(box); else dash.append(box);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply); else apply();
})();
