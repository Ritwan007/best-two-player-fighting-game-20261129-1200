// Ember Clash — deterministic screenshot scenes, built through the game's own
// state (fighters, combat, sparks, banners) and rendered by the real renderer.
// ?shot=title  the versus screen, ?shot=fight  a hit landing mid-round,
// ?shot=ko     the round ending with a winner. The live game never reads these.
import { spawnSparks } from './combat.js';

export function applyShot(game, shot) {
  if (shot === 'title') {
    game.screen = 'title';
    game.p1.reset(430, 1);
    game.p2.reset(850, -1);
    game.p1.state = 'idle';
    game.p2.state = 'idle';
    return;
  }
  if (shot === 'fight') {
    game.screen = 'fight';
    game.round = 1;
    game.timeLeft = 41;
    game.p1.reset(560, 1);
    game.p2.reset(700, -1);
    game.p1.hp = 72;
    game.p2.hp = 58;
    // Kira's heavy Flame Arc is mid-swing and connecting: Boru is in hitstun.
    game.p1.startAttack('heavy');
    game.p1.attackFrame = game.p1.def.moves.heavy.startup + 1;
    game.p2.state = 'hit';
    game.p2.stateFrame = 2;
    game.p2.flash = 6;
    game.p2.lastHitMove = game.p1.def.moves.heavy;
    const hitbox = game.p1.attackHitbox();
    if (hitbox) spawnSparks(game.sparks, hitbox, game.p1, false);
    game.damageNumbers.push({ x: game.p2.x, y: game.p2.y - game.p2.height - 14, text: '-11', life: 30, blocked: false });
    game.frozen = true; // hold this frame for the screenshot
    return;
  }
  if (shot === 'ko') {
    game.screen = 'fight';
    game.round = 2;
    game.timeLeft = 12;
    game.p1.reset(600, 1);
    game.p2.reset(760, -1);
    game.p1.hp = 34;
    game.p1.roundsWon = 1;
    game.p2.hp = 0;
    game.p2.roundsWon = 1;
    game.p2.state = 'ko';
    game.p2.stateFrame = 40;
    game.p1.state = 'win';
    game.p1.stateFrame = 40;
    game.matchWinner = 'p1';
    game.banner = ['K.O.!', 'KIRA WINS THE ROUND'];
    game.bannerSub = 'Press R or click for a rematch';
    game.frozen = true;
    return;
  }
}
