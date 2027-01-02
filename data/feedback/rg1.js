import rev from "../lessons/rev/rg1.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "rg1-02": {
    "Read and translate weather reports in two languages": "The FAA asks about your ability to use English. You generally need to read, speak, write and understand it. There’s no second language or translation requirement.",
    "Pass the private pilot practical test in English": "The checkride comes later, when you apply for the private certificate. At 16, the usual student language requirement is to read, speak, write and understand English.",
    "Understand radio calls without reading or writing": "Think beyond the radio. You also read placards and write down instructions. The usual rule covers speaking, understanding, reading and writing English. The FAA can set limitations for a medical reason."
  },
  "rg1-03": {
    "First class": "An airline captain needs a first-class medical for those duties. That medical can also cover a student solo, but third class meets the minimum for this 172 flight.",
    "Second class": "Paying the school for a lesson doesn’t make you a commercial pilot. You’re exercising student privileges when you solo this 172, so a third-class medical will do.",
    "No medical until the practical test": "You can start lessons with your instructor acting as PIC. Once you fly alone, you’re exercising student privileges and already need at least a third-class medical on this path."
  },
  "rg1-04": {
    "September 13, 2031": "You found the right year. A medical still covers the rest of the final calendar month after the anniversary. Coverage runs through September 30, so October 1 is the first day outside it.",
    "October 1, 2028": "The 24-month period applies at age 40 or older on exam day. At 25, count 60 months after September 2026. That covers September 2031, leaving October 1 as the first uncovered day.",
    "September 13, 2028": "Check both parts of the calculation. Age 25 gives you five years, and the final month counts in full. Coverage ends after September 30, 2031, making October 1 the first uncovered day."
  },
  "rg1-05": {
    "An FAA inspector": "The FAA sets the subjects for this test. Your authorized instructor gives it and goes over every missed question with you before authorizing solo.",
    "A designated pilot examiner": "An examiner might give your private pilot checkride later. This knowledge check belongs to your authorized instructor, who must review any errors with you before clearing you to solo.",
    "The airport manager": "Local airport procedures are on the test, but the airport manager’s job title gives no testing authority. Your authorized instructor tests you on those procedures, your airplane and the applicable rules."
  },
  "rg1-06": {
    "Performance and equipment of each airplane the school rents": "Start with the airplane you’ll fly alone. You need to know how that make and model handles and what its limits are. You can leave other models on the rental list for later.",
    "Airport diagrams for your future cross-country destinations": "Your solo airport is already covered. Now think about the airplane. How does it handle with flaps down, and what flap speeds apply? Those are make-and-model questions for the pre-solo test."
  },
  "rg1-07": {
    "Both airplanes are in the same category and class": "Two single-engine landplanes can have different handling and limits. Even when training in a similar airplane counts, your instructor must find you proficient in the Piper and endorse that specific make and model before solo.",
    "Your Cessna endorsement is still within its 90 days": "The Cessna entry is only three weeks old. Now read which airplane it covers. An instructor who trained you within the preceding 90 days must find you proficient in the Piper and endorse that make and model."
  },
  "rg1-08": {
    "Instrument approaches and missed approaches": "You do practice go-arounds before solo. An instrument missed approach is a different procedure. Your single-engine training must also cover how to avoid collisions, wind shear and wake turbulence.",
    "Night cross-country navigation and landings": "You can encounter traffic, wind shear or another airplane’s wake on your first daytime circuit. Avoiding all three belongs in pre-solo training. A night cross-country can come later.",
    "Commercial steep spirals and chandelles": "Think about turning final behind a larger airplane. Spotting the traffic and avoiding its wake matter right away. Pre-solo training includes both skills and wind shear avoidance. Those commercial maneuvers can wait."
  },
  "rg1-09": {
    "A local flight with a friend who pays no expenses": "Even a free ride around the pattern puts a passenger aboard. A student acting as PIC can fly the endorsed practice flight with the other seats empty.",
    "A solo flight to deliver supplies for an employer": "Flying alone meets only part of the rule. Delivering your employer’s supplies furthers a business, which student privileges exclude. Keep the flight to authorized solo practice."
  },
  "rg1-10": {
    "1 statute mile": "Some daytime Class G rules allow 1 mile. The student limit still applies on top of the airspace rule. Both flight and surface visibility must be at least 3 statute miles by day.",
    "5 statute miles": "Five statute miles is the student minimum at night. By day, start at 3 and check the airspace and your logbook. A higher instructor limit still applies.",
    "10 statute miles": "Ten miles gives you more room to see traffic. The daytime student rule starts at 3 statute miles, and you still need visual reference to the surface and compliance with any stricter limits."
  },
  "rg1-11": {
    "Go. The report exceeds the airspace minimum.": "Four miles clears the 3-mile airspace minimum. It still falls a mile short of the student night requirement. Wait for at least 5 statute miles and check any stricter instructor limits.",
    "Go. A night endorsement permits 3 SM.": "The endorsement authorizes night solo within the rules. Your instructor can set a higher minimum, and the 5-mile student floor still applies. With 4 statute miles reported, stay on the ground.",
    "Wait. A student needs at least 7 SM at night.": "Waiting is the right decision. For student pilots, flight or surface visibility below 5 statute miles rules out night solo. Seven miles could be a personal or instructor limit. Check those separately."
  },
  "rg1-12": {
    "The demonstration in the handbook permits this flight": "The handbook tells you what a pilot demonstrated in the airplane. Your instructor limited your solo to 8 knots across the runway. Today’s 9 exceeds that limit. Wait or find a suitable runway within your limits.",
    "The restriction applies only when leaving the pattern": "The restriction applies to the takeoff and landing you’d make right here in the pattern. With 9 knots across the runway and 8 allowed, change runways if a suitable one is available or postpone."
  },
  "rg1-13": {
    "Yes. The school can show the original if asked": "Before you leave the ramp, could you produce the certificate without going back inside? Having it at the school falls short. Keep it on you or readily accessible in the airplane.",
    "Yes. The certificate is only required for a cross-country": "Solo cross-country adds a logbook requirement. Your student certificate already has to come along for the first solo lap, on you or readily accessible in the airplane.",
    "No. A copy must be displayed on the instrument panel": "The airplane’s airworthiness certificate has a display rule. Your student certificate can stay in your pocket or somewhere readily accessible in the airplane. Leave the panel clear."
  },
  "rg1-14": {
    "Leave it with the school if the instructor has reviewed the route": "Your instructor’s review helps you earn the endorsement. You’ll need evidence of that authorization aboard. Take your logbook, student certificate and any other required records on the solo cross-country.",
    "Carry only a copy of the weather briefing and the aircraft logbooks": "The airplane’s maintenance records tell you about the airplane. Your own logbook shows who authorized you to make the trip. Carry it along with your student certificate and other required records.",
    "Bring it only if the trip includes a landing beyond 50 NM": "A landing more than 50 NM away matters for private airplane cross-country experience. The logbook requirement covers every student solo cross-country. Carry it with your student certificate and other required records."
  },
  "rg1-15": {
    "Only an FAA inspector at your home airport": "The inspection rule travels with you. Even away from home, the FAA, an authorized NTSB representative or a federal, state or local law enforcement officer can make a reasonable request.",
    "Only your instructor or the school’s chief pilot": "Your instructor checks training entries and endorsements. The duty to present Part 61 records on reasonable request extends to the FAA, authorized NTSB representatives and law enforcement officers.",
    "Any member of the public at a fuel stop": "A fuel stop gives a curious bystander no inspection authority. The rule covers reasonable requests from the FAA, authorized NTSB representatives and federal, state or local law enforcement officers."
  },
  "rg1-16": {
    "60 calendar months": "The 60-month period applies if you were under 40 at the exam. You were 45 in August, so count 24 calendar months. The normal last day is August 31 two years later.",
    "12 calendar months": "The medical table depends on the privileges you use. A commercial pilot flying for hire in a 172 normally uses a 12-month interval. For student flying at 45, count 24 calendar months after August.",
    "6 calendar months": "Six months can apply to an airline captain who was 40 or older at the exam. For this student solo, your August exam at 45 normally covers you through August two years later."
  },
  "rg1-17": {
    "24 calendar months after the exam month": "For student privileges, the usual 24-month duration applies if you were at least 40 when examined. You were 39, so this medical normally covers the 60 calendar months after the exam month.",
    "24 calendar months after the birthday month": "A birthday can change the duration you’ll get at your next exam. It leaves this one alone. Being 39 at the exam normally gives you 60 calendar months after that exam month for student solo.",
    "60 calendar months after the birthday month": "Sixty calendar months fits your age at the exam. Count from the end of the exam month on the medical. A March exam at 39 normally covers student privileges through March five years later."
  },
  "rg1-21": {
    "A private flight school ID": "A private school can put your photo on a student card, but that alone doesn’t qualify it as pilot ID. A valid U.S. passport is expressly listed.",
    "A flying club membership card": "The club card shows membership. For solo, bring one of the accepted photo IDs, such as a valid U.S. passport. Keep it with your student certificate where you can reach it.",
    "A private employer’s office badge": "The rule lists a specific airport security credential for unescorted access. An ordinary office badge lacks that authority. A valid U.S. passport qualifies on its own as photo ID."
  },
  "rg1-22": {
    "The registration certificate": "Look for the owner and the airplane’s registration number. That certificate belongs with the airplane. Your medical goes with your personal documents when you fly under it.",
    "The airworthiness certificate": "Look at the cabin or cockpit entrance for the airplane’s displayed airworthiness certificate. The medical certificate identifies the pilot who passed the exam and belongs with that pilot’s papers.",
    "The operating limitations": "You’ll find operating limits in the airplane’s approved manual, markings and placards. If you change rentals, check those limits again. Your own medical stays with you."
  },
  "rg1-18": {
    "The instructor who taught the ground course and reviewed the other instructors’ notes": "Reading someone else’s notes can’t replace giving flight training. The signer must have trained you in that or a similar make and model and verified your proficiency in the 172S.",
    "The instructor who last flew with you five months ago and verified proficiency then": "Count back 90 days from the planned solo. Five months puts that instructor’s training outside the window. Look for the instructor who trained you recently and verified your 172S proficiency."
  },
  "rg1-19": {
    "Night takeoffs and landings with an instructor at any lighted airport": "Practice at the actual solo airport matters. You need night takeoffs, approaches, landings and go-arounds there, plus night navigation nearby. Get the make-and-model night solo endorsement from an instructor who gave the training within the preceding 90 days.",
    "A daytime cross-country endorsement and an airport lighting briefing": "A lighting briefing can’t replace night training at that field and night navigation nearby. You need a night solo endorsement for the make and model from an instructor who gave that training within the preceding 90 days."
  }
};

export default applyFeedback(notes, rev);
