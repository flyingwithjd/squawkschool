// Resolve the printed citations used in lessons, quizzes and assigned pages.
// No browser state. The standalone instructor demo can compile the same links.
import { phakUrl, afhUrl, aimUrl, regulationUrl, appendixUrl, gumpsRef, studyManualLinks } from "../../data/source-links.js?v=026efb1c50";
import { esc } from "./util.js?v=026efb1c50";
import { FIGS, figLink } from "../../data/figures.js?v=026efb1c50";

const FAA = "https://www.faa.gov";
const PHAK_T = ["", "Introduction to Flying", "Aeronautical Decision-Making", "Aircraft Construction", "Principles of Flight", "Aerodynamics of Flight", "Flight Controls", "Aircraft Systems", "Flight Instruments", "Flight Manuals and Other Documents", "Weight and Balance", "Aircraft Performance", "Weather Theory", "Aviation Weather Services", "Airport Operations", "Airspace", "Navigation", "Aeromedical Factors"];
const AFH_T = ["", "Introduction to Flight Training", "Ground Operations", "Basic Flight Maneuvers", "Energy Management: Mastering Altitude and Airspeed Control", "Maintaining Aircraft Control: Upset Prevention and Recovery Training", "Takeoffs and Departure Climbs", "Ground Reference Maneuvers", "Airport Traffic Patterns", "Approaches and Landings", "Performance Maneuvers", "Night Operations", "Transition to Complex Airplanes", "Transition to Multiengine Airplanes", "Transition to Tailwheel Airplanes", "Transition to Turbopropeller-Powered Airplanes", "Transition to Jet-Powered Airplanes", "Transition to Light Sport Airplanes (LSA)", "Emergency Procedures"];
const AIM_T = ["", "Air Navigation", "Aeronautical Lighting and Other Airport Visual Aids", "Airspace", "Air Traffic Control", "Air Traffic Procedures", "Emergency Procedures", "Safety of Flight", "Medical Facts for Pilots"];
export const BOOKS = { PHAK: "Pilot's Handbook of Aeronautical Knowledge", AFH: "Airplane Flying Handbook", AWH: "Aviation Weather Handbook", AIM: "Aeronautical Information Manual", CFR: "Code of Federal Regulations", IFH:"Instrument Flying Handbook", RMH:"Risk Management Handbook", FAA:"FAA guides and circulars", ACS: "Private Pilot ACS", POH: "Your airplane's POH", Health: "Health and first aid", Weather: "Weather services and research", NASA: "NASA aeronautics and safety reports", Garmin: "Garmin flight deck guides" };

