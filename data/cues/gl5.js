// Cue revisions for gl5. Format: ./apply.js
export default {
  "stallchart": {"answer":"Use calibrated speeds for the math. In the flaps-up 172S example, a coordinated level turn at 60° takes 2 g, so 53 KCAS × √2 gives about 75 KCAS. On the dial you read indicated speed, which you take from the chart for your airplane."},
  "da": {"ask":"At 4,000 ft pressure altitude it’s 30 °C, and standard is about 7 °C. Using 120 ft per degree, what density altitude do you estimate?","at":"Then use the temperature.","answer":"About 6,760 ft. The air is 23 °C above standard, and 4,000 + 23 × 120 = 6,760 ft. The chart gives about 6,590 ft.","tips":["Move the temperature from 30 °C down to 10 °C. How far does density altitude fall?"]},
  "runway": {"ask":"A runway rises 60 ft in 2,000 ft. What is the gradient, and how does it affect takeoff and landing rolls?","at":"Gradient is the rise per 100 ft","answer":"3% uphill. Gravity lengthens the takeoff roll and shortens the landing roll. The gradient itself gives no percentage adjustment to the chart."},
};
