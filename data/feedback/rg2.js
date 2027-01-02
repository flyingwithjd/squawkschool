import rev from "../lessons/rev/rg2.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "rg2-02": {
    "Deviate from Part 91 only with prior ATC approval": "Act immediately, deviating from Part 91 only as necessary. If you depart from an ATC instruction or clearance, notify ATC as soon as possible. For a clearance deviation, also obtain an amended clearance.",
    "Deviate from a clearance but follow every Part 91 rule": "A clearance is just one part of the problem. An emergency descent might also require going below a minimum altitude. Section 91.3 lets the PIC deviate from any Part 91 rule only as far as the emergency requires."
  },
  "rg2-03": {
    "Kept with the logbooks in the baggage area": "Maintenance logbooks document past work and usually stay on the ground. The airworthiness certificate goes on display at the cabin or cockpit entrance where passengers or crew can read it.",
    "Filed inside the flight manual within easy reach": "You could reach the manual and still have to open it to find the certificate. Section 91.203 requires a visible display at the cabin or cockpit entrance, legible to passengers or crew."
  },
  "rg2-04": {
    "Use the domestic exemption because both airports are in the U.S.": "Check more than the two airport names. Who’s on the other end of the radio? Even on a domestic flight, planned international communications require FCC licensing for the aircraft station.",
    "Use the pilot’s radio permit in place of the station license": "A radio operator permit covers the person at the microphone. International communications also require the station itself to have FCC license coverage, individually or under a fleet license."
  },
  "rg2-05": {
    "Ownership and aircraft registration data": "Ownership helps you check the registration, the first R in ARROW. For O, find the limits you must follow in this airplane’s approved manual, markings and placards.",
    "Overhaul records and inspection dates": "The maintenance records tell you when the airplane was inspected. For O, try finding the flap speed limits. You’re looking for operating limitations in the approved manual, markings and placards."
  },
  "rg2-06": {
    "The registration certificate": "The owner usually keeps the maintenance logbooks on the ground. Look aboard the trainer for its effective registration or, where permitted, temporary registration authority. Check that it matches the airplane.",
    "The airworthiness certificate": "You should be able to read the airworthiness certificate at the cabin or cockpit entrance. The maintenance logs that document inspections and repairs can normally stay with the owner on the ground.",
    "Weight and balance data": "Use the trainer’s current empty weight and moment to check today’s loading. You normally have those figures with the airplane. Review inspection status in the maintenance logs before leaving them on the ground."
  },
  "rg2-07": {
    "At the start of May this year": "Starting the count with the inspection month cuts a month off. June was month one after the May signoff. Month twelve runs through May 31 this year. Check any applicable 100-hour limit separately.",
    "At the end of June this year": "June of this year would be month thirteen. The annual covers 12 calendar months after the inspection month, so a May 4 approval lasts through May 31 of the following year."
  },
  "rg2-08": {
    "An owner hires a CFI to teach in the owner’s airplane": "The owner supplied the airplane and paid the instructor to teach. Look for the provider who supplies both. Here the school furnishes the trainer for its paid lesson, bringing the 100-hour rule into play.",
    "A pilot rents a trainer alone for a local practice flight": "The renter pays to use the trainer alone. Nobody is giving a paid lesson or carrying another person for hire on that flight. The school providing both airplane and paid instruction triggers the 100-hour check."
  },
  "rg2-09": {
    "100 hours": "The three hours spent reaching the shop already count toward the next 100. Think of the next due time as 200 on this scale. At 103, you have 97 hours left.",
    "107 hours": "You used three of the ten hours allowed en route to inspection. The unused seven don’t carry over, and the three you flew count against the next interval. That leaves 100 − 3 = 97 hours."
  },
  "rg2-10": {
    "12 calendar months": "The usual annual inspection covers 12 calendar months. Look for a separate transponder test and inspection within 24 calendar months, even if you plan to fly VFR.",
    "100 hours": "The 100-hour rule counts time in service for certain operations. The transponder test uses calendar months. Even a trainer that barely flies needs a test within 24 calendar months before transponder use.",
    "36 calendar months": "A May test normally covers the rest of May and 24 more calendar months. By June two years later, you’re already overdue. Certain maintenance can require another test sooner."
  },
  "rg2-11": {
    "24 calendar months from the battery change": "A new battery tells you nothing about the crash sensor or the antenna signal. Find the last ELT inspection. The next one is due within 12 calendar months of that inspection.",
    "100 hours in service from installation": "Hours in service can tell you when a school trainer needs its next 100-hour inspection. The ELT has a separate 12-calendar-month interval, even if the airplane has flown very little.",
    "6 months from the last radio check": "Hearing a signal leaves other checks unfinished, including installation, battery corrosion and crash sensor operation. Use the last complete ELT inspection to count the 12 calendar months."
  },
  "rg2-12": {
    "Night VFR in controlled airspace": "The airspace fits, but the flight is still VFR after dark. Section 91.411 requires the 24-calendar-month checks when you fly an airplane under IFR in controlled airspace.",
    "VFR above 10,000 ft MSL": "That altitude can affect transponder requirements. For the altimeter and static system inspection, ask two questions. Are you flying IFR? Are you in controlled airspace? Both must apply."
  },
  "rg2m-01": {
    "The autopilot manufacturer’s quick reference card": "A quick card can help you find a button. For approved limits, match the installed autopilot to its flight manual supplement. The same unit can have different limits in another installation.",
    "The club’s checkout guide for that airplane": "The club can set checkout requirements. To find the approved limits for this installation, check the current flight manual and the supplement that matches the autopilot in front of you."
  },
  "rg2-13": {
    "The pilot maintains the aircraft between annuals. The owner decides whether today’s flight is safe.": "If the controls bind during preflight, you decide to stop. The owner or operator remains responsible for maintaining the airplane between annuals, even when different pilots rent it.",
    "The mechanic who signed the annual remains responsible for both decisions until the next inspection.": "An inspector signs for the condition found at inspection. Damage can happen the next day. The owner or operator must maintain airworthiness, and the PIC checks whether the airplane is safe today."
  },
  "rg2-14": {
    "Any emergency, even without a request": "An emergency can justify an immediate deviation to the extent necessary. The written report under §91.3 comes later, if the FAA requests it. Other notification duties may still apply.",
    "A request from the airport owner": "An airport owner may want to understand what happened. Section 91.3 ties your written report to a request from the FAA, and the report goes to the FAA.",
    "Any use of a priority landing clearance": "Report the deviation under §91.3 if the FAA asks. Emergency priority without a Subpart B deviation has a separate rule. If ATC requests that report, send it to the facility manager within 48 hours of the emergency."
  },
  "rg2-15": {
    "Continue to the destination if another pilot agrees": "Another pilot can help you assess landing options. You still have to discontinue the flight once the damage makes the airplane unairworthy. Plan a safe landing and get help as needed.",
    "Continue as long as the last annual is current": "An annual records the airplane’s condition at inspection. Structural damage changes that picture immediately. Discontinue the flight and work out how to land safely with the damage you have now.",
    "Wait for company dispatch to make the decision": "Dispatch can help find a suitable landing site. As PIC, you have the authority and duty to discontinue this flight. Start planning a safe landing without waiting for company approval."
  },
  "rg2-16": {
    "The standard airworthiness certificate": "The airworthiness certificate transfers with the airplane. Registration links the airplane to its owner, so the seller’s registration ends at transfer even if the printed date is years away.",
    "The current weight and balance report": "Changing owners leaves the airplane’s equipment and empty weight unchanged. The document tied to the seller is the registration. Verify new registration or valid temporary authority before flying."
  },
  "rg2-17": {
    "Wind components for your planned runway": "Runway wind matters for takeoff performance. To see what those bags do to the center of gravity, start with this airplane’s current weight and balance figures and include where you stow the bags.",
    "Wing loading in the model’s sales brochure": "Two airplanes of the same model can have different radios and empty weights. The brochure can’t tell you where your loaded center of gravity will fall. Start with this airplane’s current empty weight and moment."
  },
  "rg2-18": {
    "Airworthiness certificate": "The airworthiness certificate belongs at the cabin or cockpit entrance. The missing supplement belongs with the approved manual because it gives operating limits for the avionics installed in this airplane.",
    "Registration certificate": "Registration links an owner to the airplane. Even with a matching registration number, you still need the supplement that supplies the approved operating limits for this panel.",
    "Radio station license": "An FCC license addresses use of the radio station. The missing pages tell you how you may operate the installed equipment. Check the approved supplement under operating limitations."
  },
  "rg2-21": {
    "The FAA": "The FAA handles the registration R in ARROW. The other R concerns the radio station. Check the Federal Communications Commission’s rules to see when a station license is needed.",
    "The NTSB": "The NTSB investigates aviation accidents. For radio licensing, think of the agency that regulates communications. The FCC licenses aircraft stations and sets the conditions for domestic licensing by rule."
  },
  "rg2-22": {
    "March 12, 2033": "Seven years is right. Move March 12 to the last day of the issue month first. Seven years from March 31, 2026 lands on March 31, 2033.",
    "March 31, 2029": "That date uses the former three-year term. Keep the end-of-March calculation and use the current seven-year term for this initial registration. It expires March 31, 2033.",
    "March 12, 2029": "Start at month’s end, March 31, 2026. Three years would take you only to 2029. The current rule gives seven years, through March 31, 2033, unless registration ends earlier."
  },
  "rg2-23": {
    "Pitot pressure and the airspeed indicator": "Airspeed uses both pitot and static pressure. For this inspection, follow the static pressure to the altimeter and include the system that automatically reports pressure altitude.",
    "Transponder antenna and navigation receivers": "The transponder has a separate inspection rule. Here you’re checking the altimeter, the static pressure system it relies on and the automatic system that supplies pressure altitude for reporting."
  },
  "rg2-19": {
    "The 100-hour rule and the VOR check": "The 100-hour rule applies to this school lesson. The VOR check is for IFR navigation by VOR. This VFR trip goes beyond the 50 NM local training exception, so verify the ELT inspection.",
    "The altimeter test and the ELT inspection": "Keep the ELT check for the 80 NM trip. The altimeter test applies to IFR in controlled airspace. Here the school supplies both airplane and paid instruction, so check the 100-hour requirement.",
    "The altimeter test and the VOR check": "Those altimeter and VOR checks apply to IFR operations. For this VFR lesson, the school supplies the airplane and paid instruction, triggering the 100-hour rule. At 80 NM, verify the ELT inspection too."
  },
  "rg2-20": {
    "VFR using a VOR radial to find an airport": "Following the radial uses the receiver, but this trip is VFR. Verify that it’s reliable. The 30-day check here becomes mandatory when you use VOR navigation under IFR.",
    "Night VFR with the receiver switched off": "Darkness changes your lighting needs. It doesn’t turn VFR into IFR or put the VOR in use. This 30-day check applies when you navigate by VOR under IFR.",
    "IFR using only approved GPS navigation": "Filing IFR alone leaves one question. Will you navigate by VOR? Approved GPS alone doesn’t trigger this check. Before relying on VOR under IFR here, verify a satisfactory check within 30 days."
  },
  "rg2t-01": {
    "The dispatcher, since the operator schedules maintenance": "Dispatch can arrange maintenance. As PIC, you decide whether the controls are safe for flight. Keep the engine off and have the restriction investigated and resolved before flying.",
    "The previous pilot, who last flew the airplane successfully": "The last pilot may have had full, free movement. You’ve found a restriction since then, and today’s decision is yours as PIC. Ground the airplane until the problem is resolved."
  },
  "rg2t-02": {
    "Copy the number to a personal checklist for the flight": "A personal checklist goes with you. The required placard has to be legible in the airplane for anyone who flies it. Have it restored and confirm the limit before operating.",
    "Read the limit aloud and fly with the manual open": "Reading the manual confirms the number. The approved limitations also call for the warning where the pilot can see it in the airplane. Have the required placard restored before flight."
  },
  "rg2t-03": {
    "Exactly 100 hours after the May inspection": "A busy school could fly 100 hours in a month. The annual runs on a separate calendar. Start with last July’s annual entry and count 12 calendar months, through July 31 this year.",
    "By the end of next May": "An annual can satisfy the 100-hour rule. A routine 100-hour entry in May leaves the previous July annual in place. Check the inspection type in the log and plan the annual by July 31 this year."
  }
};

export default applyFeedback(notes, rev);