const references = [
  [/FAA Aviation Maintenance Technician Handbook, Powerplant 1/i, "amt-power", "FAA Powerplant Ch 1", "Reciprocating engine cycle and valve overlap", "sites/faa.gov/files/AMT_Powerplant_Handbook_%2832B%29.pdf#page=47"],
  [/FAA Airframe Handbook, Fig\. 2-6/i, "amt-air", "FAA Airframe Ch 2", "Angle of incidence and angle of attack · Figure 2-6 on the next page", "regulations_policies/handbooks_manuals/aviation/FAA-H-8083-31B_Aviation_Maintenance_Technician_Handbook.pdf#page=76"],
  [/FAA Glider Flying Handbook 3/i, "glider-3", "Glider Flying Handbook Ch 3", "Aerodynamics of flight · Figure 3-15", "regulations_policies/handbooks_manuals/aviation/glider_handbook/gfh_chapter_3.pdf#page=11"],
  [/FAA Airport Categories/i, "categories", "FAA airport categories", "How airports are classified", "airports/planning_capacity/categories"],
  [/FAA-H-8083-1B\b/i, "balance", "FAA Weight & Balance Handbook", "Weight and balance computations", "sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-1.pdf#page=52"],
  [/AC 91-73B\b/i, "taxi", "AC 91-73B", "Safe taxi procedures for general aviation", "documentLibrary/media/Advisory_Circular/AC_91-73B_Editorial_Update.pdf#page=6"],
  [/FAA JO 7110\.10, Ch 8/i, "pirep-order", "FAA Flight Services 8-1", "Pilot reports and urgent reports", "air_traffic/publications/atpubs/fs_html/chap8_section_1.html#8-1-3"],
  [/FAA Fitzpatrick interpretation, 2018/i, "fitzpatrick", "FAA Fitzpatrick interpretation", "Spin training without parachutes", "about/office_org/headquarters_offices/agc/practice_areas/regulations/interpretations/Data/interps/2018/Fitzpatrick-Spartan_College_2018_Legal_Interpretation.pdf"],
  [/FAA McCreary interpretation, 2018/i, "mccreary", "FAA McCreary interpretation", "Performing preventive maintenance and approving return to service", "media/11131#page=1"],
  [/FAA Sunglasses for Pilots/i, "sunglasses", "FAA Sunglasses for Pilots", "Lens considerations in the cockpit", "pilots/safety/pilotsafetybrochures/Sunglasses.pdf"],
  [/MOSAIC addendum|PHAK Addendum .*MOSAIC/i, "mosaic-update", "PHAK MOSAIC addendum", "Sport pilot and light-sport updates", "regulations_policies/handbooks_manuals/aviation/PHAK_Addendum_%28MOSAIC%29.pdf"],
  [/FAA Aeromedical Advisory/i, "heat-cold", "FAA Aeromedical Advisory", "A Pilot’s Guide to Hypothermia and Hyperthermia", "blog/clearedfortakeoff/aeromedical-advisory-pilots-guide-hypothermia-and-hyperthermia"],
  [/FAA Introduction to TCAS II/i, "tcas-intro", "FAA TCAS II", "Selective interrogation and Mode S", "documentLibrary/media/Advisory_Circular/TCAS%20II%20V7.1%20Intro%20booklet.pdf#page=17"],
  [/FAA ADS-B FAQ/i, "adsb-faq", "FAA ADS-B", "Aircraft addresses and flight identification", "air_traffic/technology/equipadsb/resources/faq"],
  [/FAA ADS-B installation/i, "adsb-install", "FAA ADS-B", "Choosing ADS-B equipment", "air_traffic/technology/equipadsb/installation"],
  [/AC 120-71B\b/i, "checklist-restart", "AC 120-71B §5.2.3", "Recovering after a checklist interruption", "documentLibrary/media/Advisory_Circular/AC_120-71B.pdf#page=20"],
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
  [/\bFAA ATCA Dec 2026\b/i, "atca2612", "FAA ATCA Dec 2026", "Airman Testing Community Advisory · Legacy weather products leaving knowledge tests", "training_testing/testing/December_2026_Edition_ATCA.pdf"],
  [/\bFAA Order 1320\.46D\b/i, "acsys", "FAA Order 1320.46D", "Advisory circular numbering", "documentlibrary/media/order/faa_order_1320.46d.pdf#page=10"],
  [/\bAC 61-65\b/i, "ac6165", "AC 61-65", "Current pilot and instructor certification circular", "regulations_policies/advisory_circulars/index.cfm/go/document.current/documentNumber/61-65"],
  [/\bAC 61-141\b/i, "ac61141", "AC 61-141", "Student pilot applications through a flight instructor", "documentLibrary/media/Advisory_Circular/AC_61-141.pdf"],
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
  [/FAA Safety Briefing, CFIT and Plan Continuation Bias/i, "brief-pcb", "FAA Safety Briefing", "CFIT and plan continuation bias", "newsroom/safety-briefing/cfit-and-plan-continuation-bias"],
  [/FAA Safety Briefing,? Mar\/Apr 2024/i, "brief2403", "FAA Safety Briefing", "True and magnetic wind directions", "sites/faa.gov/files/Safety_Briefing_MarApr2024.pdf#page=24"],
  [/FAA Guide for Aviation Medical Examiners · Do Not Issue/i, "ame-dni", "FAA medications", "AME guide · Do Not Issue medications", "ame_guide/media/DNI_DNF_tables.pdf#page=2"],
  [/FAA AME Guide blood donation/i, "ame-blood", "FAA AME Guide", "Recovery after blood donation", "ame_guide/app_process/exam_tech/item48/amd/bd"],
  [/FAA AME Guide(?! blood donation)/i, "ame", "FAA medications", "FAA guidance for pilots · Over-the-counter medications", "pilots/medical_certification/media/OTCMedicationsforPilots.pdf#page=3"],
  [/FAA OTC Medications Reference Guide/i, "otc-pilots", "FAA OTC guide", "Over-the-counter medicines and pilot waiting times", "pilots/medical_certification/media/OTCMedicationsforPilots.pdf#page=2"],
  [/FAA CAMI cold survival/i, "cami-cold", "FAA CAMI", "Basic Survival Skills for Aviation · Coldland survival", "pilots/training/airman_education/media/CAMISurvivalManual.pdf#page=50"],
  [/FAA CAMI, Introduction/i, "cami-phys", "FAA CAMI", "Introduction to Aviation Physiology", "sites/faa.gov/files/2022-11/Intro_Aviation_Physiology.pdf"],
  [/(?:^|[·;]\s*)FAA Runway Safety(?=\s*(?:[·;]|$))/i, "runways", "Runway safety", "Avoiding runway incursions", "airports/runway_safety"],
  [/\bCharting Notice EVCG 15-02\b/i, "wac15", "FAA 15-02", "World Aeronautical Chart discontinuation", "air_traffic/flight_info/aeronav/safety_alerts/media/ChartingNotice_EVCG_15-02.pdf"],
  [/\b(?:Chart User|Charting Notice(?! EVCG 15-02)|Chart Guide)/i, "charts", "Chart guide", "Aeronautical Chart Users’ Guide", "air_traffic/flight_info/aeronav/Digital_Products/aero_guide/"],
  [/FAA Order 8130\.2M/i, "order8130", "Order 8130.2M", "Airworthiness certificate forms and printing, Appendix A", "documentLibrary/media/Order/Order_8130.2M.pdf#page=136"],
  [/FAA altitude DCS/i, "altitude-dcs", "Altitude DCS", "FAA guidance on altitude-induced decompression sickness", "pilots/safety/pilotsafetybrochures/Altitude-Induced_Decompression_Sickness.pdf"],
  [/Hot Spots?/i, "hotspots", "Airport hot spots", "Airport diagram hot spots and descriptions", "airports/runway_safety/hotspots"],
  [/Arrival Alert Notices?/i, "arrival-alerts", "Arrival alerts", "Arrival Alert Notices and wrong surface risks", "aan"],
  [/FAA CS 23-09/i, "aan-chart", "Chart Supplement", "Where to find Arrival Alert Notices in a Chart Supplement", "air_traffic/flight_info/aeronav/safety_alerts/media/CS_23-09_CN_New_Arrival_Alert_Notices.pdf"],
  [/\b(?:P\/CG|Pilot\/Controller Glossary)/i, "pcg", "P/CG", "Pilot/Controller Glossary", "air_traffic/publications/atpubs/pcg_html/index.html"],
  [/FAA Seaplane Handbook 2/i, "sea2", "Seaplane 2", "Seaplane components", "sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/seaplane_handbook/faa-h-8083-23-2.pdf#page=5"],
  [/\bFDC NOTAM 0\/0367\b/i, "stadium-notam", "FDC NOTAM 0/0367", "Special security instructions for select sporting events", "air_traffic/publications/us_restrictions/procedures/media/FDC_NOTAM_0-0367.pdf"],
  [/FAA student pilot page/i, "student-cert", "FAA student pilot", "Becoming a student pilot", "pilots/become/student_cert"],
  [/FAA NOTAM program/i, "notam", "NOTAMs", "Flight notices and restrictions", "pilots/safety/notams_tfr"],
  [/Flight Service|JO 7210\.887/i, "fss", "Flight Service", "Briefings and flight information", "about/office_org/headquarters_offices/ato/service_units/systemops/fs"],
  [/FAA CAMI .*Basic Survival Training/i, "cami", "FAA CAMI", "Survival training", "pilots/training/airman_education/survival_training"],
  [/\bAC 90-66C\b/i, "ac9066", "AC 90-66C", "Non-Towered Airport Flight Operations", "1041885"],
  [/\bAC 00-54\b/i, "ac0054", "AC 00-54", "Pilot Windshear Guide (1988, since folded into the Aviation Weather Handbook)", "documentLibrary/media/Advisory_Circular/AC00-54.pdf"],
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
const riskPDF = FAA+"/sites/faa.gov/files/2022-06/risk_management_handbook_2A.pdf";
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

// A question may cite more than one work. Repeated references to the same
// chapter in a single source line count once towards recommended reading.
export function parseSrc(str, {paragraphs=false}={}) {
  const out = new Map();
  const add = (id,book,ord,chapter,title,url,secs) => out.set(id,{id,book,ord,chapter,title,url,secs});
  // A stand-alone aviation regulation tag can begin with §§. Leave
  // numbered sections within the POH, advisory circulars and orders alone.
  const s = String(str || "").trim()
    .replace(/(^|[·;]\s*)(?=(?:61|73|91|93|105)\.|Part (?:43|68|91|141)\b)/gi,(_,prefix)=>prefix+"14 CFR ")
    .replace(/(^|[·;]\s*)§{1,2}\s*(?=(?:1|61|91)\.)/g,(_,prefix)=>prefix+"14 CFR ")
    .replace(/Aviation Weather Handbook/gi,"AWH").replace(/Risk Management Handbook/gi,"RMH").replace(/Instrument Flying Handbook/gi,"IFH")
    .replace(/\b(PHAK|IFH|AWH|AFH|RMH)\s*\(FAA-H-[^)]+\)/gi,"$1")
    .replace(/\b172S(?:IM(?:AUS)?|PH(?:AUS|BUS))(?:-\d\d)?\b/g,"POH")
    .replace(/FAA-H-8083-15B\b/gi,"IFH").replace(/FAA-H-8083-28B\b/gi,"AWH")
    // A chapter list can end with a bare appendix. Keep it with the book
    // immediately preceding those numbers, even on a mixed reading list.
    .replace(/\b(AWH|PHAK)\s+((?:Ch(?:apter)?s?\.?\s*)?\d+(?:\.\d+)*(?:\s*,\s*\d+(?:\.\d+)*)*)\s*[,·;]\s*App(?:endix)?\.?\s+([A-C])\b/gi,"$1 $2 · $1 Appendix $3");
  const nums = t => (t.match(/\d+/g) || []).map(Number);
  for (const m of s.matchAll(/\b(PHAK|AFH|AWH|IFH|RMH),?\s*(?:(?:ch(?:apter)?s?\.?|Fig\.?)\s*)?(\d+(?:\.\d+)*(?:\s*(?:,|&|and|–)\s*\d+(?:\.\d+)*)*)/gi)) {
    const book = m[1].toUpperCase();
    // AWH 15.2.8, 24.6 links to chapters 15 and 24, not 2, 8 and 6.
    for (const n of nums(m[2].replace(/(?:\.\d+)+/g,""))) {
      const titles = {PHAK:PHAK_T,AFH:AFH_T,IFH:ifhTitles,AWH:weatherTitles}[book];
      if (!n || (Array.isArray(titles) && !titles[n])) continue;
      const url = book==="PHAK" ? phakUrl(n) :
        book==="AFH" ? afhUrl(n) : book==="IFH" ? ifhURL+(ifhStart[n] ? "#page="+ifhStart[n] : "") :
        book==="RMH" ? (n===4 ? riskPDF+"#page=34" : riskURL) : weatherStart[n] ? weatherPDF+"#page="+weatherStart[n] : weatherURL;
      add(book.toLowerCase()+n,book,n,book+" Ch "+n,titles?.[n] || BOOKS[book],url);
    }
  }
  if (/\bRMH\s+(?:Ch\s*)?4\s+Fig(?:ure)?\.?\s*4-1\b/i.test(s))
    add("rmh4","RMH",4,"RMH Fig 4-1","Risk Assessment Matrix",riskPDF+"#page=35");
  if (/\bAWH Fig\.? 24-3\b/i.test(s)) add("awh24-3","AWH",24,"AWH Fig 24-3","Obscuration effects on slant range visibility",weatherPDF+"#page=299");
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
  const aimReferences = /\bAIM\s*\d-\d+(?:-\d+)?(?:\s*(?:[·;,](?:\s*and)?|\band|\bto\b|–)\s*\d-\d+(?:-\d+)?\b)*/gi;
  for (const [group] of s.matchAll(aimReferences)) for (const m of group.slice(3).matchAll(/\b(\d)-(\d+)(?:-(\d+))?/g)) {
    const c = +m[1], sc = +m[2];
    if (c<1 || c>8) continue;
    // Count a section once in a reading plan. Inside a lesson, preserve
    // each cited paragraph so the student lands on the actual rule.
    const paragraph=paragraphs && m[3];
    const number=paragraph ? m[0] : `${c}-${sc}`;
    add("aim"+number,"AIM",c*100+sc,"AIM "+number,`Chapter ${c}, ${AIM_T[c]} · Section ${sc}`,aimUrl(c,sc,paragraph));
  }
  // Table 2-3-1 lives in paragraph 2-3-3. The heading numbered
  // 2-3-1 is a different destination (the section introduction).
  if (paragraphs && out.has("aim2-3-3")) {
    for(const [,n] of s.matchAll(/\b(?:TBL|Table)\s+2-3-([12])\b/gi)) {
      const url=aimUrl(2,3)+"#c_runway_markings_2_3_3__c_runway_markings_2_3_3-tbl_"+n;
      add("aim-tbl2-3-"+n,"AIM",203,"AIM Table 2-3-"+n,n==="1"?"Runway Marking Elements":"Number of Runway Threshold Stripes",url);
    }
  }
  if (/\bAIM\b/.test(s) && !/\bAIM\s+(?:P\/CG|Pilot\/Controller Glossary)/i.test(s) && ![...out.values()].some(r=>r.book==="AIM")) {
    const n = s.match(/AIM Ch\s*(\d+)/i)?.[1];
    add("aim"+(n || ""),"AIM",n ? +n*100 : 0,n ? "AIM Ch "+n : "AIM",AIM_T[n] || BOOKS.AIM,n ? FAA+"/air_traffic/publications/atpubs/aim_html/chap"+n+"_section_1.html" : FAA+"/air_traffic/publications/atpubs/aim_html/");
  }
  // A second paragraph may share a section number, as in
  // §91.213(d)(3), (4), 91.405(c). Keep scanning for the next full section.
  // A range like (b)–(c) belongs to a single section. A new title
  // starts a new list, even in "14 CFR 91.3, 49 CFR 830.5".
  const regulations = s.replace(/\)\s*(?:[-–—]|through|to)\s*\(/gi,")(")
    .replace(/\b(14|47|49)\s+CFR\b/gi,"· $1 CFR");
  for (const m of regulations.matchAll(/\b(14|47|49) CFR\s*(?:Parts?\s*)?[§\s]*(\d{1,3}(?:\.\d+)?(?:\([a-z0-9]+\))*(?:\s*(?:,|&|and|[-–—]|through|to)\s*§?\s*(?:\d{1,3}(?:\.\d+)?(?:\([a-z0-9]+\))*|(?:\([a-z0-9]+\))+))*)/gi)) {
    const title = m[1];
    for (const section of m[2].replace(/\([^)]*\)/g,"").match(/\d+(?:\.\d+)?/g)) {
      const [part,num] = section.split(".");
      if(title==="14" && !num && ["43","91","141"].includes(part)){
        const appendix=regulations.slice(m.index+m[0].length).match(/^\s*,?\s+App(?:endix)?\.?\s+([A-Z])\b/i)?.[1]?.toUpperCase();
        if(appendix){
          const name={"43A":"Preventive maintenance, major alterations and repairs", "43B":"Recording major repairs and alterations", "91D":"Airports with special operating restrictions", "141B":"Private pilot certification course"}[part+appendix];
          add("cfr"+part+"-app"+appendix,"CFR",+part*10000,"14 CFR Part "+part+" App "+appendix,name||"Appendix "+appendix,appendixUrl(part,appendix));
          continue;
        }
      }
      const chapter = title+" CFR "+(num ? "" : "Part ")+section;
      const subtitle = title==="49" ? "NTSB reporting and notification" : title==="47" ? "FCC aviation services" :
        section==="91.155" ? "Basic VFR weather minimums · Flight visibility and cloud clearance" : "Federal Aviation Regulations";
      add("cfr"+(title==="14" ? "" : title+"-")+section,"CFR",+part*10000+Number(num || 0),chapter,subtitle,regulationUrl(section,title));
    }
  }
  if (/WPC Unified Surface Analysis/i.test(s)) add("wpc-sfc","Weather",3,"WPC","Unified Surface Analysis Manual","https://www.wpc.ncep.noaa.gov/sfc/UASfcManual.pdf#page=4");
  if (/AWC GFA Help/i.test(s)) add("gfa","Weather",1,"GFA","Graphic Forecasts for Aviation layers and height references","https://aviationweather.gov/gfa/help/");
  if (/Aviation Weather Center|AWC Product Info/i.test(s)) add("awc-info","Weather",5,"AWC","Aviation Weather Center product guide","https://aviationweather.gov/help/data/");
  for (const [num,title,file] of [
    ["24-92","Retirement of the text AIRMET in the contiguous U.S.","2023_24/scn24-92tac_airmet_retirement.pdf"],
    ["26-17","Mountain waves on turbulence G-AIRMETs","2026/scn26-17_Updated_Mountain_Wave_Turbulence_aaa.pdf"],
    ["26-47","Retirement of the NAM model and the FB winds aloft table","2026/SCN26-47_Retirement_of_NAM_SREF_HREF_HiresW_NAM_MOS_aad.pdf"],
    ["26-85","New Convective SIGMET validity period","2026/scn26-85_Convective_SIGMET_Changes.pdf"],
    ["26-103","Retirement of the low-level SIGWX forecast","2026/scn26-103_Termination_of_SIGWX_LLFP.pdf"]
  ]) if(s.includes("SCN "+num)) add("scn"+num,"Weather",6+Number(num.split("-")[1]),"NWS SCN "+num,title,"https://www.weather.gov/media/notification/pdf_"+file);
  if (/NTSB SA-017/i.test(s)) add("sa017","Weather",4,"NTSB SA-017","In-cockpit NEXRAD mosaic imagery","https://www.ntsb.gov/Advocacy/safety-alerts/Documents/SA-017.pdf");
  if (/\bNWSI 10-512\b/.test(s)){
    const doc="https://www.weather.gov/media/directives/010_pdfs/pd01005012curr.pdf#page=";
    const part=s.match(/10-512\s*§+\s*([23](?:\s*[–,-]\s*3)?)/)?.[1];
    if (!part || part.includes("2")) add("nws-spc2","Weather",2,"NWSI 10-512 §2","Severe thunderstorm forecast products",doc+9);
    if (part?.includes("3")) add("nws-spc3","Weather",3,"NWSI 10-512 §3","Severe thunderstorm forecast products",doc+12);
  }
  if (/NWS SPC Convective Outlook/i.test(s)) add("spc","Weather",2,"SPC","Convective outlook categories","https://www.weather.gov/media/cae/SPCProductReferenceSheet.pdf");
  if (/FAA risk management\b/i.test(s) && !out.has("rmh")) add("rmh","RMH",0,"RMH",BOOKS.RMH,riskURL);
  if (/NOAA JetStream/i.test(s)) add("hail","Weather",8,"NOAA JetStream","Hail formation and growth","https://www.noaa.gov/jetstream/hail");
  if (/FAA-H-8083-6\b/i.test(s)) add("aah3","FAA",74,"Advanced Avionics Ch 3","Navigation · FAA-H-8083-6, archived by GovInfo","https://www.govinfo.gov/content/pkg/GOVPUB-TD4-PURL-gpo46261/pdf/GOVPUB-TD4-PURL-gpo46261.pdf#page=25");
  if (/TCDS 3A12/i.test(s)) add("tcds-3a12","FAA",71,"TCDS 3A12","Type certificate data sheet · Cessna 172 series","https://drs.faa.gov/api/content/alf/6570f548-f7a0-42dc-8bf5-d7941aee0fed");
  if (/GUMPS training aid/i.test(s)) add("gumps","FAA",72,"FAA Safety Briefing","GUMPS landing check",gumpsRef);
  if (/OSHA SDS QuickCard/i.test(s)) add("sds","Health",6,"OSHA","Safety data sheets","https://www.osha.gov/sites/default/files/publications/OSHA3493QUICKCARDSAFETYDATASHEET.pdf");
  // EASA includes the complete original two-page FAA bulletin as an attachment.
  if (/FAA SAIB CE-10-21/i.test(s)) add("saib-1021","FAA",73,"FAA SAIB CE-10-21","Pilot response to propeller overspeed · FAA bulletin hosted by EASA","https://ad.easa.europa.eu/blob/SIB_201109_Pilot_Response_to_Propeller_Overspeed.pdf/SIB_2011-09_1#page=2");
  if (/FAA SAIB CE-11-17/i.test(s)) add("saib-1117","FAA",70,"SAIB CE-11-17","Maneuvering speed and flight control inputs","https://drs.faa.gov/browse/excelExternalWindow/3C00E5AA64A2827E8625781C00744393.0001%3FmodalOpened%3Dtrue");
  for (const [title,slug] of [["Dynamic Pressure","dynamic-pressure"],["Wing Geometry","wing-geometry"],["Bernoulli and Newton","bernoulli-and-newton"]]) {
    if (s.includes("NASA Glenn, "+title)) add("glenn-"+slug,"NASA",2,"NASA Glenn",title,"https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/"+slug+"/");
  }
  if (/NASA ASRS/i.test(s)) add("asrs","NASA",1,"ASRS","Reporting protections and waiver policy","https://asrs.arc.nasa.gov/overview/immunity.html");
  if (/CDC diving/i.test(s)) add("diving","Health",4,"CDC diving","Flying after scuba diving","https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/scuba-diving-decompression-illness-and-other-dive-related-injuries.html");
  if (/CDC hypothermia/i.test(s)) add("cold","Health",5,"CDC","Recognizing and responding to hypothermia","https://www.cdc.gov/winter-weather/prevention/");
  if (/CDC heat stroke/i.test(s)) add("heat","Health",3,"CDC","Heat-related illnesses and first aid","https://www.cdc.gov/niosh/heat-stress/about/illnesses.html");
  if (/FAA Fatigue in Aviation/i.test(s)) add("tired","Health",4,"FAA","Fatigue in Aviation","https://www.faa.gov/pilots/safety/pilotsafetybrochures/media/fatigue_aviation.pdf");
  const navGuide=s.match(/Garmin (?:G1000 )?(?:Cessna )?Nav III (?:CRG|Cockpit Reference Guide)[^·;]*/i);
  if(navGuide){
    const doc="https://static.garmincdn.com/pumac/G1000%3ACessnaNavIII_CockpitReferenceGuide_SystemSoftwareVersion0563.11orlater_.pdf#page=";
    const pages=[...navGuide[0].matchAll(/\b6-(3|6|19)\b/g)].map(m=>Number(m[1]));
    for(const page of pages.length?pages:[1]){
      add("garmin-nav-iii-"+page,"Garmin",page,"Cessna Nav III "+(pages.length?"p. 6-"+page:"§6"),"Automatic flight control system",doc+String(62+page));
    }
  }
  const fire=s.match(/AC 120-80B\b[^·;]*/i);
  if(fire){
    const doc=FAA+"/documentLibrary/media/Advisory_Circular/AC_120-80B_Ed_Upd_%283-19-25%29.pdf";
    if(/§\s*12\b/.test(fire[0]))add("ac120-80b-12","FAA",12,"AC 120-80B §12","Handheld fire extinguishers",doc+"#page=10");
    if(/§\s*17\b/.test(fire[0]))add("ac120-80b-17","FAA",17,"AC 120-80B §17","Tripped circuit breakers",doc+"#page=18");
    if(/Appendix E\b/i.test(fire[0]))add("ac120-80b-e","FAA",18,"AC 120-80B Appendix E","Firefighting procedures",doc+"#page=30");
    if(!/§\s*(?:12|17)\b|Appendix E\b/i.test(fire[0]))add("ac120-80b","FAA",0,"AC 120-80B","In-flight fires",doc);
  }
  if (/FDA pulse oximeters/i.test(s)) add("pulse","Health",1,"FDA","Pulse Oximeter Basics","https://www.fda.gov/consumers/consumer-updates/pulse-oximeter-basics");
  if (/ANZCOR 9\.2\.8/i.test(s)) add("breathing","Health",2,"First aid","Rapid breathing and rebreathing risk","https://www.anzcor.org/home/first-aid/guideline-9-2-8-first-aid-management-of-rapid-breathing-including-panic-attack");
  if (/^eCFR$/i.test(s)) add("ecfr","CFR",0,"eCFR","Electronic Code of Federal Regulations",regulationUrl());
  for (const [match,id,chapter,title,dest] of references) {
    if (!match.test(s)) continue;
    const url = /^\d+$/.test(dest) ? FAA+"/regulations_policies/advisory_circulars/index.cfm/go/document.information/documentID/"+dest : FAA+"/"+dest;
    const target=id==="mosaic-update" && /PHAK 17|61\.303/.test(s) ? url+"#page=5" : url;
    add(id,"FAA",references.findIndex(row=>row[1]===id),chapter,title,target);
  }
  if (/\bACS\b|FAA-S-ACS/.test(s)) add("acs","ACS",0,"Private Pilot ACS","Airman Certification Standards (FAA-S-ACS-6C)",FAA+"/training_testing/testing/acs/private_airplane_acs_6.pdf");
  if (/\bPOH\b/i.test(s)) {
    // A second section can be in a separate POH citation. Limit short
    // forms to their own source so an adjacent PHAK figure stays separate.
    const secs = new Set();
    let manual = false;
    for (const part of s.split(/\s*[;·]\s*/)) {
      if (/\bPOH\b/i.test(part)) manual = true;
      else if (!/^(?:Fig(?:ure)?s?\.?|Sec(?:tion)?s?\.?|pp?\.|§+|Performance specifications|Supplement\b)/i.test(part)) manual = false;
      if (!manual) continue;
      for (const m of part.matchAll(/(?:\bPOH\b|\bSec(?:tion)?s?\.?|§+|\bFig(?:ure)?\.?)\s*([1-9](?![\d.])(?:\s*(?:,|&|and)\s*[1-9](?![\d.]))*)/gi)) {
        for (const n of nums(m[1])) secs.add(n);
      }
      // On a Cessna handbook page such as 4-21, the first number is the
      // section. A list can cite a figure in a different section as well.
      for (const [pages] of part.matchAll(/\b(?:pp?\.|Fig(?:ure)?s?\.?)\s*[1-9]-\d+(?:\s*(?:,|and|&|–)\s*[1-9]-\d+)*/gi)) {
        for (const [,n] of pages.matchAll(/\b([1-9])-\d+/g)) secs.add(Number(n));
      }
      if (/\bsupplements?\b/i.test(part)) secs.add(9);
    }
    add("poh","POH",0,"Your airplane's POH","Check the applicable handbook",null,[...secs].sort((a,b)=>a-b));
  }
  return [...out.values()];
}


