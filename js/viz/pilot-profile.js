// Right-facing profile, origin at the ear canal. Use the same landmarks
// for equipment and the enlarged ear and sinus views.
import {group,path,line,dot,box,many,ink,dim,blue,gold} from "./plot.js?v=ca0d48736e";
import {edge,steel,shadow,metal} from "./drafting.js?v=ca0d48736e";

const face="#213449",light="#344d66";
const skull=path("M-28 15C-41 4 -49 -16 -41 -42C-33 -67 -1 -71 20 -60Q39 -51 38 -28L35 -19Q37 -13 48 1Q49 4 43 5L38 6L37 12L34 15L37 18L35 22L33 24L34 30Q34 36 26 37L10 36L7 57L-31 41Q-24 28 -28 15Z",metal,1.55,face)+
  path("M-28 13Q-32 32 -34 42L-6 61L8 54L10 36Q-8 29 -14 12Z","none",0,"#16283d")+
  path("M27 -50Q34 -44 35 -30L28 -28L14 -26L7 -38ZM32 -12L41 1L33 4L24 3L15 -4ZM15 7L34 10L33 15L27 16Z","none",0,light)+
  path("M13 -21Q24 -28 34 -23M17 -15L29 -17L33 -14M22 -11L30 -11 M30 2L38 5M26 14L35 15M30 19L36 18M30 24L33 24",steel,1.05)+
  dot(28,-15,2.1,metal)+dot(29,-15,1.2,shadow)+
  path("M4 19Q7 31 18 34L25 36M-15 9Q-19 20 1 45M-25 14L-28 38M10 36L7 53M-14 18L-12 29L-3 45",edge,1)+
  path("M-28 15L-31 40M10 36L8 49M-18 10Q-15 23 10 36",metal,1.1);
const hair=path("M-29 14Q-45 0 -46 -16L-47 -32Q-44 -51 -34 -57L-36 -61L-21 -63Q-7 -72 8 -65L19 -64L30 -56L28 -52L18 -48L5 -48L9 -34L0 -23L2 -9L-4 -9Q-13 -17 -17 -4L-19 10Z",steel,1.12,"#152338")+
  path("M-37 -35Q-32 -54 -14 -55L13 -53M-41 -29Q-27 -52 -3 -49M-37 -13L-32 -4M-29 3L-27 8",edge,.84);
const tiedHair=path("M-38 -24Q-58 -39 -68 -25Q-81 -14 -69 0Q-55 12 -39 -4Z",steel,1.25,"#162439")+
  path("M-62 -28Q-70 -20 -59 -7M-67 -16Q-64 -5 -54 -5",edge,1)+
  path("M-47 -26L-42 -8",gold,3)+
  path("M-29 13Q-51 -2 -47 -30C-41 -67 11 -82 32 -55Q30 -41 13 -39Q9 -34 4 -24L1 -3L-8 -7L-21 13Z",steel,1.3,"#16263b")+
  path("M23 -57Q-10 -59 -41 -26M30 -53Q-1 -51 -34 -17M7 -60Q-18 -57 -36 -38M-40 -17L-29 -6L-16 -2",edge,1.1);
const glasses=path("M11 -19L37 -21Q40 -15 37 -9L33 -6L20 -9L14 -13Z",metal,1.45,"#80c6fd28")+
  path("M-4 -15L14 -18M38 -17L41 -14M18 -17L22 -12",metal,1.5);
const ear=path("M-4 -9Q-16 -19 -17 -4Q-15 8 -8 10Q-3 11 -4 5",metal,1.3,face)+
  path("M-13 1Q-16 -10 -10 -8L-6 -5L-10 -4L-6 2L-9 6",steel,1);
const jacket=path("M-69 85Q-65 56 -43 52L-34 37L5 53L13 46L25 61Q44 65 48 85Z",metal,1.4,"#132339")+
  path("M-31 42L-41 52L-4 82L6 54M7 55L22 75L22 60M-31 55Q-53 56 -57 79M-5 55L-3 72M13 69L18 83M36 72L42 84",steel,1)+
  path("M-41 51L5 85H-15L-53 56Z",dim,1,"#3c5061")+
  path("M-49 55L-11 84M-43 54L-2 84",gold,1.2);
const phones=path("M-18 -19Q-22 -53 -10 -68Q-7 -71 -2 -67Q-10 -53 -7 -21Z",dim,1.6,shadow)+
  path("M-18 -22L-19 -44M-12 -43L-10 -22",steel,2)+
  box(-25,-24,31,50,shadow,metal,14)+box(-21,-20,23,42,light,edge,9)+box(-17,-17,15,34,"#172b3b",steel,7)+
  dot(-5,10,4,edge,ink)+path("M-2 10Q15 26 38 19",shadow,4)+path("M-2 10Q15 26 38 19",metal,1.85)+
  group(box(-7,-3.5,15,7,shadow,steel,3),42,18,-12)+path("M-20 21Q-33 40 -33 54",dim,1.2);
const mask=path("M7 0L38 -10L55 12Q58 22 51 27L28 29L14 17Z",metal,1.5,"#2b5859")+
  path("M28 29L17 15L37 -8M29 24L38 26M39 -7L50 9",blue,1.05)+dot(43,15,9,shadow,blue,1.3)+
  path("M38 12H48M37 15H49M38 18H48",steel,1)+
  path("M-26 3L6 0L21 11L18 15L5 5L-26 8Z",dim,1,shadow)+
  path("M43 26C47 50 61 43 53 85",shadow,10)+path("M43 26C47 50 61 43 53 85",blue,7)+
  path("M43 26C47 50 61 43 53 85","#355b75",6)+
  many(8,i=>{const t=i/8,v=1-t,x=v**3*43+3*v*v*t*47+3*v*t*t*61+t**3*53,y=v**3*26+3*v*v*t*50+3*v*t*t*43+t**3*85;return line(x-3,y+1,x+3,y-1,blue,1.1)});
export const profile=(x,y,z=1,{headset=false,oxygen=false,coat=true,tied=false,specs=false}={})=>
  group(skull+(tied?tiedHair:hair)+ear+(specs?glasses:"")+(coat?jacket:"")+(headset?phones:"")+(oxygen?mask:""),x+9*z,y,0,z);
