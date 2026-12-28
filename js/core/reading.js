// Study guide: maps the FAA source tags on every question and lesson ("PHAK Ch 7", "AFH 9", "AIM 4-3-6", "14 CFR 91.205",
// "C172S POH Sec 5") to a readable chapter title and an official FAA / eCFR link. Nothing here touches progress (ppg.v1).
import { STAGES, MODULES } from "../../data/course.js?v=ca0d48736e";
import { LESSONS, QUESTIONS, TOPICS, lessonItems, secKey } from "../../data/catalog.js?v=ca0d48736e";
import { FIGS, figLink } from "../../data/figures.js?v=ca0d48736e";
import { LESSON_INFO, SOURCES } from "../../data/references.js?v=ca0d48736e";
import { blindList } from "./progress.js?v=ca0d48736e";
import { get } from "./srs.js?v=ca0d48736e";

const FAA = "https://www.faa.gov";
const PHAK_T = ["", "Introduction to Flying", "Aeronautical Decision-Making", "Aircraft Construction", "Principles of Flight", "Aerodynamics of Flight", "Flight Controls", "Aircraft Systems", "Flight Instruments", "Flight Manuals and Other Documents", "Weight and Balance", "Aircraft Performance", "Weather Theory", "Aviation Weather Services", "Airport Operations", "Airspace", "Navigation", "Aeromedical Factors"];
const PHAK_S = ["", "chapter-1-introduction-flying", "chapter-2-aeronautical-decision-making", "chapter-3-aircraft-construction", "chapter-4-principles-flight", "chapter-5-aerodynamics-flight", "chapter-6-flight-controls", "chapter-7-aircraft-systems", "chapter-8-flight-instruments", "chapter-9-flight-manuals-and-other-documents", "chapter-10-weight-and-balance", "chapter-11-aircraft-performance", "chapter-12-weather-theory", "chapter-13-aviation-weather-services", "chapter-14-airport-operations", "chapter-15-airspace", "chapter-16-navigation", "chapter-17-aeromedical-factors"];
const AFH_T = ["", "Introduction to Flight Training", "Ground Operations", "Basic Flight Maneuvers", "Energy Management: Mastering Altitude and Airspeed Control", "Maintaining Aircraft Control: Upset Prevention and Recovery Training", "Takeoffs and Departure Climbs", "Ground Reference Maneuvers", "Airport Traffic Patterns", "Approaches and Landings", "Performance Maneuvers", "Night Operations", "Transition to Complex Airplanes", "Transition to Multiengine Airplanes", "Transition to Tailwheel Airplanes", "Transition to Turbopropeller-Powered Airplanes", "Transition to Jet-Powered Airplanes", "Transition to Light Sport Airplanes (LSA)", "Emergency Procedures"];
const AIM_T = ["", "Air Navigation", "Aeronautical Lighting and Other Airport Visual Aids", "Airspace", "Air Traffic Control", "Air Traffic Procedures", "Emergency Procedures", "Safety of Flight", "Medical Facts for Pilots"];
const POH_T = { 1: "General", 2: "Limitations", 3: "Emergency Procedures", 4: "Normal Procedures", 5: "Performance", 6: "Weight and Balance", 7: "Systems Description", 8: "Handling and Service", 9: "Supplements" };
export const BOOKS = { PHAK: "Pilot's Handbook of Aeronautical Knowledge", AFH: "Airplane Flying Handbook", AWH: "Aviation Weather Handbook", AIM: "Aeronautical Information Manual", CFR: "Code of Federal Regulations", IFH:"Instrument Flying Handbook", RMH:"Risk Management Handbook", FAA:"FAA guides and circulars", ACS: "Private Pilot ACS", POH: "Your airplane's POH", Health: "Health and first aid", Weather: "Weather services and research", NASA: "NASA aeronautics and safety reports", Garmin: "Garmin flight deck guides" };
const ORDER = ["PHAK", "AFH", "IFH", "AWH", "RMH", "AIM", "CFR","FAA", "ACS", "POH", "Health", "Weather", "NASA", "Garmin"];
const afhUrl = (n) => `${FAA}/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/${String(n + 1).padStart(2, "0")}_afh_ch${n}.pdf`;