// Keep suggested reading grouped by book, but show the actual study copy
// beside a citation in a question, worked explanation or lesson.
export function citationLinks(text, includeGuide=true) {
  const refs=parseSrc(text,{paragraphs:true});
  if(!refs.some(r=>r.book==="POH"))return refs;
  const copies=studyManualLinks(text);
  if(!includeGuide || copies.length || refs.some(r=>r.url))return [...refs,...copies];
  // References to the learner's own airplane have no universal study
  // edition. Keep the section locator and label the FAA link as guidance.
  const [guide]=parseSrc("PHAK Ch 9");
  return [...refs,{...guide,chapter:"PHAK Ch 9 · How to use your flight manual"}];
}

// Links in answers and definitions leave the current study session open.
export function sourceDetails(tag) {
  if (!tag) return "";
  const rows = citationLinks(tag);
  const link = (row,label) => `<a href="${esc(row.url)}" target="_blank" rel="noopener" title="${esc(row.title)}">${esc(label)} ↗</a>`;
  if (rows.length === 1 && rows[0].url) return `<p class="src answer-ref">${link(rows[0],tag)}</p>`;
  if (!rows.some(row=>row.url)) return `<p class="src">${esc(tag)}</p>`;
  const book=rows.find(r=>r.book==="Cessna");
  const single=book && rows.every(r=>r.book==="POH" || r.host===book.host);
  const summary=single ? "172S handbook · "+book.panel : tag;
  const credit=single ? `<p class="src">Study copy from ${esc(book.host)}. For flight, use your airplane’s approved handbook.</p>` : "";
  const choices=rows.map(r=>r.url?link(r,r.chapter):r.book==="POH"?`<span class="src">${esc(pohLocator(r.secs))}</span>`:"").join("");
  return `<details class="answer-refs"><summary>${esc(summary)}</summary><div class="lesson-refs">${choices}</div>${credit}</details>`;
}

