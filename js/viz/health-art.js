// Shared details for the ground lesson and its two-step case sketches.
import {path,line,box,label,group,dot,many,gold,ink,blue,dim,red} from "./plot.js?v=9607af86fd";
import {shadow,metal,steel,edge} from "./drafting.js?v=9607af86fd";

export function medicinePack(known=true){
  const carton=path("M17 16L31 8H99L87 16Z",metal,1,"#29445d")+
    path("M17 16H87V96H17Z",steel,1,"#1b3045")+
    path("M87 16L99 8V87L87 96Z",steel,1,shadow)+path("M88 30L99 22V38L88 46Z",steel,.7,"#695134")+
    box(17,30,70,16,"#785732",gold,0)+path("M32 32V44M26 38H38",ink,3)+
    many(4,i=>line(47,34+i*3,81-i%2*5,34+i*3,ink,1))+
    many(8,i=>line(25,56+i*4,76-i%3*6,56+i*4,steel,1))+
    box(21,51,58,14,known?"#ffcd691c":"#153654",gold,2);
  const pack=group(box(-28,-19,56,38,"#213a55",metal,3)+many(6,i=>{
    const x=-18+i%3*18,y=-9+Math.floor(i/3)*18;
    return dot(x,y,7,shadow,edge,1)+dot(x-1,y-1,5.25,"#7797b7",metal,1)+line(x-4,y+2,x+2,y-4,shadow,.7);
  }),70,92,-12);
  return carton+pack;
}
export function packageArt(ingredient,known,prompt="Interval",value="4–6 hours"){
  return medicinePack(known)+path("M79 51L121 25M79 65L121 82",gold,1)+
    box(121,12,224,90,shadow,edge,5)+label(135,34,"Active ingredient",dim,"start",14)+
    label(135,55,ingredient,gold,"start",17)+line(135,67,330,67,edge,.9)+
    label(135,88,prompt,dim,"start",14)+label(330,88,value,ink,"end",15);
}

export function boat(){
  return group(path("M-25 -7L25 -9 16 0H-20Z",metal,1,"#25445e")+
    path("M-13 -8V-18H3L10 -9M-18 -18H6M-5 -9V-17M-2 -19V-33",metal,1)+
    path("M-1 -32L12 -31V-22L-1 -23Z",red,.8,"#a34335")+
    path("M-1 -32L12 -22M-22 -4L20 -6",ink,1.6)+
    path("M-24 -8H-28V5H-21V0M-30 1H-23",steel,1.1),58,122);
}
export function diver(){
  const fin=path("M-10 -1L-26 1 -39 -7 -44 -6 -42 -1 -29 6 -12 7Z",steel,1,shadow)+
    path("M-41 -6L-51 -17 -56 -12 -44 -1Z",blue,1,"#264659")+path("M-43 -4L-52 -12",metal,.7);
  return group(group(fin,0,1,-15,.93)+fin+
    path("M-16 -5L2 -7Q12 -6 13 4L-9 8 -17 5Z",metal,1,shadow)+
    box(-22,-11,28,8,"#365169",metal,4)+path("M-17 -11V-4M-3 -11V-4M4 -8Q17 -13 19 -4",dim,1.15)+
    dot(16,-2,7,shadow,steel,1)+path("M16 -6L23 -5V-1H16Z",blue,1,"#305677")+
    path("M20 2Q25 10 15 9L6 7 -7 2M22 1H24",gold,1.1)+
    path("M1 1L13 11 30 8",metal,4)+path("M0 1L13 11 26 9",shadow,2.5)+dot(30,8,2,gold),
    78,184,-16,.94)+many(6,i=>dot(102+2*Math.sin(i*3.5),174-i*6,1+(i%3)*.45,"none",blue,.86));
}
