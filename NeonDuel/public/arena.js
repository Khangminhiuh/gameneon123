/* Mô phỏng 30 bước mỗi giây, dùng chung cho trình duyệt và máy chủ. */
const fighters = {
  muteki:{name:'Ex-Aid Muteki',move:'Hyper Critical Sparking',hint:'Chuỗi ba cú đá phủ năng lượng nhiều màu ở cự ly gần.'},
  gaim:{name:'Gaim',move:'Orange Squash',hint:'Nạp năng lượng vào Daidaimaru rồi chém một vòng cung cam.'},
  miku:{name:'Miku',move:'Lướt âm',hint:'Lướt nhanh về phía đối thủ rồi đánh ở cự ly gần.'},
  naruto:{name:'Naruto',move:'Rasengan',hint:'Áp sát rồi tung cầu chakra xanh, đẩy đối thủ lùi khi trúng đòn.'},
  faker:{name:'Faker',move:'Quỷ Vương',hint:'Phóng luồng năng lượng đỏ thẳng phía trước ở tầm trung.'},
  rex:{name:'Rex',move:'Chấn quyền',hint:'Tung cú đấm nặng với tầm đánh rộng.'}
};
// Duration / impact / recovery are measured at 30 simulation ticks per second.
const specials = {
  muteki: {damage:12, reach:41, duration:34, impact:16, cooldown:132},
  gaim:   {damage:13, reach:51, duration:28, impact:12, cooldown:123},
  miku:   {damage:9,  reach:34, duration:18, impact:9, cooldown:90},
  rex:    {damage:14, reach:48, duration:30, impact:13, cooldown:135},
  naruto: {damage:12, reach:44, duration:25, impact:11, cooldown:120},
  faker:  {damage:8,  reach:68, duration:23, impact:10, cooldown:105}
};
function newMatch(first='miku',second='rex') {
  const fighter = (x,id) => ({id,attack:"punch",cool:0,chain:0,chainTime:0,lastHit:null,stride:0,moving:0,x, y:0, vy:0, hp:100, swing:0, guard:false, flash:0, jumpHeld:false});
  return {players:[fighter(100,first), fighter(284,second)], intro:66,ticks:1800, winner:null};
}
function step(game, inputs) {
  if (game.winner !== null) return;
  if (game.intro>0) {game.intro--; return}
  const [a,b] = game.players;
  const damage = [0,0], knockback=[0,0];
  game.players.forEach((p,i) => {
    const keys = inputs[i];
    p.guard = !!(keys & 16) && !p.swing && !p.y;
    p.moving=(!p.guard && p.swing<6) ? Number(!!(keys&2))-Number(!!(keys&1)) : 0;
    if(p.moving) p.stride=((p.stride||0)+p.moving*.32)%(2*Math.PI);
    p.x+=p.moving*2.8;
    p.x = Math.max(10, Math.min(374,p.x));
    if ((keys & 4) && !p.jumpHeld && !p.y && !p.guard) p.vy = 6.5;
    p.jumpHeld = !!(keys & 4);
    p.y = Math.max(0,p.y+p.vy);
    p.vy = p.y ? p.vy-0.7 : 0;
    p.flash = Math.max(0,p.flash-1);
    if(p.chainTime>0) p.chainTime--; else p.chain=0;
    p.cool=Math.max(0,(p.cool||0)-1);
    if (p.swing) p.swing--;
    else if (!p.guard) {
      if ((keys&64) && !p.cool) {
        p.attack='special';p.swing=specials[p.id].duration;p.cool=specials[p.id].cooldown;

      } else if(keys&32) {p.attack='kick'; p.swing=16}
      else if(keys&8) {p.attack='punch'; p.swing=12}
    }
  });
  for(const [i,p] of game.players.entries()){
    if(p.id==='miku' && p.attack==='special' && p.swing>=10 && p.swing<=12){
      const gap=game.players[1-i].x-p.x;
      p.x+=Math.sign(gap)*Math.min(9,Math.max(0,Math.abs(gap)-18));
    }
  }
  if (Math.abs(a.x-b.x)<17 && Math.abs(a.y-b.y)<20) {
    const mid = Math.min(365.5,Math.max(18.5,(a.x+b.x)/2));
    const side = a.x <= b.x ? -1 : 1;
    a.x = mid + 8.5*side;
    b.x = mid - 8.5*side;
  }
  game.players.forEach((p,i) => {
    const other = game.players[1-i];
    const special=p.attack==='special', kick=p.attack==='kick';
    const move=specials[p.id];
    const reach=special?move.reach:kick?41:34;
    const multiKick=special && p.id==='muteki';
    const kickDamage=multiKick?({22:3,16:4,10:5}[p.swing]||0):0;
    const contact=multiKick?kickDamage>0:p.swing===(special?move.impact:9);
    if (contact && Math.abs(p.x-other.x)<reach && Math.abs(p.y-other.y)<25) {
      p.chain=other.guard?0:p.chainTime>0 && p.lastHit!==p.attack ? Math.min(3,(p.chain||0)+1):1;
      p.chainTime=other.guard?0:25;
      p.lastHit=p.attack;
      if(special && p.id==='naruto' && !other.guard) knockback[1-i]=Math.sign(other.x-p.x)*10;
      const base=multiKick?kickDamage:special?move.damage:kick?8:6;
      const multiplier=[1,1,.8,.65][p.chain];
      damage[1-i]=other.guard ? Number(special && (!multiKick || p.swing===10)) : Math.round(base*multiplier);
      other.impactEffect=other.guard?'block':special?p.id:'normal';
      other.flash=5;
    }
  });
  game.players.forEach((p,i) => {
    p.x=Math.max(10,Math.min(374,p.x+knockback[i]));
    p.hp = Math.max(0,p.hp-damage[i]);

  });
  if (--game.ticks<=0 || !a.hp || !b.hp) game.winner = a.hp===b.hp ? -1 : Number(b.hp>a.hp);
}
if (typeof module !== 'undefined') module.exports = {newMatch,step};