const references = [
  [/FAA Introduction to TCAS II/i, "tcas-intro", "FAA TCAS II", "Selective interrogation and Mode S", "documentLibrary/media/Advisory_Circular/TCAS%20II%20V7.1%20Intro%20booklet.pdf#page=17"],
  [/FAA ADS-B FAQ/i, "adsb-faq", "FAA ADS-B", "Aircraft addresses and flight identification", "air_traffic/technology/equipadsb/resources/faq"],
  [/FAA ADS-B installation/i, "adsb-install", "FAA ADS-B", "Choosing ADS-B equipment", "air_traffic/technology/equipadsb/installation"],
  [/AC 120-71B\b/i, "checklist-restart", "AC 120-71B §5.2.3", "Recovering after a checklist interruption", "documentLibrary/media/Advisory_Circular/AC_120-71B.pdf#page=20"],
  [/AC 120-80B\b/i, "cabin-fire", "AC 120-80B §12", "Handheld fire extinguishers", "documentLibrary/media/Advisory_Circular/AC_120-80B_Ed_Upd_%283-19-25%29.pdf#page=10"],
  [/FAA CAMI desert survival/i, "cami-desert", "FAA CAMI", "Basic Survival Skills for Aviation · Desert survival", "pilots/training/airman_education/media/CAMISurvivalManual.pdf#page=38"],
  [/FAA surviving the season/i, "season", "FAA", "Surviving the Season", "blog/clearedfortakeoff/surviving-season"],
  [/\bAC 150\/5220-16E\b/i, "awos-types", "AC 150/5220-16E", "AWOS sensor types", "documentLibrary/media/Advisory_Circular/AC_150_5220-16E.pdf#page=8"],
  [/\bMOSAIC\b/, "mosaic", "MOSAIC", "Sport pilot privileges and light-sport certification", "aircraft/MOSAIC"],
  [/\bAC 91-78A\b/i, "ac9178a", "AC 91-78A", "Use of electronic flight bags", "documentLibrary/media/Advisory_Circular/AC_91-78A.pdf"],
  [/\bAC 91-92\b/i, "ac9192", "AC 91-92", "Pilot’s Guide to a Preflight Briefing", "1036892"],
  [/FAA Altitude-Induced Decompression Sickness/i, "cami-dcs", "FAA CAMI", "Altitude-induced decompression sickness", "pilots/safety/pilotsafetybrochures/Altitude-Induced_Decompression_Sickness.pdf"],
  [/FAA Carbon Monoxide Safety/i, "cami-co", "FAA CAMI", "Carbon monoxide in the cockpit", "pilots/safety/pilotsafetybrochures/CarbonMonoxide.pdf"],
  [/Best Glide Speed and Distance/i, "glide", "FAA", "Best glide speed and distance", "sites/faa.gov/files/2022-01/Best%20Glide%20Speed%20and%20Distance.pdf"],
  [/\bAC 90-48E\b/i, "ac9048e", "AC 90-48E", "Pilots’ role in collision avoidance", "1041368"],
  [/\bFAA Order 8080\.6H\b/i, "test-aids", "FAA Order 8080.6H", "Airman knowledge test materials and calculators", "documentLibrary/media/Order/FAA_Order_8080.6H.pdf#page=17"],
  [/\bFAA Order 1320\.46D\b/i, "acsys", "FAA Order 1320.46D", "Advisory circular numbering", "documentlibrary/media/order/faa_order_1320.46d.pdf#page=10"],
  [/\bAC 61-65\b/i, "ac6165", "AC 61-65", "Current pilot and instructor certification circular", "regulations_policies/advisory_circulars/index.cfm/go/document.current/documentNumber/61-65"],
  [/\bAC 61-142\b/i, "ac61142", "AC 61-142", "Sharing aircraft operating expenses", "documentLibrary/media/Advisory_Circular/AC_61-142.pdf"],
  [/\bAC 61-91(?:K)?\b/i, "ac6191", "AC 61-91", "WINGS pilot proficiency program", "regulations_policies/advisory_circulars/index.cfm/go/document.current/documentNumber/61-91"],
  [/\bAC 61-98(?:E)?\b/i, "ac6198", "AC 61-98", "Currency and flight reviews", "regulations_policies/advisory_circulars/index.cfm/go/document.current/documentNumber/61-98"],
  [/Mangiamele/i, "mangiamele", "FAA interpretation", "Mangiamele · Business expense reimbursement", "media/14631"],
  [/\bAC 20-105C\b/i, "ac20105", "AC 20-105C", "Preventing fuel mix-ups", "documentLibrary/media/Advisory_Circular/AC_20-105C_Ed_Upd_%287-2-24%29.pdf#page=4"],
  [/\bAC 91-67A\b/i, "ac9167", "AC 91-67A", "Minimum equipment requirements under Part 91", "documentLibrary/media/Advisory_Circular/AC_91-67A.pdf"],
  [/\bAC 150\/5345-27F\b/i, "wind-cone", "AC 150/5345-27F", "Wind cone specifications", "documentLibrary/media/Advisory_Circular/150-5345-27F-Wind-Cone.pdf#page=9"],
  [/\bAC 150\/5340-30J\b/i, "papi-aim", "AC 150/5340-30J", "Aiming angles for two-light and four-light PAPIs", "documentLibrary/media/Advisory_Circular/150-5340-30j.pdf#page=108"],
  [/FAA Order 7930\.2U/i, "notam-order", "FAA Order 7930.2U", "Notice to Airmen", "air_traffic/publications/atpubs/notam_html/index.html"],
  [/FAA Managing Distractions/i, "distractions", "Managing Distractions", "Aviate, navigate, communicate", "sites/faa.gov/files/2022-01/Managing%20Distractions.pdf#page=2"],
  [/FAA Safety Briefing Jul\/Aug 2013/i, "brief1307", "FAA Safety Briefing", "Passenger briefing and traffic calls", "sites/faa.gov/files/2022-01/JulAug2013.pdf#page=18"],
  [/FAA Safety Briefing Mar\/Apr 2024/i, "brief2403", "FAA Safety Briefing", "True and magnetic wind directions", "sites/faa.gov/files/Safety_Briefing_MarApr2024.pdf#page=24"],
  [/FAA Guide for Aviation Medical Examiners · Do Not Issue/i, "ame-dni", "FAA medications", "AME guide · Do Not Issue medications", "ame_guide/media/DNI_DNF_tables.pdf#page=2"],
  [/FAA AME Guide/i, "ame", "FAA medications", "FAA guidance for pilots · Over-the-counter medications", "pilots/medical_certification/media/OTCMedicationsforPilots.pdf#page=3"],
  [/FAA OTC Medications Reference Guide/i, "otc-pilots", "FAA OTC guide", "Over-the-counter medicines and pilot waiting times", "pilots/medical_certification/media/OTCMedicationsforPilots.pdf#page=2"],
  [/FAA CAMI cold survival/i, "cami-cold", "FAA CAMI", "Basic Survival Skills for Aviation · Coldland survival", "pilots/training/airman_education/media/CAMISurvivalManual.pdf#page=50"],
  [/FAA CAMI, Introduction/i, "cami-phys", "FAA CAMI", "Introduction to Aviation Physiology", "sites/faa.gov/files/2022-11/Intro_Aviation_Physiology.pdf"],
  [/^FAA Runway Safety$/i, "runways", "Runway safety", "Avoiding runway incursions", "airports/runway_safety"],
  [/\bCharting Notice EVCG 15-02\b/i, "wac15", "FAA 15-02", "World Aeronautical Chart discontinuation", "air_traffic/flight_info/aeronav/safety_alerts/media/ChartingNotice_EVCG_15-02.pdf"],
  [/\b(?:Chart User|Charting Notice(?! EVCG 15-02)|Chart Guide)/i, "charts", "Chart guide", "Aeronautical Chart Users’ Guide", "air_traffic/flight_info/aeronav/Digital_Products/aero_guide/"],
  [/FAA Order 8130\.2M/i, "order8130", "Order 8130.2M", "Airworthiness certificate forms and printing, Appendix A", "documentLibrary/media/Order/Order_8130.2M.pdf#page=136"],
  [/FAA altitude DCS/i, "altitude-dcs", "Altitude DCS", "FAA guidance on altitude-induced decompression sickness", "pilots/safety/pilotsafetybrochures/Altitude-Induced_Decompression_Sickness.pdf"],
  [/Hot Spots?/i, "hotspots", "Airport hot spots", "Airport diagram hot spots and descriptions", "airports/runway_safety/hotspots"],
  [/Arrival Alert Notices?/i, "arrival-alerts", "Arrival alerts", "Arrival Alert Notices and wrong surface risks", "aan"],
  [/FAA CS 23-09/i, "aan-chart", "Chart Supplement", "Where to find Arrival Alert Notices in a Chart Supplement", "air_traffic/flight_info/aeronav/safety_alerts/media/CS_23-09_CN_New_Arrival_Alert_Notices.pdf"],
  [/\b(?:P\/CG|Pilot\/Controller Glossary)/i, "pcg", "P/CG", "Pilot/Controller Glossary", "air_traffic/publications/atpubs/pcg_html/index.html"],
  [/FAA Seaplane Handbook 2/i, "sea2", "Seaplane 2", "Seaplane components", "sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/seaplane_handbook/faa-h-8083-23-2.pdf#page=5"],
  [/FAA NOTAM program/i, "notam", "NOTAMs", "Flight notices and restrictions", "pilots/safety/notams_tfr"],
  [/Flight Service|JO 7210\.887/i, "fss", "Flight Service", "Briefings and flight information", "about/office_org/headquarters_offices/ato/service_units/systemops/fs"],
  [/FAA CAMI .*Basic Survival Training/i, "cami", "FAA CAMI", "Survival training", "pilots/training/airman_education/survival_training"],
  [/\bAC 90-66C\b/i, "ac9066", "AC 90-66C", "Non-Towered Airport Flight Operations", "1041885"],
  [/\bAC 00-46F\b/i, "ac0046", "AC 00-46F", "Aviation Safety Reporting Program", "1039459"],
  [/\bAC 91-74B\b/i, "ac9174", "AC 91-74B", "Pilot Guide to Flight in Icing Conditions", "1028388"],
  [/\bAC 61-107B\b/i, "ac61107", "AC 61-107B", "High altitude operations", "1020859"],
  [/\bAC 60-22\b/i, "ac6022", "AC 60-22", "Aeronautical Decision Making", "regulations_policies/advisory_circulars/index.cfm/go/document.current/documentnumber/60-22"],
  [/150\/5340-1M\b/i, "markings", "AC 150/5340-1M", "Airport markings", "airports/resources/advisory_circulars/index.cfm/go/document.current/documentNumber/150_5340-1"],
  [/150\/5340-18H\b/i, "signs", "AC 150/5340-18H", "Airport sign systems", "documentLibrary/media/Advisory_Circular/AC-150-5340-18H-Airport-Signs.pdf"]
];
const ifhTitles = ["","The National Airspace System","The Air Traffic Control System","Human Factors","Aerodynamic Factors",
  "Flight Instruments","Attitude Instrument Flying","Basic Instrument Maneuvers","Helicopter Attitude Instrument Flying",
  "Navigation Systems","IFR Flight","Emergency Operations"];
