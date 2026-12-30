// Summit's taxiway centerlines, turn radii and hold lines share the
// north-ramp route grid. All coordinates are aligned with Runway 32.
import {clearedPath} from "./metro.js?v=bd57d5d5b4";
import {box,line,dot,lamp,runway,hold,signBoard,ink,clamp,drawAirport} from "./aerodrome.js?v=bd57d5d5b4";
import {designator,runwayPlan,runwayPaint} from "../radio/js/runway-markings.js?v=bd57d5d5b4";
import {secondary as r,taxiGrid as g,north} from "./fields.js?v=bd57d5d5b4";

const yellow="#ffd25b",asphalt="#354955",tw=10.5;
const rows=[g.C,g.D],spurs=[r.top+25,r.bottom-25];
const vertical=[r.u,r.east],crossings=[g.E,g.J],middle=(r.bottom+r.top)/2;
function runwayModel(rw,width,half,connectors,intersections){
  const profile=runwayPlan(rw);
  const sx=2*half/profile.length,sy=width/profile.width;
  const endIds=rw.ends.map((name,i)=>({name,...designator(name),sign:i?1:-1}));
  const paint=[...runwayPaint(rw,profile,{length:2*half,crossings:[]})];
  return {profile,width,tw,half,sx,sy,paint,endIds,y:0,finish:0,
    connectors:connectors.map(x=>({x})),intersections};
}
export function metroPlan(p){
  const [left,right,parallel]=p.secondary;
  const entry=[...rows,...spurs,g.V].map(v=>middle-v);
  p.intersections=vertical;
  p.pair=[left,right].map(rw=>runwayModel(rw,17,(r.bottom-r.top)/2,entry,[middle-r.parallel,middle-p.y]));
  p.parallelStrip=runwayModel(parallel,22,r.end,[...crossings,g.S],vertical);
}

// These stands are scenery. Parked aircraft are dim and never acquire
// an active traffic label, callsign or radio channel.
export const terminalStands=[
  [185,-366,0],[234,-366,0],[201,-313,Math.PI],[252,-313,Math.PI]
];
function terminal(c,k){
  const stripe=Math.max(.32,.63/k);
  // The angled outer edge stays inside the airport perimeter.
  line(c,[[154,-369],[164,-377,174,-377],[242,-377],[269,-348],[269,-301],[154,-301],[154,-369]],"#354955",1);
  c.fillStyle="#475e69";c.fill();
  const building=(u,v,w,h)=>{
    box(c,u+4,v+5,w,h,"#07152270",1);
    box(c,u,v+2,w,h+2,"#283e49",1);
    box(c,u,v,w,h,"#5e7988",1);
    box(c,u+1,v+1,w-2,2,"#839ba4");
    if(k>.6)for(let x=4;x<w-6;x+=9){
      box(c,u+x,v+h-3,6,1.2,"#9eb3b9");
      box(c,u+x,v+5,5,4,"#486575");
    }
  };
  building(166,-396,80,17);
  building(182,-302,83,15);
  building(207,-308,25,10);
  // Apron lead-in, movement-area boundary and parking bays.
  line(c,[[g.J,g.D],[157,g.D]],asphalt,tw);
  line(c,[[g.J,g.D],[255,g.D]],yellow,stripe);
  if(k<=.7)return;
  for(const x of [154,154.95])line(c,[[x,g.D-5.2],[x,g.D+5.2]],yellow,.31,x===154?[1.3,.6]:[]);
  for(const v of [-351,-324])line(c,[[175,v],[260,v]],"#d1dee180",.35,[3,2]);
  for(const [x,y,heading] of terminalStands){
    const t=heading?1:-1;
    line(c,[[x-9,g.D],[x,g.D,x,g.D+9*t],[x,y+5*t]],yellow,stripe*.78);
    line(c,[[x-9,y-8*t],[x-9,y+8*t],[x+9,y+8*t],[x+9,y-8*t]],"#dce6e891",.34);
    line(c,[[x-2.3,y+5*t],[x+2.3,y+5*t]],yellow,stripe);
    if(k>1.4)for(const i of [0,1,2])box(c,x-7+i*3,y+9*t,2.1,.9,"#e6e8deb0");
  }
}

