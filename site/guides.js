// Teaching text shown before a lesson's first prediction.
// Examples use different numbers from the quiz so they never give away an answer.
export const guides={
  'game-vectors':{
    idea:['A game places every object at coordinates (x, y). A vector describes a movement: dx is how far you go sideways and dy is how far you go up.',
      'The straight-line distance is the long side of a right triangle, so it is √(dx² + dy²).'],
    steps:['A character moves dx = 5 and dy = 12.','Square each part: 25 and 144.','Add them: 169.','Take the square root: the distance is 13.'],
    mistake:'Adding 5 + 12 = 17. That is the length of walking both sides, not the straight line.'},
  'game-angle':{
    idea:['A launch has one speed and one direction. You can split it into a sideways part and an upward part.',
      'For an angle θ above the ground, horizontal speed is v × cos θ and vertical speed is v × sin θ.'],
    steps:['Launch at 40 m/s, 30° above the ground.','Vertical: 40 × sin 30° = 40 × 0.5 = 20 m/s.','Horizontal: 40 × cos 30° ≈ 40 × 0.866 = 34.64 m/s.'],
    mistake:'Swapping sin and cos. A flat launch (0°) has no upward speed, and sin 0° is 0.'},
  'game-1':{
    idea:['After a launch, gravity keeps pulling the object down. It changes the vertical speed every second, which curves the path into an arc.',
      'With no air drag, nothing pushes sideways, so horizontal speed stays the same during free flight. At the highest point, the object has stopped rising but is still moving forward.'],
    steps:['A ball starts with 12 m/s upward speed, and gravity is 8 m/s².','Time to the top: 12 ÷ 8 = 1.5 seconds.','Height gained: average speed 6 m/s × 1.5 s = 9 m.'],
    mistake:'Thinking the ball stops completely at the top. Only its vertical speed is zero there.'},
  'game-2':{
    idea:['At the same angle and gravity, a faster launch makes an arc that is both longer and higher.',
      'To clear an obstacle, check the height of the path where the obstacle stands, not only how far the object lands.'],
    steps:['With gravity 10, an upward speed of 10 m/s rises 10² ÷ (2 × 10) = 5 m.','An upward speed of 20 m/s rises 20² ÷ (2 × 10) = 20 m.','Doubling the speed made the arc four times as high.'],
    mistake:'Checking only the landing spot. A path can land past a wall and still have hit it on the way.'}
}
