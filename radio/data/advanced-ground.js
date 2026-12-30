import {practice,item} from "./practice-kit.js?v=ffd57e6a41";

const ground=(config,script)=>practice({station:"ground",airportId:"KSQI",levels:["hard"],topic:"Taxi",
  ref:"AIM 4-3-18 · JO 7110.65 3-7-2",established:true,...config},script);
const blocked=["cleared for takeoff","line up","rolling","taking the runway","entering"];
const route=(taxiways,rest)=>({taxiways:[...taxiways],taxiCritical:true,forbid:blocked,...rest});
const initial=(runway,via,holdShort)=>route(via,{runway,runwayCritical:true,holdShort});
const cross=(crossRunway,crossAt,via,next)=>route(via,{crossRunway,crossAt,...next});
const coach="Write down the runway, taxiways in order and where to stop. If you’re unsure, stay put and ask Ground for progressive taxi.";
const tower="contact Tower 118.1";
const transfer=reply=>reply("At the hold line, acknowledge the handoff. Stay clear of the runway.",
  "Tower 118.1",{freq:"118.1",freqCritical:true,forbid:[...blocked,"cross","crossing"]},{
    goal:"Stopped at the departure runway. Copy the new frequency."
  });

export const advancedGround=[
  ground({id:"west-ramp",title:"Four crossings to the cargo ramp",start:"west_ramp",established:false,
    find:"hard expert long progressive taxi multiple crossings hold short west ramp Quebec Uniform Romeo Victor Zulu cargo reposition",
    why:"Trace the route down the west edge and east on Zulu. You’ll cross two parallels followed by two perpendicular runways. Each clearance ends at a new limit. Stop and ask for progressive taxi if you lose the route."},
    ({call,reply})=>{
      call("You’re on the west ramp. Ask International Ground for taxi to the Zulu cargo ramp.",
        "at the west ramp, request taxi to the Zulu ramp",
        {keywords:[item("West ramp","west ramp|west apron"),item("Taxi request","request taxi|requesting taxi|taxi to|taxi for|like to taxi"),item("Destination","zulu ramp|cargo|z ramp")],
          forbid:[...blocked,"ready for departure","from the cargo","from the zulu","to the west ramp"]},{
          goal:"Move the airplane from the west ramp to the Zulu ramp.",
          answer:"International Ground, taxi to the Zulu ramp via Quebec, Uniform, hold short of Runway 28C"
        });
      reply("Read back the first two taxiways and your stopping point, or request progressive taxi.",
        "ramp via Quebec Uniform, hold short of Runway 28C",route("QU",{holdShort:"28C"}),{
          path:["west_quebec","quebec_uniform","hs_28c_u"],goal:"First limit on the west side.",coach,
          answer:"cross Runway 28C at Uniform, taxi via Romeo, Victor, hold short of Runway 28L"
        });
      reply("Confirm the crossing, the turn onto Romeo and the next taxiway and hold.",
        "cross Runway 28C at Uniform, via Romeo Victor, hold short of Runway 28L",cross("28C","U","RV",{holdShort:"28L"}),{
          path:["cross_28c_u","clear_28c_u","uniform_romeo","romeo_victor","hs_28l_v"],goal:"Cross one parallel. Stay short of the next.",
          answer:"cross Runway 28L at Victor, taxi via Zulu, hold short of Runway 19R"
        });
      reply("Read back the next crossing and where to stop on Zulu. Check the change in runway numbers.",
        "cross Runway 28L at Victor, via Zulu, hold short of Runway 19R",cross("28L","V","Z",{holdShort:"19R"}),{
          path:["cross_28l_v","clear_28l_v","victor_zulu","hs_19r_z"],goal:"Turn left on Zulu after crossing.",
          answer:"cross Runway 19R at Zulu, taxi via Zulu, hold short of Runway 19L"
        });
      reply("Confirm which runway you may cross and which one you must stop short of.",
        "cross Runway 19R at Zulu, via Zulu, hold short of Runway 19L",cross("19R","Z","Z",{holdShort:"19L"}),{
          path:["cross_19r_z","clear_19r_z","hs_19l_z"],goal:"Stay on Zulu between the parallels.",
          answer:"cross Runway 19L at Zulu, taxi to the ramp via Zulu"
        });
      reply("Confirm the last crossing and the route to the ramp.",
        "cross Runway 19L at Zulu, ramp via Zulu",cross("19L","Z","Z",{forbid:[...blocked,"west ramp","fbo","terminal"]}),{
          path:["cross_19l_z","clear_z","cargo_in","cargo"],goal:"Continue to the cargo ramp on Zulu."
        });
    }),
  ground({id:"taxiway-limit",title:"Stop before Charlie",start:"ramp",levels:["medium","hard"],
    find:"ground hold short taxiway Charlie on Bravo taxiway limit runway center resume progressive taxi amended instructions",
    why:"A hold can be at a taxiway. Read back its letter and stop before the intersection. Listen for the new route before continuing, even if the junction looks clear."},
    ({hear,reply})=>{
      hear("Ground has your departure request. Listen for a restriction on the way to the runway.",
        "Runway 28R, taxi via Bravo, hold short of Charlie");
      reply("Read back your departure runway, route and the point on Bravo where you’ll stop.",
        "Runway 28R via Bravo, hold short of Charlie",route("B",{runway:"28R",runwayCritical:true,holdTaxiway:"Charlie"}),{
          path:["ramp_edge","twy_b_w","twy_b_f","before_c"],goal:"Stop before the intersection on Bravo.",
          answer:"Runway 28R, taxi via Bravo, Mike",
          coach:"Listen for the difference between a taxiway name and a runway number with a side."
        });
      reply("You’ve stopped. Ground has a new route. Read it back or request progressive taxi.",
        "Runway 28R via Bravo Mike",route("BM",{runway:"28R",runwayCritical:true,forbid:[...blocked,"cross","hold short of charlie"]}),{
          path:["twy_b_c","twy_b_m","hs_28r"],goal:"Taxi to the departure hold line.",coach,answer:tower
        });
      transfer(reply);
    }),
  ground({id:"yankee-tango",title:"Three taxiways to a runway crossing",start:"ramp",runways:{crosswindBank:true},
    find:"expert hard long taxi readback multiple taxiways bravo yankee tango progressive taxi instructions hold short parallel runway crossing",
    why:"Trace Bravo west, Yankee toward the thresholds and Tango toward both runways. The assigned departure runway is beyond the first hold. Wait for a crossing clearance and read it back before continuing."},
    ({hear,reply})=>{
      hear("You’ve requested taxi from the FBO. Listen for the departure runway, three taxiways and a separate hold.",
        "Runway 19R, taxi via Bravo, Yankee, Tango, hold short of Runway 19L");
      reply("Read back the route and first limit, or ask Ground for progressive taxi.",
        "Runway 19R via Bravo Yankee Tango, hold short of Runway 19L",initial("19R","BYT","19L"),{
          goal:"FBO to the far parallel. Stop at each limit.",coach,
          path:["ramp_edge","twy_b_w","twy_b_whiskey","bravo_west","bravo_bend","twy_y_t","hs_19l_t"],
          answer:"cross Runway 19L at Tango, Runway 19R, taxi via Tango"
        });
      reply("Confirm the runway you may cross, the intersection and the route to your departure runway.",
        "cross Runway 19L at Tango, Runway 19R via Tango",cross("19L","T","T",{destination:"19R"}),{
          path:["cross_19l_t","twy_n_t","hs_19r_t"],answer:tower,
          goal:"Cross only the first runway. Stop at the far parallel."
        });
      transfer(reply);
    }),
  ground({id:"parallel-taxi",title:"Two crossings to the far parallel",start:"ramp",
    find:"expert hard long progressive taxi route hold short of center crossing parallel runways bravo charlie alfa delta sierra mike",
    why:"Ground issues the route in stages. Read back each explicit runway crossing and the next limit. Runway Right, Center and Left are three different surfaces, even when they share the same number."},
    ({hear,reply})=>{
      hear("You’ve called from the FBO. Your departure runway is beyond two active parallels.",
        "Runway 28L, taxi via Bravo, Charlie, hold short of Runway 28R");
      reply("Read back the destination, taxiways and first hold. You can also request progressive taxi.",
        "Runway 28L via Bravo Charlie, hold short of Runway 28R",initial("28L","BC","28R"),{
          goal:"Get to the far parallel. Your first limit is on Charlie.",coach,
          path:["ramp_edge","twy_b_w","twy_b_f","twy_b_c","hs_28r_c"],
          answer:"cross Runway 28R at Charlie, taxi via Alfa, Delta, hold short of Runway 28C"
        });
      reply("Read back the crossing, taxiways and the new limit.",
        "cross Runway 28R at Charlie, taxi via Alfa Delta, hold short of Runway 28C",
        cross("28R","C","AD",{holdShort:"28C"}),{
          path:["rwy_28r_c","clear_c_s","taxi_c_a","twy_a_d","hs_28c_d"],
          answer:"cross Runway 28C at Delta, Runway 28L, taxi via Sierra, Mike",
          goal:"Check the next runway and intersection. You still have a hold ahead."
        });
      reply("Read back the new crossing, destination and route. Stop short of the departure runway.",
        "cross Runway 28C at Delta, Runway 28L via Sierra Mike",cross("28C","D","SM",{destination:"28L"}),{
          path:["cross_28c","twy_s_d","twy_s_k","twy_s_east","twy_s_m","hs_28l"],answer:tower,
          goal:"Full length for departure. Stay off the last runway."
        });
      transfer(reply);
    }),
  ground({id:"taxi-in-crossings",title:"Across the airport to the FBO",start:"clear_l",
    find:"landing multiple crossings ramp FBO progressive taxi long ground instructions sierra delta alpha foxtrot bravo hold short",
    why:"After landing you may still have active runways between you and parking. An instruction to taxi to the ramp never substitutes for an explicit runway crossing clearance."},
    ({hear,reply})=>{
      hear("You cleared Runway 19L on Lima and asked Ground for the FBO. Listen for the first limit.",
        "taxi via Sierra, Delta, hold short of Runway 28C");
      reply("Confirm the taxiways and the limit. If you can’t picture the route, ask for progressive taxi.",
        "taxi via Sierra Delta, hold short of Runway 28C",route("SD",{holdShort:"28C"}),{
          goal:"Taxi to the FBO after landing.",coach,
          path:["lima_sierra","sierra_golf","sierra_delta","hs_28c_south"],
          answer:"cross Runway 28C at Delta, taxi via Alfa, Foxtrot, hold short of Runway 28R"
        });
      reply("Confirm the crossing at Delta, the route after the crossing and where you’ll stop.",
        "cross Runway 28C at Delta, taxi via Alfa Foxtrot, hold short of Runway 28R",cross("28C","D","AF",{holdShort:"28R"}),{
          path:["cross_28c_north","alpha_delta","alpha_charlie","alpha_foxtrot","hs_28r_south"],
          answer:"cross Runway 28R at Foxtrot, taxi to the FBO via Bravo",goal:"Continue toward parking. A second runway is still ahead."
        });
      reply("Confirm the last crossing and route to parking.",
        "cross Runway 28R at Foxtrot, FBO via Bravo",cross("28R","F","B",{
          keywords:[item("Parking","FBO|f b o|ramp|parking")]}),{
          path:["cross_28r_north","clear_f","twy_b_f","twy_b_w","ramp_edge","ramp"],goal:"Last crossing, then park at the FBO."
        });
    }),
];