// A rounded corner in each paved quadrant yields a taxi fillet even
// at four-way intersections. A narrow gap remains under a hold bar.
function northPavement(c,p,k){
  const stripe=Math.max(.37,.78/k);
  const lanes=[
    [g.A,north.v,g.A,g.D],[g.L,spurs[0],g.L,spurs[1]],[g.K,g.C,g.K,g.D],[g.N,g.C,g.N,g.D],
    [g.E,g.C,g.E,g.B],[g.J,g.C,g.J,g.B],
    [r.u,g.V,r.east,g.V],[g.S,-152,g.S,r.parallel],
    ...rows.map(y=>[g.A,y,g.J,y]),...spurs.map(y=>[g.L,y,r.u,y])
  ];
  const corners=[];
  for(const [x,y,a,b] of [
    [g.A,g.C,[1],[-1,1]],[g.A,g.D,[1],[-1]],
    [g.L,g.C,[-1,1],[-1,1]],[g.L,g.D,[-1,1],[-1,1]],
    [g.K,g.C,[-1,1],[1]],[g.K,g.D,[-1,1],[-1]],
    [g.N,g.C,[-1,1],[1]],[g.N,g.D,[-1,1],[-1]],
    [g.E,g.C,[-1,1],[1]],[g.E,g.D,[-1,1],[-1,1]],
    [g.J,g.C,[-1],[1]],[g.J,g.D,[-1,1],[-1,1]],
    [g.E,g.B,[-1,1],[-1]],[g.J,g.B,[-1,1],[-1]],
    [g.L,spurs[0],[1],[1]],[g.L,spurs[1],[1],[-1]]
  ])for(const s of a)for(const t of b)corners.push([x,y,s,t]);
  const paint=(col,size)=>{
    for(const [ax,ay,bx,by] of lanes){
      const tx=Math.sign(bx-ax),ty=Math.sign(by-ay);
      let shift=0,end=0;
      if(ax===g.L&&ay===spurs[0]&&bx===g.L)shift=end=10;
      if(ax===g.A&&bx===g.A)end=10;
      if(ay===by){if(ax===g.L)shift=10;else if(ay===g.D)shift=10;if(bx===g.J&&ay===g.C)end=10;}
      if(ax===g.J&&bx===g.J)shift=10;
      line(c,[[ax+tx*shift,ay+ty*shift],[bx-tx*end,by-ty*end]],col,size);
    }
    for(const [x,y,s,t] of corners){
      c.beginPath();c.moveTo(x+s*10.25,y);c.arcTo(x,y,x,y+t*10.25,10.25);
      c.strokeStyle=col;c.lineWidth=size;c.stroke();
    }
  };
  c.lineCap="butt";
  box(c,g.A-49,north.v-17,138,35,"#485e6a",2);
  box(c,-57,-439,217,23,"#405562",2);
  box(c,g.N-23,g.V-34,46,19,"#485e6a",2);
  box(c,g.S-40,-169,80,28,"#485e6a",2);
  for(const u of [g.N-11,g.N+11]){
    line(c,[[u,g.V-25],[u,g.V-7],[u+Math.sign(u-g.N)*7,g.V]],asphalt,tw);
    line(c,[[u,g.V-25],[u,g.V-10],[u,g.V,u+Math.sign(u-g.N)*10,g.V]],yellow,stripe);
  }
  for(const x of [-40,8,54,106]){
    line(c,[[x,-430],[x,g.C]],asphalt,tw);
    line(c,[[x,-430],[x,g.C]],yellow,stripe);
  }
  terminal(c,k);
  paint(asphalt,tw);
  paint(yellow,stripe);
  if(k>1.05){
    for(const [ax,ay,bx,by] of lanes){
      const d=Math.abs(ax-bx||ay-by);
      for(let v=11;v<d-8;v+=10){
        const x=ax+(bx-ax)*v/d,y=ay+(by-ay)*v/d;
        if(vertical.some(u=>Math.abs(x-u)<13)||Math.abs(y-r.parallel)<14||corners.some(([u,w])=>Math.hypot(u-x,w-y)<12))continue;
        if(ax===bx&&y<north.v+20||x===g.S&&y>-170)continue;
        for(const s of [-1,1])lamp(c,x+(ay===by?0:6*s),y+(ay===by?6*s:0),k,"#74caff");
      }
    }
    for(const x of [g.A-32,g.A-16,g.A+16,g.A+32,g.A+48,g.A+64]){
      line(c,[[x-6,north.v],[x-6,north.v-14],[x+6,north.v-14],[x+6,north.v]],"#ebf6fb79",.24);
      line(c,[[x,north.v-11],[x,north.v-1]],yellow,.24);
    }
    const edge=north.v+18;
    for(const v of [edge,edge+.78])line(c,[[g.A-5.25,v],[g.A+5.25,v]],yellow,.32,v===edge?[]:[1.51,.58]);
    // Single broken stripes are intermediate taxiway holds.
    for(const y of rows){
      line(c,[[g.A-5,y-10],[g.A+5,y-10]],yellow,.35,[1.42,.67]);
      for(const x of [g.L,g.K,g.N,g.E,g.J])line(c,[[x-10,y-5],[x-10,y+5]],yellow,.35,[1.42,.67]);
      for(const x of [g.L,g.K,g.N]){
        const v=y+(y===g.C?10:-10);
        line(c,[[x-5,v],[x+5,v]],yellow,.35,[1.42,.67]);
      }
    }
    for(const x of [g.E,g.J])line(c,[[x-5,g.B-10],[x+5,g.B-10]],yellow,.35,[1.42,.67]);
  }
  for(const [index,u] of vertical.entries()){
    c.save();c.translate(u,middle);c.rotate(-Math.PI/2);
    runway(c,p.pair[index],k);c.restore();
  }
  c.save();c.translate(0,r.parallel);runway(c,p.parallelStrip,k);c.restore();

  // Keep the double solid rows on the approach side in all orientations.
  const bar=(x,y,angle)=>{
    if(k<.51)return;
    c.save();c.translate(x,y);c.rotate(angle);
    if(k>1.44)for(const s of [-1,1])line(c,[[s*1.03,-11.8],[s*1.03,-2.2]],yellow,.26,[1.42,.62]);
    hold(c,{tw},{x:0,y:0},k);c.restore();
  };
  for(const u of vertical){
    for(const y of rows){
      line(c,[[u-10,y],[u+10,y]],yellow,stripe);
      for(const side of [-1,1])bar(u+side*r.hold,y,side*Math.PI/2);
    }
    const side=u===r.u?1:-1;
    line(c,[[u+side*11,g.V],[u,g.V,u,g.V-11]],yellow,stripe);
    bar(u+side*r.hold,g.V,side*Math.PI/2);
  }
  for(const y of spurs){
    const dir=y===spurs[0]?1:-1;
    line(c,[[r.u-10,y],[r.u,y,r.u,y+dir*10]],yellow,stripe);
    bar(r.u-r.hold,y,-Math.PI/2);
  }
  for(const x of crossings){
    line(c,[[x,r.parallel-13],[x,r.parallel+13]],yellow,stripe);
    bar(x,r.parallel-r.hold,0);
    bar(x,r.parallel+r.hold,Math.PI);
  }
  line(c,[[g.S,r.parallel+13],[g.S,r.parallel,g.S-13,r.parallel]],yellow,stripe);
  bar(g.S,r.parallel+r.hold,Math.PI);
}

