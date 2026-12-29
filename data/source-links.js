// Shared by the course, worked cases and trip briefings. Keep these lookups
// independent of progress storage and usable by the instructor build.
const FAA = "https://www.faa.gov";
const PHAK_S = ["", "chapter-1-introduction-flying", "chapter-2-aeronautical-decision-making", "chapter-3-aircraft-construction", "chapter-4-principles-flight", "chapter-5-aerodynamics-flight", "chapter-6-flight-controls", "chapter-7-aircraft-systems", "chapter-8-flight-instruments", "chapter-9-flight-manuals-and-other-documents", "chapter-10-weight-and-balance", "chapter-11-aircraft-performance", "chapter-12-weather-theory", "chapter-13-aviation-weather-services", "chapter-14-airport-operations", "chapter-15-airspace", "chapter-16-navigation", "chapter-17-aeromedical-factors"];
export const phakUrl = n => `${FAA}/regulationspolicies/handbooksmanuals/aviation/phak/${PHAK_S[n]}`;
export const afhUrl = (n) => `${FAA}/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/${String(n + 1).padStart(2, "0")}_afh_ch${n}.pdf`;
export const gumpsRef = FAA + "/sites/faa.gov/files/2022-01/NovDec2009.pdf#page=24";
export const aimUrl = (ch, sec, paragraph) =>
  `${FAA}/air_traffic/publications/atpubs/aim_html/chap${ch}_section_${sec}.html` + (paragraph ? `#${ch}-${sec}-${paragraph}` : "");
// These appendices are standalone documents. A link to the whole part
// would make students hunt through hundreds of unrelated provisions.
export function appendixUrl(part, letter) {
  const group = {43:"C",91:"F",141:"H"}[part];
  return `https://www.ecfr.gov/current/title-14/chapter-I/subchapter-${group}/part-${part}/appendix-Appendix%20${letter}%20to%20Part%20${part}`;
}
export function regulationUrl(number, title = 14) {
  const root = "https://www.ecfr.gov/current/title-" + title;
  if (!number) return root;
  if (+title === 14 && number === "91.155") {
    return root + "/chapter-I/subchapter-F/part-91/subpart-B/subject-group-ECFR4d5279ba676bedc/section-91.155";
  }
  return root + (String(number).includes(".") ? "/section-" : "/part-") + number;
}

// Printed and PDF pages differ between these Cessna study copies. Supply
// a copy only for a citation that names the aircraft manual explicitly.
export const studyManuals = {
  round: {name:"172SIM Rev. 5", panel:"Round gauges", host:"Fly Kentucky", url:"https://www.flykentucky.com/wp-content/uploads/2023/10/Cessna-172S-POH.pdf",
    offsets:[0,8,36,52,76,112,136,162,216,240],
    figures:{"2-1":40,"2-2":41,"2-3":42,"3-1":66,"5-3":124,"5-4":125,"5-5":126,"5-11":135}},
  nav: {name:"172SPHAUS-04", panel:"NAV III", host:"Oregon State Flying Club", url:"https://oregonstateflyingclub.org/aircraft/172SPOH.pdf",
    offsets:[0,8,36,60,96,146,170,194,266,292],
    figures:{"2-1":40,"2-2":41,"3-1":83,"5-1":155,"5-3":158,"5-4":159,"5-5":160,"5-6":163,"5-7":164,"5-8":165,"5-9":167,"5-10":168,"5-11":169}},
  gfc: {name:"172SPHBUS-04", panel:"NAV III with GFC 700", host:"MFU-Pilotenclub", url:"https://www.mfu-pilotenclub.at/wp-content/uploads/2026/01/dcl-poh.pdf",
    offsets:[0,22,52,80,120,168,192,220,300,326],
    figures:{"2-1":56,"2-2":57,"2-3":59,"3-1":106,"5-4":182,"5-5":183,"5-11":192,"6-3":204,"6-4":206,"6-5":207,"6-7":209,"6-8":210,"7-7":268}}
};

// Errata and temporary revision sheets change the offset partway through
// some sections. A printed page number is not a PDF page number.
function handbookPage(id, section, page) {
  let offset=studyManuals[id].offsets[section];
  if(id==="gfc" && section===6)offset+=page>20?4:page>7?2:page===7?1:0;
  if(id==="round" && section===7)offset+=page>30?4:page>27?2:0;
  return offset+page;
}

// 172SIMAUS-03 contains handbook 172SPHAUS-04. Individual pages
// in that copy can carry their earlier revision number, e.g. 4-5.
export function studyManualLinks(source) {
  const out=[];
  const editions=/\b172S(IM(?:AUS-03)?|PH(?:AUS|BUS)(?:-0[34])?)\b/gi;
  for(const match of source.matchAll(editions)){
    const model=match[1].toUpperCase();
    const id=model==="IM"?"round":model.startsWith("PHB")?"gfc":"nav";
    const book=studyManuals[id];
    const tail=source.slice(match.index+match[0].length).split(/\b(?:C172S|PHAK|AFH|AWH|AIM|FAA|14 CFR|ACS)\b|\b172S(?:IM|PH)/i)[0];
    const pinpointed=new Set();
    const add=(target,detail)=>{
      const chapter=book.name+" · "+detail;
      const url=book.url+"#page="+target;
      if(!out.some(row=>row.url===url))
        out.push({id:"manual-"+id+"-"+target,book:"Cessna",chapter,
          title:"Cessna 172S · "+book.panel+" · "+chapter+" · "+book.host,host:book.host,panel:book.panel,url});
    };
    // Link to the start of each page range. Preserve separate figures and
    // non-consecutive page references even when they share a single label.
    const lists=/\b(pp?\.|Fig(?:ure)?s?\.?)\s*((?:[1-8]-\d+(?:\s*(?:–|to)\s*[1-8]-\d+)?(?:,\s*)?)+)/gi;
    for(const [,kind,items] of tail.matchAll(lists)){
      for(const item of items.split(/,\s*/)){
        const num=item.match(/^[1-8]-\d+/)?.[0];
        if(!num)continue;
        if(/^p/i.test(kind)){
          const [s,p]=num.split("-").map(Number);
          add(handbookPage(id,s,p),"p. "+num);
          pinpointed.add(s);
        } else if(book.figures[num]){
          const sheet=id==="gfc" && num==="7-7" && /7-7,? sheet 2/i.test(tail);
          add(book.figures[num]+Number(sheet),"Fig "+num+(sheet?" · sheet 2":""));
          pinpointed.add(Number(num[0]));
        }
      }
    }
    if(id==="nav" && /\bS4-4\b/i.test(tail)){
      add(360,"Supplement 4 · S4-4");
      pinpointed.add(9);
    }
    // A pinpoint supersedes only its own section. For example a §4
    // procedure and a Fig 5-5 chart each need a separate destination.
    for(const [,list] of tail.matchAll(/(?:§+|\bSec(?:tion)?s?\.?|\bPOH)\s*([1-9]\b(?:\s*(?:,|and|&)\s*[1-9]\b)*)/gi)){
      for(const section of list.match(/\d/g).map(Number)){
        if(!pinpointed.has(section))add(book.offsets[section]+1,"§"+section);
      }
    }
    if(id==="nav" && /\bp\.\s*iii\b/i.test(tail))add(3,"p. iii");
    else if(/\bp\.\s*i\b/i.test(tail))add(1,"Cover");
  }
  return out;
}
