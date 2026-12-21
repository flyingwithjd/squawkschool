// The local airport and the student's actual airplane require their own
// research. These practice subjects supplement that work on a sample trainer.
export const ranges = [
  [5, ["rg1.elig","rg1.solo","rg1.lim","rg1.docs","gl11.pic"]],
  [5, ["rg2.pic","rg2.docs","rg2.insp","rg3.eq","rg3.pre","rg3.fuel","rg3.alc","rg3.alt","gl11.maint","gl11.ntsb"]],
  [4, ["gl10.class","gl10.eg","gl10.wx","gl10.chart","gl10.sua"]],
  [6, ["gl4.legs","gl4.entry","gl4.dir","gl4.tower","gl4.row","gl4.incursion","ap4.mand","ap7.ctaf","ap7.twr","ap6.gun"]],
  [5, ["gl2.lim","gl2.cat","gl2.koel","gl2.fuellim","gl2.gauges","gl2.ctrl"]],
  [5, ["em1.speed","em1.to","fl8.to","fl8.xw","fl8.ld"]]
];

// Keep the original twelve keys, including their meanings, across upgrades.
// A prompt's position on the page is independent of its storage key.
export const groups = [
  ["Field & runway",[
    [0,"Airport name and identifier","Chart Supplement","gl4/kinds","Airport data"],
    [1,"Field elevation and traffic pattern altitude in MSL","Chart Supplement and instructor","gl4/legs","Pattern altitude"],
    [2,"Runway numbers, lengths, widths and right traffic","Chart Supplement and sectional","gl4/dir","Pattern direction"],
    [7,"Trace your taxi route. Where must you stop or check for traffic?","Airport diagram, hot spots and current notices","gl4/incursion","Crossings"]
  ]],
  ["Airspace & radio",[
    [3,"Airspace limits over the field and changes when the tower closes","Sectional and Chart Supplement","gl10/chart","Chart symbols"],
    [4,"Tower hours and frequencies, ground or CTAF","Chart Supplement and current notices","ap7/ctaf","Traffic calls"],
    [5,"Weather broadcast frequency or telephone number","Chart Supplement","gl8/sources","Weather sources"],
    [6,"Entry requirements and departure plan","14 CFR 91.126 through 91.131","gl10/classes","Entry rules"]
  ]],
  ["Local decisions",[
    [8,"Noise procedures and local practice areas","Chart Supplement and your school","gl4/entry","Departures"],
    [9,"Nearby shelves, restricted areas and temporary restrictions","Sectional and current NOTAMs","gl10/sua","Special use"],
    [10,"How would you handle lost communications here?","AIM 4-2 and 4-3 and your instructor","ap6/gun","Light signals"],
    [11,"Limits in your endorsements, including weather and runways","Logbook and instructor","rg1/lim","Student limits"]
  ]],
  ["Your airplane",[
    [12,"Which make, model and equipment are you flying? Where are the limits?","Actual handbook, supplements and placards","gl2/limits","Limitations"],
    [13,"Approach and best glide speeds for this load and configuration","Handbook and instructor","em1/fly","Best glide"],
    [14,"What runway will you need today? How would a tailwind change that?","Aircraft performance charts, runway condition and wind","gl5/runway","Landing distance"],
    [15,"What would cause a go-around and how would you fly it?","Aircraft procedures and instructor","fl8/stab","Stable approach"]
  ]]
];
export const references = [
  ["Chart Supplement","air_traffic/flight_info/aeronav/digital_products/dafd/"],
  ["Sectionals","air_traffic/flight_info/aeronav/digital_products/vfr/"],
  ["Diagrams","air_traffic/flight_info/aeronav/digital_products/dtpp/"],
  ["NOTAMs & TFRs","pilots/safety/notams_tfr"]
];