function northSigns(c,p,k,boxes){
  const sign=(...args)=>{const b=signBoard(c,...args);if(b)boxes.push(b);};
  const h=clamp(16.5/k,3.62,8.1);
  if(k>.92){
    const face=u=>u===r.u?["23R-5L","5L-23R"]:["23L-5R","5R-23L"];
    for(const u of vertical){
      const [west,east]=face(u);
      for(const [letter,y] of [["C",g.C],["D",g.D]]){
        sign(u-r.hold+2,y-12.5-h*.53,h,[["loc",letter],["rw",west]],"right");
        sign(u+r.hold-2,y+12.5+h*.53,h,[["loc",letter],["rw",east]],"left");
      }
      const left=u===r.u;
      sign(u+(left?1:-1)*r.hold,g.V+14,h,[["loc","V"],["rw",left?east:west]],left?"left":"right");
    }
    for(const [letter,y] of [["L1",spurs[0]],["L2",spurs[1]]])
      sign(r.u-r.hold+1,y-12.5-h*.53,h,[["loc",letter],["rw","23R-5L"]],"right");
    for(const x of ["E","J"]){
      const hh=Math.min(h,7.2);
      sign(g[x]+8,r.parallel-r.hold,hh,[["loc",x],["rw","32R-14L"]],"left");
      sign(g[x]-8,r.parallel+r.hold,hh,[["loc",x],["rw","14L-32R"]],"right");
    }
    sign(g.S-8,r.parallel+r.hold,h,[["loc","S"],["rw","14L-32R"]],"right");
  }
  if(k>1.67){
    const s=clamp(15/k,3.7,6.55);
    for(const [letter,y] of [["C",g.C],["D",g.D]]){
      sign(g.A+8,y-8-s*.52,s,[["dir",letter,"left"],["loc","A"]],"left");
      for(const x of ["L","K","N","E","J"]){
        sign(g[x]-8,y-10-s*.52,s,[["loc",letter],["dir",x,y===g.D&&["L","K","N"].includes(x)?"left":"right"]],"right");
      }
      for(const x of ["L","K","N"]){
        const side=y===g.D?-1:1;
        sign(g[x]-side*9,y+side*(x==="N"||x==="K"&&side===-1?28:10+s*.52),s,side===-1?[["dir",letter,"left"],["loc",x]]:[["loc",x],["dir",letter,"right"]],side===-1?"left":"right");
      }
    }
    for(const x of ["E","J"])sign(g[x]-11,g.B-9-s*.52,s,[["dir","B","left"],["loc",x]],"right");
    sign(g.A-9,north.v+26,s,[["loc","A"]],"right");
    ink(c,"CENTER RAMP",g.N,g.V-30,3.1,"#e1ebefdf");
    ink(c,"EAST RAMP",g.S+20,-150,3.4,"#e1ebefdf");
    ink(c,"NORTH RAMP",g.A+42,north.v+9,3.5,"#e1ebefdf");
  }else if(k>.43){
    // Chart-scale labels stay readable after the physical signs shrink.
    // Keep labels out of the centerline and hold bars.
    const size=clamp(12.3/k,8.4,21);
    for(const [label,x,y] of [
      ["A",g.A-9-size*.5,(g.C+g.D)/2],["L",g.L-8-size*.5,(g.C+g.D)/2],["K",g.K-8-size*.5,(g.C+g.D)/2],["N",g.N-8-size*.5,(g.C+g.D)/2],
      ["C",g.A+36,g.C-8-size*.5],["D",g.A+36,g.D+8+size*.5],
      ["V",g.N-11,g.V+8+size*.5],["S",g.S+9+size*.5,-179],
      ["E",g.E-9-size*.5,g.B-35],["J",g.J-8-size*.5,g.B-35],["B",20,g.B+8+size*.5],["M",g.M+8+size*.5,g.B-12]
    ])sign(x,y,size,[["loc",label]]);
    if(k>.72)ink(c,"NORTH RAMP",g.A+52,north.v+6,Math.min(9.5,10/k),"#e5eef6");
  }
  // Keep aircraft tags off the painted intermediate limits, including
  // the stop on Bravo before the final turn onto Mike.
  if(k>1.05){
    boxes.push([g.M-20,g.B-6,4,12]);
    for(const y of rows){
      boxes.push([g.A-6,y-12,12,4]);
      for(const x of [g.L,g.K,g.N,g.E,g.J])boxes.push([x-12,y-6,4,12]);
      for(const x of [g.L,g.K,g.N])boxes.push([x-6,y+(y===g.C?8:-12),12,4]);
    }
    for(const x of crossings)boxes.push([x-6,g.B-12,12,4]);
  }
  for(const u of vertical)boxes.push([u+(u===r.u?r.hold:-r.hold)-3,g.V-6,6,12]);
  boxes.push([g.S-6,r.parallel+r.hold-3,12,6]);
  for(const t of p.connectors)boxes.push([t.x-6,t.y-3,12,6]);
  for(const y of rows)for(const u of vertical)for(const s of [-1,1])boxes.push([u+s*r.hold-3,y-6,6,12]);
  for(const x of crossings)for(const s of [-1,1])boxes.push([x-6,r.parallel+s*r.hold-3,12,6]);
}
export function drawMetro(c,p,k,exit){
  northPavement(c,p,k);
  // The priority runway has continuous markings across the intersection.
  const boxes=drawAirport(c,p,k,exit);
  northSigns(c,p,k,boxes);
  return boxes;
}

