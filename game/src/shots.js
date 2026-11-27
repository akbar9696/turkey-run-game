// Deterministic screenshot states: the same three pictures every run.
// Each one is a real render of the game's own code, with a fixed world and
// a fixed clock — never edited, never composited. Takes a Game instance
// (no import of main.js, so there is no import cycle).
export function applyShot(game, name) {
  game.start();
  if (name === 'title') {
    game.state = 'title';
    game.time = 1.2;
  } else if (name === 'play') {
    // Mid-run, farmyard: farmer closing in, fence to jump, a knife mid-fall,
    // corn and a feather ahead. Items are staged around the turkey so the
    // one frame shows the whole game at a glance.
    game.state = 'playing';
    game.distance = 350;
    game.score = 1250;
    game.lives = 3;
    game.time = 2.4;
    game.turkey.y = 400; game.turkey.onGround = true; game.turkey.runPhase = 2.2;
    game.farmer.x = 180; game.farmer.angry = 1;
    game.world.items = [
      { kind: 'hay', m: 336, w: 70, h: 46, passed: false },
      { kind: 'fence', m: 358, w: 26, h: 52, passed: false },
      { kind: 'knife', m: 366, w: 18, h: 64, fall: 0.55, passed: false },
      { kind: 'corn', m: 376, w: 30, h: 34, bob: 1.2, passed: false },
      { kind: 'feather', m: 390, w: 26, h: 30, bob: 0.4, passed: false },
      { kind: 'gate', m: 1200, w: 60, h: 150, passed: false },
    ];
  } else if (name === 'end') {
    game.state = 'over';
    game.outcome = 'escaped';
    game.distance = 1200;
    game.score = 2450;
    game.lives = 2;
    game.time = 1.0;
  }
}