const ifhURL = FAA+"/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-15B.pdf";
const weatherURL = FAA+"/regulationspolicies/handbooksmanuals/aviation/faa-h-8083-28b-aviation-weather-handbook";
const riskURL = FAA+"/regulationspolicies/handbooksmanuals/risk-management-handbook-faa-h-8083-2a";
// Physical page numbers from the chapter openings in editions 15B and 28B.
// Check these when changing editions. A browser without PDF anchors still
// receives the entire document and the visible chapter number.
const ifhStart = [0,20,52,68,78,96,134,162,224,244,292,326];
const weatherStart = [0,16,18,24,61,67,80,87,95,110,116,134,145,154,165,171,190,207,221,233,243,251,256,278,285,343,368,402,470];
const weatherTitles = ["","Introduction","Aviation Weather Service Program","Overview of Aviation Weather Information",
  "The Earth’s Atmosphere","Heat and Temperature","Water Vapor","Earth-Atmosphere Heat Imbalances",
  "Atmospheric Pressure and Altimetry","Global Circulations and Jet Streams","Wind","Air Masses, Fronts, and the Wave Cyclone Model",
  "Vertical Motion and Clouds","Atmospheric Stability","Precipitation","Weather Radar","Mountain Weather","Tropical Weather",
  "Weather and Obstructions to Visibility","Turbulence","Icing","Arctic Weather","Thunderstorms","Space Weather",
  "Observations","Analysis","Advisories","Forecasts","Aviation Weather Tools"];
