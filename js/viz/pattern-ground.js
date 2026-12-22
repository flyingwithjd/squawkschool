// North-up landmarks for the CTAF map and the moving pattern. A course
// reversal changes the flight path. The river stays south of the runway.
export const creek="M-92 340Q-7 311 5 278C-10 211 47 254 55 206S100 186 157 164Q196 145 236 173T310 169L367 155Q415 140 467 208T605 197";
export const townRoad="M82 -247L203 -123 198 -10 217 8H280L476 178";
export const accessRoad="M228 8L260 16 263 68H201V75";

// Paint once, below the moving tags and profile. The runway gets a separate
// small texture so its numbers stay crisp in the long overflight view.
export function countryside(T,length){
  const sheet=document.createElement("canvas"),n=768;
  sheet.width=sheet.height=n;
  const g=sheet.getContext("2d");
  g.translate(n/2,n/2);
  g.scale(n/720,n/720);
  g.translate(-180,-134);
  const stroke=(d,c,w)=>{
    g.strokeStyle=c; g.lineWidth=w; g.stroke(new Path2D(d));
  };
  const ribbon=(d,a,b,w)=>{
    stroke(d,a,w+1.6);stroke(d,b,w);
  };
  const contour=new Path2D("M-72 -19C-60 -26 -23 -33 -28 -53Q-27 -70 12 -51Q40 -33 57 -28T79 3Q68 32 37 32C24 30 26 65 -8 57L-35 51Q-41 45 -61 40Q-100 19 -72 -19Z");
  const ridge=(x,y,a,r)=>{
    g.save();
    g.translate(x,y); g.rotate(a); g.scale(r,r);
    for(let k=0;k<6;k++){
      g.fillStyle="#59847d0c"; g.strokeStyle="#497087";g.lineWidth=1.8;g.fill(contour);g.stroke(contour);g.scale(.8,.8);
    }
    g.restore();
  };
  for(const site of [[10,37,.48,.68],[325,227,-.5,.88],[443,-73,.75,1.92],[-64,188,.32,.91],
    [60,348,-.48,1.4],[226,-91,1.24,1.18],[261,415,.28,1.56]])ridge(...site);
  ribbon(creek,"#6596b6","#245078",4.7);
  ribbon(townRoad,"#708496","#1b3249",2);
  ribbon(accessRoad,"#708496","#1b3249",1.4);
  g.save();
  g.translate(280,8);g.rotate(.08);
  for(let i=-3;i<=3;i++)for(let j=-2;j<2;j++){
    if(Math.abs(i)+Math.abs(j)>4||j>0&&i<1)continue;
    g.fillStyle=j%2?"#52647a":"#40576a";
    g.fillRect(7*i,6*j+1,5,4);
  }
  g.restore();
  const fade=g.createRadialGradient(180,134,125,180,134,356);
  fade.addColorStop(0,"#fff");fade.addColorStop(1,"#fff0");
  g.globalCompositeOperation="destination-in";g.fillStyle=fade;g.fillRect(-180,-226,720,720);
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
  const terrain=new T.Mesh(new T.PlaneGeometry(720*length/172,720*1.28),
    new T.MeshBasicMaterial({map,transparent:true,opacity:.4,depthWrite:false,toneMapped:false}));
  terrain.position.set(length/2,0,0);
  terrain.rotation.x=-Math.PI/2;
  terrain.renderOrder=-2;
  return terrain;
}
