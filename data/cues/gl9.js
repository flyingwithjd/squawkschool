// Cue revisions for gl9. Format: ./apply.js
export default {
  terrain: {
    opener: "You’re 3,000 ft above the fields in a 172S. How far can you glide in calm air, and how much would a 20 kt headwind cost you?",
    tips: ["Set a 20 kt headwind. How much height would you have left over the field 3 NM ahead? Switch to a 30 kt tailwind. Is the field 6 NM away now within reach?", "Look for clues on the road and in the field. What could stop you before you touch down?"],
    ask: "Your 172S is 5,000 ft above the terrain. About how far can it glide in still air, and why shouldn’t you pick a field at that distance?",
    at: "Try a straight glide",
    answer: "About 7.5 NM. The 172S glides about 1.5 NM per 1,000 ft, so 5 × 1.5 = 7.5 NM. That straight glide ends at ground level, with no height left for turns, obstacles or an approach. A headwind shortens it further."
  },
};