const weatherPDF = FAA+"/sites/faa.gov/files/FAA-H-8083-28B.pdf";
const ecfr = "https://www.ecfr.gov/current/title-";

// A question may cite more than one work. Repeated references to the same
// chapter in a single source line count once towards recommended reading.
export function parseSrc(str) {
  const out = new Map();
  const add = (id,book,ord,chapter,title,url,secs) => out.set(id,{id,book,ord,chapter,title,url,secs});
  // A stand-alone aviation regulation tag can begin with §§. Leave
  // numbered sections within the POH, advisory circulars and orders alone.
  const s = String(str || "").trim()
    .replace(/(^|[·;]\s*)(?=(?:61|91)\.|Part (?:43|68|141)\b)/gi,(_,prefix)=>prefix+"14 CFR ")
    .replace(/(^|[·;]\s*)§{1,2}\s*(?=(?:1|61|91)\.)/g,(_,prefix)=>prefix+"14 CFR ")
    .replace(/Aviation Weather Handbook/gi,"AWH").replace(/Risk Management Handbook/gi,"RMH").replace(/Instrument Flying Handbook/gi,"IFH")
    .replace(/\b(PHAK|IFH|AWH|AFH|RMH)\s*\(FAA-H-[^)]+\)/gi,"$1")
    .replace(/\b172S(?:IM(?:AUS)?|PH(?:AUS|BUS))(?:-\d\d)?\b/g,"POH")
    .replace(/FAA-H-8083-15B\b/gi,"IFH").replace(/FAA-H-8083-28B\b/gi,"AWH")
    // A chapter list can end with a bare appendix. Keep it with the book
    // immediately preceding those numbers, even on a mixed reading list.
    .replace(/\b(AWH|PHAK)\s+((?:Ch(?:apter)?s?\.?\s*)?\d+(?:\.\d+)*(?:\s*,\s*\d+(?:\.\d+)*)*)\s*[,·;]\s*App(?:endix)?\.?\s+([A-C])\b/gi,"$1 $2 · $1 Appendix $3");
  const nums = t => (t.match(/\d+/g) || []).map(Number);
  for (const m of s.matchAll(/\b(PHAK|AFH|AWH|IFH|RMH)\s*(?:(?:ch(?:apter)?s?\.?|Fig\.?)\s*)?(\d+(?:\.\d+)*(?:\s*(?:,|&|and|–)\s*\d+(?:\.\d+)*)*)/gi)) {
    const book = m[1].toUpperCase();
    // AWH 15.2.8, 24.6 links to chapters 15 and 24, not 2, 8 and 6.
    for (const n of nums(m[2].replace(/(?:\.\d+)+/g,""))) {
      const titles = {PHAK:PHAK_T,AFH:AFH_T,IFH:ifhTitles,AWH:weatherTitles}[book];
      if (!n || (Array.isArray(titles) && !titles[n])) continue;
      const url = book==="PHAK" ? `${FAA}/regulationspolicies/handbooksmanuals/aviation/phak/${PHAK_S[n]}` :
        book==="AFH" ? afhUrl(n) : book==="IFH" ? ifhURL+(ifhStart[n] ? "#page="+ifhStart[n] : "") :
        book==="RMH" ? riskURL : weatherStart[n] ? weatherPDF+"#page="+weatherStart[n] : weatherURL;
      add(book.toLowerCase()+n,book,n,book+" Ch "+n,titles?.[n] || BOOKS[book],url);
    }
  }
  if (/\bPHAK\b/i.test(s)) {
    const appendix = s.match(/\bPHAK\s+App(?:endix)?\.?\s+([ABC])\b/i)?.[1]?.toUpperCase();
    if (appendix) {
      const [page,title] = {A:[1,"Sample aircraft performance data"], B:[9,"Aviation abbreviations"], C:[21,"Airport signs and markings"]}[appendix];
      add("phak-app-"+appendix,"PHAK",17+page,"PHAK Appendix "+appendix,title,FAA+"/sites/faa.gov/files/20_phak_appendices.pdf#page="+page);
    }
    if (/\bGlossary\b/i.test(s) && !/Controller Glossary/i.test(s)) add("phak-glossary","PHAK",40,"PHAK","Handbook glossary",FAA+"/regulationspolicies/handbooksmanuals/aviation/phak/glossary");
  }
  if (/\bIFH\b.*\berrata\b/i.test(s))
    add("ifh-errata","IFH",9.1,"IFH errata","VOR full-scale correction",FAA+"/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/ifh_errata.pdf#page=1");
  if (/\bAWH\s+App(?:endix)?\.?\s+A\b/i.test(s))
    add("awha","AWH",29,"AWH App A","Cloud types",weatherPDF+"#page=473");
  for (const m of s.matchAll(/\bFAA(?:-CT-8080-2H)?[ ,]+Fig(?:ure)?s?\.?\s*(\d+(?:\s*(?:,|&|and)\s*\d+)*)/gi)) {
    for (const n of nums(m[1])) {
      const fig=FIGS[n];
      if(fig)add("supplement-"+n,"FAA",100+n,"FAA Figure "+n,fig.t,figLink(n));
    }
  }
  if (/\bNWSI 10-811\b/.test(s))add("nws-enroute","Weather",3,"NWSI 10-811","Convective SIGMET criteria","https://www.weather.gov/media/directives/010_pdfs/pd01008011curr.pdf#page=9");
  if (/\bNWSI 10-813\b/.test(s)){
    const page=/\bB?2\.9\.4\b/.test(s)?26:/\bB?2\.9\.3\b/.test(s)?25:0;
    add("nws-taf","Weather",3,"NWSI 10-813","Terminal aerodrome forecasts","https://www.weather.gov/media/directives/010_pdfs/pd01008013curr.pdf"+(page?"#page="+page:""));
  }
  for (const [book,url] of [["IFH",ifhURL],["RMH",riskURL],["AWH",weatherURL],["AFH",FAA+"/regulations_policies/handbooks_manuals/aviation/airplane_handbook"]]) {
    if (new RegExp("\\b"+book+"\\b","i").test(s) && ![...out.values()].some(r=>r.book===book)) add(book.toLowerCase(),book,0,book,BOOKS[book],url);
  }
  // Each group can include several sections or paragraphs with a single
  // book name. Stop at a new source, even if its number also has hyphens.
  if (/\bAIM\s+App(?:endix)?\.?\s+4\b/i.test(s)) {
    add("aim-app4","AIM",904,"AIM Appendix 4","FAA Form 7233-4 · International flight plan",FAA+"/air_traffic/publications/atpubs/aim_html/appendix_4.html");
  }
  const aimReferences = /\bAIM\s*\d-\d+(?:-\d+)?(?:\s*(?:[·;,](?:\s*and)?|\band)\s*\d-\d+(?:-\d+)?\b)*/gi;
  for (const [group] of s.matchAll(aimReferences)) for (const m of group.slice(3).matchAll(/\b(\d)-(\d+)(?:-\d+)?/g)) {
    const c = +m[1], sc = +m[2];
    if (c<1 || c>8) continue;
    add(`aim${c}-${sc}`,"AIM",c*100+sc,`AIM ${c}-${sc}`,`Chapter ${c}, ${AIM_T[c]} · Section ${sc}`,`${FAA}/air_traffic/publications/atpubs/aim_html/chap${c}_section_${sc}.html`);
  }
  if (/\bAIM\b/.test(s) && !/P\/CG|Pilot\/Controller Glossary/i.test(s) && ![...out.values()].some(r=>r.book==="AIM")) {
    const n = s.match(/AIM Ch\s*(\d+)/i)?.[1];
    add("aim"+(n || ""),"AIM",n ? +n*100 : 0,n ? "AIM Ch "+n : "AIM",AIM_T[n] || BOOKS.AIM,n ? FAA+"/air_traffic/publications/atpubs/aim_html/chap"+n+"_section_1.html" : FAA+"/air_traffic/publications/atpubs/aim_html/");
  }
  // A second paragraph may share a section number, as in
  // §91.213(d)(3), (4), 91.405(c). Keep scanning for the next full section.
  // A range like (b)–(c) belongs to a single section. A new title
  // starts a new list, even in "14 CFR 91.3, 49 CFR 830.5".
  const regulations = s.replace(/\)\s*(?:[-–—]|through|to)\s*\(/gi,")(")
    .replace(/\b(14|47|49)\s+CFR\b/gi,"· $1 CFR");
  for (const m of regulations.matchAll(/\b(14|47|49) CFR\s*(?:Parts?\s*)?[§\s]*(\d{1,3}(?:\.\d+)?(?:\([a-z0-9]+\))*(?:\s*(?:,|&|and)\s*§?\s*(?:\d{1,3}(?:\.\d+)?(?:\([a-z0-9]+\))*|(?:\([a-z0-9]+\))+))*)/gi)) {
    const title = m[1];
    for (const section of m[2].replace(/\([^)]*\)/g,"").match(/\d+(?:\.\d+)?/g)) {
      const [part,num] = section.split(".");
      const region = num ? "section-" : "part-";
      const chapter = title+" CFR "+(num ? "" : "Part ")+section;
      const subtitle = title==="49" ? "NTSB reporting and notification" : title==="47" ? "FCC aviation services" : "Federal Aviation Regulations";
      add("cfr"+(title==="14" ? "" : title+"-")+section,"CFR",+part*10000+Number(num || 0),chapter,subtitle,ecfr+title+"/"+region+section);
    }
  }
  if (/WPC Unified Surface Analysis/i.test(s)) add("wpc-sfc","Weather",3,"WPC","Unified Surface Analysis Manual","https://www.wpc.ncep.noaa.gov/sfc/UASfcManual.pdf#page=4");
  if (/AWC GFA Help/i.test(s)) add("gfa","Weather",1,"GFA","Graphic Forecasts for Aviation layers and height references","https://aviationweather.gov/gfa/help/");
  if (/Aviation Weather Center|AWC Product Info/i.test(s)) add("awc-info","Weather",5,"AWC","Aviation Weather Center product guide","https://aviationweather.gov/help/data/");
  for (const [num,title,file] of [
    ["24-92","Retirement of the text AIRMET in the contiguous U.S.","2023_24/scn24-92tac_airmet_retirement.pdf"],
    ["26-17","Mountain waves on turbulence G-AIRMETs","2026/scn26-17_Updated_Mountain_Wave_Turbulence_aaa.pdf"],
    ["26-85","New Convective SIGMET validity period","2026/scn26-85_Convective_SIGMET_Changes.pdf"],
    ["26-103","Retirement of the low-level SIGWX forecast","2026/scn26-103_Termination_of_SIGWX_LLFP.pdf"]
  ]) if(s.includes("SCN "+num)) add("scn"+num,"Weather",6+Number(num.split("-")[1]),"NWS SCN "+num,title,"https://www.weather.gov/media/notification/pdf_"+file);
  if (/NTSB SA-017/i.test(s)) add("sa017","Weather",4,"NTSB SA-017","In-cockpit NEXRAD mosaic imagery","https://www.ntsb.gov/Advocacy/safety-alerts/Documents/SA-017.pdf");
  if (/\bNWSI 10-512\b/.test(s)) add("nws-spc","Weather",2,"NWSI 10-512","Severe thunderstorm forecast products","https://www.weather.gov/media/directives/010_pdfs/pd01005012curr.pdf"+(/10-512 §3/.test(s)?"#page=12":"#page=9"));
  if (/NWS SPC Convective Outlook/i.test(s)) add("spc","Weather",2,"SPC","Convective outlook categories","https://www.weather.gov/media/cae/SPCProductReferenceSheet.pdf");
  if (/FAA risk management\b/i.test(s) && !out.has("rmh")) add("rmh","RMH",0,"RMH",BOOKS.RMH,riskURL);
  if (/NOAA JetStream/i.test(s)) add("hail","Weather",8,"NOAA JetStream","Hail formation and growth","https://www.noaa.gov/jetstream/hail");
  if (/FAA SAIB CE-11-17/i.test(s)) add("saib-1117","FAA",70,"SAIB CE-11-17","Maneuvering speed and flight control inputs","https://drs.faa.gov/browse/excelExternalWindow/3C00E5AA64A2827E8625781C00744393.0001%3FmodalOpened%3Dtrue");
  for (const [title,slug] of [["Dynamic Pressure","dynamic-pressure"],["Wing Geometry","wing-geometry"],["Bernoulli and Newton","bernoulli-and-newton"]]) {
    if (s.includes("NASA Glenn, "+title)) add("glenn-"+slug,"NASA",2,"NASA Glenn",title,"https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/"+slug+"/");
  }
  if (/NASA ASRS/i.test(s)) add("asrs","NASA",1,"ASRS","Reporting protections and waiver policy","https://asrs.arc.nasa.gov/overview/immunity.html");
  if (/CDC diving/i.test(s)) add("diving","Health",4,"CDC diving","Flying after scuba diving","https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/scuba-diving-decompression-illness-and-other-dive-related-injuries.html");
  if (/CDC hypothermia/i.test(s)) add("cold","Health",5,"CDC","Recognizing and responding to hypothermia","https://www.cdc.gov/winter-weather/prevention/");
  if (/CDC heat stroke/i.test(s)) add("heat","Health",3,"CDC","Heat-related illnesses and first aid","https://www.cdc.gov/niosh/heat-stress/about/illnesses.html");
  if (/FAA Fatigue in Aviation/i.test(s)) add("tired","Health",4,"FAA","Fatigue in Aviation","https://www.faa.gov/pilots/safety/pilotsafetybrochures/media/fatigue_aviation.pdf");
  if (/Garmin (?:G1000 )?(?:Cessna )?Nav III (?:CRG|Cockpit Reference Guide)/i.test(s)) {
    const page=s.includes("p. 6-19")?81:68;
    add("garmin-nav-iii","Garmin",6,"Cessna Nav III §6","Automatic flight control system","https://static.garmincdn.com/pumac/G1000%3ACessnaNavIII_CockpitReferenceGuide_SystemSoftwareVersion0563.11orlater_.pdf#page="+page);
  }
  if (/FDA pulse oximeters/i.test(s)) add("pulse","Health",1,"FDA","Pulse Oximeter Basics","https://www.fda.gov/consumers/consumer-updates/pulse-oximeter-basics");
  if (/ANZCOR 9\.2\.8/i.test(s)) add("breathing","Health",2,"First aid","Rapid breathing and rebreathing risk","https://www.anzcor.org/home/first-aid/guideline-9-2-8-first-aid-management-of-rapid-breathing-including-panic-attack");
  if (/^eCFR$/i.test(s)) add("ecfr","CFR",0,"eCFR","Electronic Code of Federal Regulations",ecfr+"14");
  for (const [match,id,chapter,title,dest] of references) {
    if (!match.test(s)) continue;
    const url = /^\d+$/.test(dest) ? FAA+"/regulations_policies/advisory_circulars/index.cfm/go/document.information/documentID/"+dest : FAA+"/"+dest;
    add(id,"FAA",references.findIndex(row=>row[1]===id),chapter,title,url);
  }
  if (/\bACS\b|FAA-S-ACS/.test(s)) add("acs","ACS",0,"Private Pilot ACS","Airman Certification Standards (FAA-S-ACS-6C)",FAA+"/training_testing/testing/acs/private_airplane_acs_6.pdf");
  if (/\bPOH\b/i.test(s)) {
    // A second section can be in a separate POH citation. Limit short
    // forms to their own source so an adjacent PHAK figure stays separate.
    const secs = new Set();
    let manual = false;
    for (const part of s.split(/\s*[;·]\s*/)) {
      if (/\bPOH\b/i.test(part)) manual = true;
      else if (!/^(?:Fig(?:ure)?\.?|Sec(?:tion)?s?\.?|pp?\.|§+|Performance specifications|Supplement\b)/i.test(part)) manual = false;
      if (!manual) continue;
      for (const m of part.matchAll(/(?:\bPOH\b|\bSec(?:tion)?s?\.?|§+|\bFig(?:ure)?\.?)\s*([1-9](?![\d.])(?:\s*(?:,|&|and)\s*[1-9](?![\d.]))*)/gi)) {
        for (const n of nums(m[1])) secs.add(n);
      }
      // On a Cessna handbook page such as 4-21, the first number is the
      // section. A list can cite a figure in a different section as well.
      for (const [pages] of part.matchAll(/\bpp?\.\s*[1-9]-\d+(?:\s*(?:,|and|&|–)\s*[1-9]-\d+)*/gi)) {
        for (const [,n] of pages.matchAll(/\b([1-9])-\d+/g)) secs.add(Number(n));
      }
      if (/\bsupplements?\b/i.test(part)) secs.add(9);
    }
    add("poh","POH",0,"Your airplane's POH","Check the applicable handbook",null,[...secs].sort((a,b)=>a-b));
  }
  return [...out.values()];
}