// At field scale, keep the grid of four runways visible behind the
// aircraft. Labels can use the open infield or a longer leader line.
export function runwayBounds(p,project){
  const areas=[[-r.end,r.parallel-11,r.end,r.parallel+11],
    [-p.half,p.y-p.width/2,p.half,p.y+p.width/2],
    ...vertical.map(x=>[x-9,r.top,x+9,r.bottom])];
  return areas.map(([u,v,maxU,maxV])=>{
    const [x,y]=project({u,v}),[right,end]=project({u:maxU,v:maxV});
    return {x,y,w:right-x,h:end-y};
  });
}

// A dotted, acknowledged route is distinct from the yellow paint. Never
// extend it through the end of a clearance or over a runway hold bar.
export function drawClearance(c,w,project,k,diagram=false){
  if(k<(diagram?.18:.42))return;
  const points=clearedPath(w);
  if(points.length<2)return;
  const projected=points.map(project);
  const [x,y]=projected.at(-1);
  c.save();c.lineCap="round";c.lineJoin="round";
  const small=k<.42;
  line(c,projected,"#082331b0",small?3.2:4.2);
  line(c,projected,"#9de5ff",small?1.8:2.2,small?[3,3]:[5,5]);
  dot(c,x,y,small?2.4:3.6,"#102532","#9de5ff",small?1.3:1.8);
  c.restore();
}

