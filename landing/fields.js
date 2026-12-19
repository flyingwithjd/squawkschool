// The course picker, simulator, and crash worker use the same field dimensions.
// Practice changes the available space while keeping the entry energy
// and a repeatable wind sequence per field. Aim is where the unflared glide intersects.
const LandingFields = {
  easy:       {label:'Intro',        name:'Valley',     width:150, length:5800, aim:850, ridges:1, lake:true, cross:1.71, gust:.32},
  medium:     {label:'Intermediate', name:'High Mesa',  width:100, length:3600, aim:750, ridges:.67, mesa:true, cross:4, gust:1.25},
  hard:       {label:'Advanced',     name:'Pine Hollow',width:28,  length:1520, aim:550, ridges:1.48, grass:true, cross:-6, gust:1.56,
    cloud:{base:96,top:139}},
  // The original concrete ran from -10 to +18 ft. The stripe and the
  // localizer stay at +4 even where the outer pavement has fallen away.
  impossible: {label:'Extreme',      name:'The Notch',  width:20,  length:1360, aim:480, ridges:1.85, grass:true, night:true, cliff:true, fog:136, cross:-6, gust:1.6,
    centerlineX:4}
}
if(typeof module!=='undefined')module.exports=LandingFields