// Aircraft manuals depend on model and serial number. Point students to
// the section in their own book, even if the same topic has an FAA link.
export function pohLocator(sections) {
  const ids = [...new Set(sections)].sort((a,b)=>a-b);
  return ids.length ? "Check your POH · "+(ids.length===1?"§ ":"§§ ")+ids.join(", ") : "Check your airplane’s POH";
}

const lessonLabel = (lid) => (LESSONS[lid] && LESSONS[lid].code) || lid;
// Merge entries into a map: id -> { ...entry, weakCount, count, lessons:Set, sampleTopics:Set, secs:Set }
function add(map, e, lid, weak, topic) {
  let r = map.get(e.id); if (!r) { r = { ...e, weakCount: 0, count: 0, lessons: new Set(), sampleTopics: new Set(), secs: new Set() }; map.set(e.id, r); }
  r.count++; if (weak) r.weakCount++; if (lid) r.lessons.add(lessonLabel(lid)); if (topic) r.sampleTopics.add(topic); (e.secs || []).forEach((n) => r.secs.add(n)); }
const fin = (r) => ({ id: r.id, page:r.page, book: r.book, ord: r.ord, chapter: r.chapter, title: r.title, url: r.url, count: r.count, weakCount: r.weakCount, lessons: [...r.lessons], sampleTopics: [...r.sampleTopics].slice(0, 3), secs: [...r.secs].sort((a, b) => a - b) });
const cmp = (a, b) => ORDER.indexOf(a.book) - ORDER.indexOf(b.book) || a.ord - b.ord;
const pohTitle = (r) => (r.secs.length ? "Sections " + r.secs.map((n) => (POH_T[n] ? `${n} (${POH_T[n]})` : n)).join(", ") : "Look up the matching section");

