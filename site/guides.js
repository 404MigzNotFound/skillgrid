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
    mistake:'Checking only the landing spot. A path can land past a wall and still have hit it on the way.'},
  'game-loop':{
    idea:['A game redraws in small steps. The time each step covers is its frame time, called x here, in seconds.',
      'Speed is measured per second, so the distance for one step is speed × x. In an expression such as x*3, the 3 is the speed in units per second.'],
    steps:['Each tick lasts 0.25 seconds and the movement is x*3.','One tick: 0.25 × 3 = 0.75 units.','Two ticks: 1.5 units. Four ticks, which is one second: 3 units.'],
    mistake:'Moving a fixed amount every frame. A faster computer draws more frames, so the object would move faster on it.'},
  'game-3':{
    idea:['A sprite is the picture you see. A collider is the simpler shape the game uses to detect contact, and the two can differ in size.',
      'Two boxes touch only if their ranges overlap both horizontally and vertically.'],
    steps:['Box A spans 2 to 5 horizontally and box B spans 4 to 8.','B starts at 4, before A ends at 5, so they overlap horizontally.','If B spanned 6 to 9 instead, there would be a gap and no contact.'],
    mistake:'Judging a hit by the picture. Draw the collider outlines to see what the game is really checking.'},
  'game-component':{
    idea:['A game object is built from parts. The transform says where it is, a collider describes its contact shape and a body says whether forces move it.',
      'No collider means no contact. A trigger reports an overlap without blocking. A solid collider blocks: a static body stays put and a dynamic body responds to forces.'],
    steps:['A coin should be collected when the player passes through it: use a trigger.','A boundary wall should never move: use a solid collider and a static body.','A barrel the player can push: use a solid collider and a dynamic body.'],
    mistake:'Using a solid collider for a pickup. The player would bump into it instead of passing through.'},
  'game-4':{
    idea:['A state machine gives a character one behavior at a time, such as patrolling or chasing.',
      'It changes behavior only when there is a transition (a link) from the current state and that link’s condition is true. Here, the chase condition is the player coming within detection range.'],
    steps:['A guard is patrolling and its detection range is 40.','The player is 60 away: the guard keeps patrolling.','The player is 25 away: with Patrol → Chase wired, the guard chases.'],
    mistake:'Setting the condition but not wiring the link. The guard then has no way to leave Patrol.'},
  'game-5':{
    idea:['An attack needs two things: the player close enough and a path of links that reaches the Attack state.',
      'In this sandbox a patrolling enemy cannot jump straight to attacking. It goes Patrol → Chase → Attack.'],
    steps:['Sight range is 40 and attack reach is 10.','At distance 25 the player is seen but out of reach: Chase.','At distance 6 the player is within reach: Attack, if Chase → Attack is wired.'],
    mistake:'Wiring only the first link. The enemy gets close and keeps chasing but never attacks.'}
}
