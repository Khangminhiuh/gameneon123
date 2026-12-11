// Each atlas cell is an independently rasterized 80 × 80 pixel pose.
// Only the world position is interpolated. Pixels never move within a frame.
function fighterFrame(p,time) {
  if(p.flash>1) return 16;
  if(p.swing){
    if(p.attack==='kick') return p.swing>10?13:p.swing>=6?14:13;
    if(p.attack==='special'){
      if(p.id==='muteki' && p.swing<=24 && p.swing>=8){
        return [22,16,10].some(hit=>Math.abs(p.swing-hit)<=1)?19:18;
      }
      const move=specials[p.id];
      if(p.swing>move.impact+4) return 17;
      if(p.swing>move.impact) return 18;
      return p.swing>=move.impact-3?19:20;
    }
    return p.swing>10?10:p.swing>=7?11:12;
  }
  if(p.y>0) return 8;
  if(p.guard) return 9;
  if(p.moving) return 2+Math.floor(((p.stride%(2*Math.PI)+2*Math.PI)%(2*Math.PI))*6/(2*Math.PI));
  return Math.floor(time/320)%2;
}