// The student's weak questions (the Blind Spots pool plus answers last given as a guess or "fairly sure"), grouped by the
// FAA chapter that teaches them, most weak questions first.
export function recommendedReading() {
  const map = new Map(); const ids = new Set(blindList());
  for (const id of Object.keys(QUESTIONS)) { if (ids.has(id)) continue; const it = get(id); const l = it && it.h && it.h[it.h.length - 1]; if (l && l.ok && (l.c === "guess" || l.c === "unsure")) ids.add(id); }
  for (const id of ids) { const q = QUESTIONS[id]; if (!q) continue; for (const e of parseSrc(SOURCES[id])) {
    const page = secKey(q);
    add(map, e, page?.split("/")[0] || q.lesson, true, TOPICS[q.t]?.title);
    const r = map.get(e.id);
    if (!r.page && page) r.page = page;
  } }
  return [...map.values()].map((r) => { const o = fin(r); if (o.book === "POH") o.title = pohTitle(r); return o; }).sort((a, b) => b.weakCount - a.weakCount || cmp(a, b));
}
function tally(lids, { weak = false } = {}) { const map = new Map();
  for (const lid of lids) { const L = LESSON_INFO[lid]; if (!L) continue;
    for (const id of lessonItems(lid, { deep: false })) for (const e of parseSrc(SOURCES[id])) add(map, e, lid, false);
    for (const r of L.refs || []) for (const e of parseSrc(r)) add(map, e, lid, false); }
  return map; }
const named = (r) => { const o = fin(r); if (o.book === "POH") o.title = pohTitle(r); return o; };
// The 2-4 main FAA sources behind one lesson (handbook chapters first), plus the POH when it applies.
const LR = {};
export function lessonReading(lid) { if (LR[lid]) return LR[lid];
  const all = [...tally([lid]).values()].map(named); const poh = all.find((r) => r.book === "POH");
  const main = all.filter((r) => r.book !== "ACS" && r.book !== "POH").sort((a, b) => b.count - a.count || cmp(a, b)).slice(0, 4).sort(cmp);
  return (LR[lid] = { main, poh: poh || null });
}
// Reading list for a whole stage: every unit taught in it (including module units), most-used sources first, in book order.
export function stageReading(stage) { const lids = [...stage.ground, ...stage.flight].flatMap((id) => [id, ...((LESSONS[id] && LESSONS[id].includes) || [])]);
  MODULES.forEach((m) => { if (stage.ground.includes(m.partOf)) lids.push(...m.units); });
  const all = [...tally([...new Set(lids)]).values()].map(named);
  return all.filter((r) => r.book !== "ACS" && r.book !== "POH").sort((a, b) => b.count - a.count).slice(0, 12).sort(cmp); }
export { STAGES };