// The physical location signs become less than a pixel high on the
// smallest airport diagrams. Use horizontal taxiway IDs in screen space.
// Keep them off the junctions, aircraft and end labels. No selected route
// is exposed before the student's readback.
export function taxiLabels(c,{W,H,avoid},project,k,overlap){
  if(k<.18||k>.43)return;
  const size=k<.246?11:13,d=size/2,margin=d+2;
  const add=(id,u,v,xoff=0,yoff=0)=>{
    const [cx,cy]=project({u,v});
    const x=Math.round(cx+xoff-d),y=Math.round(cy+yoff-d);
    const b={x,y,w:size,h:size};
    if(x<1||y<1||x+size>=W||y+size>=H||avoid.some(o=>overlap(o,b)))return;
    box(c,x,y,size,size,"#08131afa",1.6);
    c.strokeStyle="#f4c557c0";c.lineWidth=.76;
    c.beginPath();c.roundRect(x+.45,y+.45,size-.9,size-.9,1.4);c.stroke();
    ink(c,id,x+d,y+d+.3,size-1.4,yellow,"center",'"IBM Plex Mono",monospace',600);
    avoid.push(b);
  };
  const mid=(g.C+g.D)/2;
  add("A",g.A,mid,-margin);
  add("C",g.L+29,g.C,0,-margin);
  add("D",g.A+40,g.D,0,margin);
  for(const id of ["L","K","N"])add(id,g[id],mid);
  for(const id of ["E","J"])add(id,g[id],g.D+37);
  add("B",(g.J+g.M)/2,g.B,0,-margin);
  add("M",g.M,g.B,margin,-margin);
}

// Small runway-end tags stay horizontal at airport scale. Honor the
// actual footprint of the map controls, aircraft and neighboring tags.
export function stripLabels(c,{W,H,avoid},project,k,compact,overlap){
  if(k<.175||k>1.4)return;
  const size=compact?10.3:11.5;
  const place=(id,u,v,side)=>{
    const [x,y]=project({u,v});
    if(x<0||y<0||x>W||y>H)return;
    const w=id.length*size*.65+9,h=size+6;
    const cx=x+side*(w/2+5),cy=y+(id.startsWith("5")?1:-1)*(h/2+4);
    const opts=side?[[cx,y],[x,y+h+3],[x,y-h-3]]:[[x,cy],[x+w*.81,y],[x-w*.81,y]];
    for(const [px,py] of opts){
      const b={x:Math.round(px-w/2),y:Math.round(py-h/2),w,h};
      if(b.x<3||b.y<3||b.x+w>W-3||b.y+h>H-3||avoid.some(o=>overlap(o,b,2)))continue;
      box(c,b.x,b.y,w,h,"#0c1a26fa",3.5);
      ink(c,id,b.x+w/2,b.y+h/2+.15,size,"#eff5ff");
      avoid.push(b);return;
    }
  };
  place("32L",264,-42,1);place("32R",r.end,r.parallel,1);
  place("5L",r.u,r.bottom,0);place("5R",r.east,r.bottom,0);
  if(k>.35){
    place("23R",r.u,r.top,0);place("23L",r.east,r.top,0);
    place("14R",-264,-42,-1);place("14L",-r.end,r.parallel,-1);
  }
}
