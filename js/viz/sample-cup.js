// Sump sample cutaway for both the walk-around and the decision cards.
import { many,box,path,dot,gold,blue } from "./plot.js?v=c7741bf882";
import { metal,steel as faint,shadow as dark } from "./drafting.js?v=c7741bf882";
export function sampleCup(full,fault,sediment){
  const fluid=full?path("M92 60H188L181 133Q140 143 99 133Z",blue,1.3,"#316a9d")+
    path("M92 60Q140 68 188 60M100 126L96 67",blue)+
    (fault?(sediment?many(18,i=>dot(108+(31*i)%66,127-(7*i)%15,2.5,"#182431")):
      path("M98 115Q142 121 182 115L181 133Q140 143 99 133Z","#d7ebff",1.3,"#b8d2e0")+
      dot(158,110,4,"#b8d2e0","#eef8ff",1)+dot(112,107,3,"#b8d2e0","#eef8ff",1)):""):"";
  return path("M43 13H237M57 20H223M87 12L98 20M187 13L198 20",faint)+
   box(123,13,34,12,dark,metal,4)+box(131,24,18,7,dark,metal,1)+path("M140 34V72",faint,2)+
   path("M90 42L97 135Q140 147 183 135L190 42",metal,1.8,"#d8eaff0c")+fluid+
   box(85,39,110,7,dark,metal,2)+many(6,i=>path(`M${176+i} ${119-12*i}h${i%2?6:11}`,"#bed4ea",1.2))+
   path("M102 50L108 121",metal,1.2)+(!full?path("M207 80V45l-6 7m6-7 6 7",gold,2):"");
}
