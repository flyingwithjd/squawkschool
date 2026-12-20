// The course picker, simulator, and crash worker use the same field dimensions.
// Practice changes the available space while keeping the entry energy
// and a repeatable wind sequence per field. Aim is where the unflared glide intersects.
const LandingFields = {
  easy:       {slug:'valley', legacySlug:'intro', label:'Intro',        name:'Valley',     width:150, length:5800, aim:850, ridges:1, lake:true, cross:1.71, gust:.32},
  medium:     {slug:'high-mesa', legacySlug:'intermediate', label:'Intermediate', name:'High Mesa',  width:100, length:3600, aim:750, ridges:.67, mesa:true, cross:4, gust:1.25},
  river:      {slug:'river-bend', label:'Intermediate', name:'River Bend',riverBend:true,width:84,length:3150,aim:700,ridges:1.37,cross:-5,gust:.71,offset:-315},
  engine:     {slug:'harvest-field', legacySlug:'engine-out', label:'Advanced', name:'Harvest Field',engineOut:true,width:94,length:2200,aim:620,ridges:1.12,cross:0,gust:0,offset:0},
  hard:       {slug:'pine-hollow', legacySlug:'advanced', label:'Advanced',     name:'Pine Hollow',width:28,  length:1150, aim:550, shortPine:true, ridges:1.48, grass:true, cross:-6, gust:1.56,
    cloud:{base:96,top:139}},
  // The original concrete ran from -10 to +18 ft. The stripe and the
  // localizer stay at +4 even where the outer pavement has fallen away.
  impossible: {slug:'the-notch', legacySlug:'extreme', label:'Extreme',      name:'The Notch',  width:20,  length:1360, aim:480, ridges:1.85, grass:true, night:true, cliff:true, fog:136, cross:-6, gust:1.6,
    centerlineX:4}
}
// The picker needs the current score key before the simulator downloads.
// Increment the generation for each physics release. Archived flights keep
// the generation encoded in their replays.
const LandingCatalog={airports:LandingFields,recordGeneration:6}
if(typeof module!=='undefined')module.exports=LandingCatalog