// Keep printed citations in place. A single source opens directly. When
// several works support a paragraph, the reader can choose one in context.
// Skip existing links and glossary markup. Use only resolved URLs.
export function inlineCitations(html) {
  return html.replace(/<span class="src">([^<>]+)<\/span>/g,(original,contents)=>{
    const tag=contents.replace(/&amp;/g,"&").trim();
    const rows=citationLinks(tag);
    const link=(r,label,cls="")=>`<a${cls} href="${esc(r.url)}" target="_blank" rel="noopener" title="${esc(r.title)}">${esc(label)}<span aria-hidden="true"> ↗</span></a>`;
    if(rows.length===1 && rows[0].url)return link(rows[0],tag,' class="src book-link"');
    if(!rows.some(r=>r.url))return original;
    const choices=rows.map(r=>r.url?link(r,r.chapter):`<span>${esc(pohLocator(r.secs))}</span>`).join("");
    return `<button type="button" class="src book-link" aria-expanded="false">${esc(tag)}</button><span class="src book-choices" hidden>${choices}</span>`;
  });
}

// Used at build time by the instructor reader and on demand by the course.
// Do not load the scenario engine just to collect the references in a recap.
export function pagePublications(section, reasons=[], caseSources={}) {
  const tag=section.label.split(" · ").slice(1).join(" · ");
  const prose=[section.first?.text,section.body,section.body2].join(" ");
  const inline=Array.from(prose.matchAll(/<span class="src">([\s\S]*?)<\/span>/g),
    m=>m[1].replace(/<[^>]+>/g,"").replace(/&amp;/g,"&"));
  const cases=[section.viz||[]].flat().flatMap(v=>v.type==="scenario" ? caseSources[v.opts?.set]||[] : []);
  const refs=new Map(), pohSections=new Set();
  let manual=false;
  for (const text of [tag,...reasons.map(r=>r?.source),...inline,...cases]) for(const ref of citationLinks(text,false)){
    if(ref.book==="POH"){
      manual=true;
      for(const n of ref.secs)pohSections.add(n);
    } else if(ref.book!=="ACS"&&ref.url)refs.set(ref.url,ref);
  }
  // A generic FAA chapter explains how to find the correct manual. The
  // handbook for an individual aircraft remains the source for its limits.
  if(manual && !refs.size){
    for(const ref of parseSrc("PHAK Ch 9 · 14 CFR 91.9"))refs.set(ref.url,ref);
  }
  // Keep the direct links in the prose available to readers compiled
  // without in-text navigation, including the independent instructor app.
  for(const m of prose.matchAll(/<a\b[^>]*href="(https:\/\/[^"<>\s]+)"[^>]*>([^<>]+)<\/a>/gi)){
    const url=m[1].replace(/&amp;/g,"&");
    const chapter=m[2].replace(/\s*↗$/,"").replace(/&amp;/g,"&");
    if(!refs.has(url))refs.set(url,{url,chapter,title:chapter});
  }
  return {tag,refs:[...refs.values()],manual,pohSections:[...pohSections]};
}

// Aircraft manuals depend on model and serial number. Point students to
// the section in their own book, even if the same topic has an FAA link.
export function pohLocator(sections) {
  const ids = [...new Set(sections)].sort((a,b)=>a-b);
  return ids.length ? "Check your POH · "+(ids.length===1?"§ ":"§§ ")+ids.join(", ") : "Check your airplane’s POH";
}
