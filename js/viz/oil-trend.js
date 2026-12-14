// Teaching traces. C172S 172SIM (rev 5) and 172SPHBUS-04, sections 2, 3
// and 7. Only markings and limits are handbook values. The elapsed time,
// changing readings and response to cooling are illustrative.
const cruise={rpm:2400,ff:8.5,op:70,ot:190,cht:360,egt:.60,vac:5};
export const scenes={
  cruise:{
    name:"Cruise", end:cruise,
    title:"Steady cruise",note:"Read oil pressure and temperature together. Now try the two oil warnings. Watch what changes after pressure starts to fall."
  },
  climb:{
    name:"Slow climb",end:{rpm:2500,ff:11.5,op:66,ot:238,cht:470,egt:.45,vac:5},
    title:"High power, little cooling air",
    note:"Oil temperature is climbing toward the red line. If terrain permits, more airspeed helps cooling. Check the handbook for power and mixture.",
    after:{rpm:2450,ff:12,op:70,ot:205,cht:390,egt:.4,vac:5},
    action:"Show improved cooling",result:"More airflow",follow:"The cylinder heads cool faster than the oil. The G1000 view shows both indications. Watch for a sustained improvement."
  },
  sender:{
    name:"Oil warning A",end:{...cruise,op:15},
    title:"Low pressure, steady temperature",
    note:"Confirm the indication and follow the low oil pressure checklist. In this example, land at the nearest airport. A sender or relief valve fault is possible. Treat the warning as real."
  },
  lowoil:{
    name:"Oil warning B",end:{...cruise,rpm:2350,op:0,ot:247,cht:410},
    title:"Pressure lost, temperature rising",
    note:"Engine failure may be imminent. Reduce power immediately, select a suitable forced landing site and use only the power needed to reach it."
  },
  cooler:{
    name:"Hot oil",end:{...cruise,op:60,ot:246,cht:380},
    title:"Temperature past the red line",
    note:"The pressure is in the green, but oil is past its limit. Follow the aircraft checklist. Low oil, a blocked line, a cooler problem or an indication fault could be involved."
  },
  descent:{
    name:"Fast descent",end:{rpm:1600,ff:3,op:55,ot:170,cht:230,egt:.3,vac:4.6},
    title:"Low power, more airflow",
    note:"In the G1000 view, notice how cylinder head temperature changes before oil temperature. Plan the descent and follow the engine maker’s cooling guidance."
  },
  static:{
    name:"Static RPM",start:{...cruise,rpm:1000,ff:2.2,op:60,cht:300,egt:.24,vac:4.2},
    end:{...cruise,rpm:2350,ff:14,op:72,cht:340,egt:.4,vac:5.2},
    title:"Full throttle, airplane stationary",
    note:"2,350 RPM is within the 2,300–2,400 static range for this example. The maximum engine speed of 2,700 RPM is a different limit."
  }
};

// Use a deterministic history for each case. A switch between scenarios
// starts a new trace rather than carrying a previous failure into the next.
export function sample(scene,after,t){
  const a=after?scene.end:scene.start||cruise;
  const b=after?scene.after:scene.end;
  const v={};
  for(const key of Object.keys(a)){
    const delay=key==="ot" ? .32 : .08;
    const x=Math.max(0,Math.min(1,(t-delay)/(1-delay)));
    const f=key==="ot"?x*x*(3-2*x):1-(1-x)**(key==="cht"?3:5);
    v[key]=a[key]+(b[key]-a[key])*f;
  }
  return v;
}
