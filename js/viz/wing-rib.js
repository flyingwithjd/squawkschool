// Shared wing section. Both illustrations use the same clean contour.
import {bg,many,dot,line,path} from "./plot.js?v=9607af86fd";
import {steel,metal,edge,shadow} from "./drafting.js?v=9607af86fd";
const skin="M338 81C282 71 216 60 159 62C99 64 60 86 60 111C60 142 133 150 207 145L338 135";
export const edgeSkin="M157 62C99 64 60 86 60 111C60 133 95 142 141 145";
export const wingRib=path(skin+"Z",metal,2,"#1f354b")+
  path("M333 86C249 72 173 59 114 75L102 83L99 131C133 143 173 144 213 140L333 131Z",steel,1,"#162537")+
  many(3,i=>dot(149+i*68,107,27-i*3,shadow,edge,3.5)+dot(149+i*68,107,23-i*3,bg,steel,1.4))+
  many(14,i=>dot(108+i*17,76-Math.sin(i*.27)*6+i*.28,1.15,steel)+dot(108+i*17,135+Math.sin(i*.33)*3-i*.15,1.15,steel))+
  many(4,i=>line(315+i*7,86+i,315+i*7,132,edge,.8));
