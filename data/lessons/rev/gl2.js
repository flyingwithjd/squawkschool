// Question revisions for gl2. Format: ./apply.js
export default {
  "gl2x-11": { q: "You’ve held for 15 minutes on a hot day with the engine idling. The oil temperature still looks normal. Why could the cylinders be getting too hot?",
    a: "Little air flows through the cowling at rest",
    x: { "Idling makes more heat than climbing does": "High power makes more heat than idle. The problem on the ground is that little cooling air passes over the cylinders to carry heat away.",
         "The oil pump stops circulating oil at idle": "The pump keeps circulating oil at idle. Cylinders can overheat on the ground because so little air moves through the cowling." },
    why: "An air-cooled engine depends on airflow through the cowling. On the ground much less air flows, and a long ground run can overheat the cylinders well before the oil temperature rises. Face into the wind and keep ground time short.",
    src: "AFH 2 · PHAK 7",
    sit: ["You expect a 20-minute ground delay on a hot afternoon. What would help protect an air-cooled engine while you wait?", "Avoid a long ground run if you can, for example by delaying your start. While running, face into the wind and watch cylinder head temperature if the airplane shows it. Oil temperature can lag behind."] },
  "gl2c-109": { q: "The installed standby attitude indicator in a Nav III 172S with a GFC 700 works intermittently. What does its row in the Kinds of Operations Equipment List tell you?",
    a: "The minimum count listed for each kind of flight",
    x: { "Every flight on which the instrument may be deferred": "A zero in the VFR columns settles only that list. Section 6 marks the installed indicator as required, so it can’t be deferred under §91.213(d).",
         "How many days you have to repair the instrument": "The columns give minimum counts for day and night VFR and IFR. They don’t set repair deadlines." },
    why: "The KOEL lists the minimum number required for each kind of operation. Here it’s one for IFR and zero for VFR. Section 6 separately lists the installed instrument as required (34-02-R), which prevents deferral under §91.213(d)." },
};
