const $ = selector => document.querySelector(selector);
const ctx = $('canvas').getContext('2d');
let chosen='miku';
const sprites={};
for(const id of Object.keys(fighters)){const img=new Image();img.src='/'+id+'-frames.png';sprites[id]=img}
let game = newMatch(), mode='menu', mine=0, session=null, seq=0, epoch=0;
const held=new Map();
let pressed=0;
function consumeInput(){const keys=mask()|pressed;pressed=0;return keys}
const mask=()=>Array.from(held.values()).reduce((a,b)=>a|b,0);
const keyMap={KeyA:1,ArrowLeft:1,KeyD:2,ArrowRight:2,Space:4,KeyJ:8,KeyK:16,KeyL:32,KeyI:64};
const actionButtons=[...document.querySelectorAll('[data-key]')];
let stickOffset=0;
function showControls(){
  const keys=mask();
  const direction=Number(Boolean(keys&2))-Number(Boolean(keys&1));
  const amount=direction*(Math.abs(stickOffset)||1);
  thumb.style.transform='translateX('+amount*61+'%)';
  for(const button of actionButtons){
    button.classList.toggle('held',Boolean(keys&Number(button.dataset.key)));
  }
}
onkeydown=e=>{
  if (!$('#pauseMenu').hidden || !['solo','lan'].includes(mode) || !keyMap[e.code]) return;
  e.preventDefault();
  if(!e.repeat) pressed|=keyMap[e.code];
  held.set(e.code,keyMap[e.code]);
  showControls();
};
onkeyup=e=>{held.delete(e.code);showControls()};
onblur=()=>{held.clear();pressed=0;resetStick()};
actionButtons.forEach(button=>{
  button.onpointerdown=e=>{
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    pressed|=Number(button.dataset.key);
    held.set(e.pointerId,Number(button.dataset.key));
    showControls();
  };
  button.onlostpointercapture=button.onpointercancel=button.onpointerup=e=>{held.delete(e.pointerId);showControls()};
});
const stick=$('#stick'),thumb=$('#thumb');
let stickPointer=null;
function steer(e){
  const bounds=stick.getBoundingClientRect(),radius=bounds.width/2;
  stickOffset=Math.max(-1,Math.min(1,(e.clientX-bounds.left-radius)/radius));
  const dy=(e.clientY-bounds.top-radius)/radius;
  const bits=(stickOffset<-.28?1:stickOffset>.28?2:0)|(dy>.52?16:0);
  pressed|=bits&~(held.get('stick')||0);
  held.set('stick',bits);
  showControls();
}
function resetStick(){
  stickPointer=null;
  stickOffset=0;
  held.delete('stick');
  showControls();
}
stick.onpointerdown=e=>{
  if(stickPointer!==null)return;
  stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);steer(e);
};
stick.onpointermove=e=>{if(e.pointerId===stickPointer)steer(e)};
stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{if(e.pointerId===stickPointer)resetStick()};

function pauseMenu(open){
  $('#pauseMenu').hidden=!open;
  if(open){
    held.clear();pressed=0;resetStick();
    $('#pauseTitle').textContent=mode==='solo'?'Tạm dừng':'Menu trận đấu';
    $('#pauseInfo').textContent=mode==='lan'?'Trận online vẫn đang diễn ra.':'';
  }
}
$('#pause').onclick=()=>pauseMenu(true);
$('#resume').onclick=()=>pauseMenu(false);
$('#exitPause').onclick=()=>{pauseMenu(false);leave()};
function box(x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function scenery() {
  const sky=ctx.createLinearGradient(0,0,0,146);
  sky.addColorStop(0,'#24203d');
  sky.addColorStop(.53,'#99596f');
  sky.addColorStop(1,'#ffbb77');
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,384,168);
  for(let i=0;i<45;i++) box((i*73)%384,(i*i*7)%64,1,1,'#dfbad3');
  for(let y=-17;y<=17;y++) {
    const w=Math.floor(Math.sqrt(289-y*y));
    if(y<2 || y%4!==0) box(288-w,46+y,w*2,1,'#ffbc9c');
  }
  for(let i=0;i<26;i++) {
    const top=70+(i*31)%39;
    box(i*16,top,15,130-top,'#453452');
    box(i*16+2,top-4,6,4,'#453452');
  }
  for(let i=0;i<14;i++) {
    const top=72+((i+4)*37)%41,x=i*31-8;
    box(x,top,24,135-top,'#27243c');
    for(let y=top+5;y<128;y+=6) for(let j=0;j<4;j++) if ((y+j*i)%3) box(x+3+j*5,y,2,2,i%2?'#b87287':'#69aaaa');
  }
  box(0,126,384,3,'#181c32');
  for(let x=0;x<384;x+=32) box(x,125,2,19,'#1d2034');
  box(0,143,384,2,'#7de1d0');
  box(0,145,384,23,'#282337');
  for(let x=0;x<384;x+=28) box(x,154,20,1,'#59405b');
}
// Effects follow simulation time so both clients see the same release phase.
function specialEffect(p){
  const move=specials[p.id];
  const elapsed=move.duration-p.swing, age=move.impact-p.swing;
  const charging=age<0;
  const release=age>=0 && age<=5;
  if(p.id==='muteki'){
    const hit=[22,16,10].find(t=>p.swing<=t+1 && p.swing>=t-2);
    if(hit){
      const hue=hit===22?'#59edff':hit===16?'#fa62cf':'#fcdf4d';
      for(let n=0;n<4;n++)box(8+n*6,-28-n*2,10,2,hue);
      box(36,-39,2,11,'#fff8af');box(32,-35,10,2,'#fff8af');
    }else if(charging){box(-13,-55+(elapsed%5),2,6,'#ffd849');box(-15,-53+(elapsed%5),6,2,'#fff4a8')}
    return;
  }
  if(!charging && !release) return;
  switch(p.id){
    case 'gaim': {
      const sweep=charging?.18:Math.min(1,(age+2)/5);
      for(let n=0;n<=Math.round(28*sweep);n++){
        const rad=-1.38+n*.082;
        box(11+Math.cos(rad)*34,-29+Math.sin(rad)*30,4,3,'#ff941e');
        if(n%4===0)box(11+Math.cos(rad)*30,-29+Math.sin(rad)*26,3,2,'#fff1a4');
      }
      break;
    }
    case 'miku':
      for(let n=0;n<3;n++){
        const x=charging?-5-n*5:9+age*2+n*6, y=-24-n*5;
        box(x,y,charging?4:10,2,'#68ffe2');box(x+3,y-5,1,5,'#c9fff8');
      }
      break;
    case 'rex':
      if(charging){
        for(let i=0;i<3;i++) box(-8+i*5,-44-(elapsed+i)%5,2,3,'#ffa448');
      }else{
        for(let i=0;i<6;i++){
          const x=8+i*6+age;
          box(x,-3-i%2*4,6,2,'#ffac53');box(x,-8-age-i%3*3,2,3,'#ffe1a0');
        }
      }
      break;
    case 'naruto': {
      const x=charging?8:29,y=charging?-27:-32;
      const r=charging?Math.min(6,2+Math.floor(elapsed/2)):7;
      box(x-r,y-r+2,r*2,2*r-4,'#159fdf');box(x-r+2,y-r,2*r-4,r*2,'#4ad9ff');
      for(let i=0;i<6;i++){
        const theta=elapsed*.65+i*Math.PI/3;
        box(x+Math.cos(theta)*r*.72,y+Math.sin(theta)*r*.72,2,2,'#d7ffff');
      }
      box(x-1,y-1,3,3,'#ffffff');
      break;
    }
    case 'faker':
      if(charging){
        const x=12,y=-43;
        for(let i=0;i<3;i++) box(x-5+i*5,y-(elapsed+i)%4,2,4,'#ff4263');
        box(x-5,y+3,12,2,'#ffe8ae');
      }else{
        box(17,-37,50,3,'#af1947');box(22,-36,44,1,'#fff0c4');
        box(59,-40,5,2,'#ff727e');box(64,-38,4,2,'#ff727e');
        box(59,-32,5,2,'#ff727e');
      }
  }
}

function drawFighter(p,i) {
  const x=p.x, y=144-p.y, dir=x<=game.players[1-i].x?1:-1;
  const id=p.id || (i?'rex':'miku'),img=sprites[id];
  if(!img.complete || !img.naturalWidth) return;
  const active=p.swing>=7 && p.swing<=10;
  const frame=fighterFrame(p,performance.now());
  const cell=img.naturalHeight;
  const accent=id==='miku'?'#60ffed':'#ffa24c';
  box(x-14,143,28,2,'#16111a');
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(dir,1);
  if(i && game.players[0].id===id) ctx.filter='hue-rotate(80deg)';
  if(p.flash) ctx.filter='brightness(1.6)';
  if(id==='muteki' && p.attack==='special' && p.swing>=8 && p.swing<=23){
    ctx.save();ctx.globalAlpha=.38;ctx.drawImage(img,19*cell,0,cell,cell,-46,-77,80,80);ctx.restore();
  }
  ctx.drawImage(img,frame*cell,0,cell,cell,-36,-75,80,80);
  if(p.swing && p.attack==='special'){
    specialEffect(p);
  }else if(active){
    const reach=p.attack==='special'?31:p.attack==='kick'?22:13;
    const h=p.attack==='kick'?-17:-39;
    for(let k=0;k<3;k++) box(8+k*3,h+k*2,reach-k*4,1,accent);
  }
  if(p.flash){
    const colors={block:'#a6caff',miku:'#7fffe6',rex:'#ffb553',naruto:'#91ebff',faker:'#ff7794'};
    const color=colors[p.impactEffect]||'#fff3ba';
    box(-4,-44,10,2,color);box(0,-48,2,10,color);
  }
  ctx.restore();
}
const views=[null,null];
function animateFighter(p,i,dt) {
  let old=views[i];
  if(!old || old.id!==p.id || game.intro>50) old={...p};
  const fraction=1-Math.exp(-dt/36);
  const lerp=(a,b)=>a+(b-a)*fraction;
  const delta=(p.stride||0)-(old.stride||0);
  const stride=(old.stride||0)+Math.atan2(Math.sin(delta),Math.cos(delta))*fraction;
  views[i]={...p,x:lerp(old.x,p.x),y:lerp(old.y,p.y),stride};
  drawFighter(views[i],i);
}
let lastFrame=0;
function draw(now=0) {
  ctx.setTransform(2,0,0,2,0,0);
  ctx.imageSmoothingEnabled=false;
  if(document.body.classList.contains('fighting')){
    ctx.fillStyle='#272139';ctx.fillRect(0,0,384,216);
    ctx.fillStyle="#24203d";ctx.fillRect(0,0,384,12);
    ctx.translate(0,12);
    scenery();
    for(let y=168;y<204;y+=8) box(0,y,384,1,'#443249');
    for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(192+i*32,146);ctx.lineTo(192+i*72,204);ctx.strokeStyle='#49354c';ctx.lineWidth=.65;ctx.stroke()}
    game.players.forEach((p,i)=>animateFighter(p,i,Math.min(100,now-lastFrame)));
    game.players.forEach((p,i)=>{
      $('#hp'+i).value=p.hp;
      const identity=p.id || (i?'rex':'miku');
      const face=$('#face'+i);
      if(face.dataset.id!==identity){face.src='/'+identity+'-face.png';face.dataset.id=identity}
      const gauge=$('#power'+i);
      gauge.max=specials[identity].cooldown;
      gauge.value=gauge.max-(p.cool||0);
      $('#name'+i).textContent=(i?'P2 · ':'P1 · ')+fighters[p.id || (i?'rex':'miku')].name+(p.chain>1?' · '+p.chain+' HIT':'');
    });
    const cool=game.players[mine].cool||0;
    $('#spStatus').textContent=cool?(cool/30).toFixed(1):'Chiêu';
    $('#clock').value=Math.ceil(game.ticks/30);
    $('#round').hidden=!game.intro;
    $('#round').textContent=game.intro>22?'Vào thế':'Giao đấu!';
  }
  lastFrame=now;
  requestAnimationFrame(draw);
}
function fightUI(visible){
  document.body.classList.toggle('fighting',visible);
  $('.hud').hidden=$('.pad').hidden=!visible;
  if(!visible){$('#round').hidden=true;pauseMenu(false)}
  $('#pause').textContent=mode==='solo'?'Tạm dừng':'Menu';
}
function panel(title,message,choices) {
  held.clear();pressed=0;resetStick();
  fightUI(false);
  $('#roster').replaceChildren();
  $('#panel').hidden=false;
  $('#title').textContent=title;
  $('#title').classList.toggle('wordmark',title==='Neon Duel');
  $('#msg').textContent=message;
  $('#links').replaceChildren();
  $('#buttons').replaceChildren();
  for(const [label,action] of choices) {
    const btn=document.createElement('button');
    btn.textContent=label;
    btn.onclick=action;
    $('#buttons').append(btn);
  }
}
async function api(action,id='',token='1',extra={}) {
  const response=await fetch('/'+action+'?'+new URLSearchParams({id,...extra}),{method:'POST',headers:{'X-Duel':token},signal:AbortSignal.timeout(5000)});
  const data=await response.json();
  if(!response.ok) throw Error(data.error);
  return data;
}
function leave() {
  epoch++;
  if(session) api('leave',session.id,session.token).catch(()=>{});
  session=null;
  mode='menu';
  mine=0;
  game=newMatch();
  held.clear();pressed=0;
  $('#quit').hidden=true;
  $('#role').textContent='';
  if(location.protocol!=='file:') history.replaceState(null,'',location.pathname);
  menu();
}
function solo() {
  mine=0;
  mode='solo';
  const rivals=Object.keys(fighters).filter(id=>id!==chosen);
  game=newMatch(chosen,rivals[Math.floor(Math.random()*rivals.length)]);
  fightUI(true);
  held.clear();pressed=0;
  $('#role').textContent='Bạn · '+fighters[chosen].name;
  $('#quit').hidden=false;
  $('#panel').hidden=true;
}
function finish() {
  mode='done';
  $('#eyebrow').textContent='KẾT QUẢ';
  $('#portrait').src='/'+(game.players[game.winner] || game.players[mine]).id+'.png';
  $('#role').textContent='';
  panel(game.winner===-1?'Hòa!':game.winner===mine?'Bạn thắng!':'Bạn thua!', 'Trận đấu kết thúc.', session?[['Về menu',leave]]:[['Đấu lại',solo],['Về menu',leave]]);
}
let ai=0;
setInterval(()=>{
  if(mode!=='solo' || !$('#pauseMenu').hidden) return;
  const [user,bot]=game.players;
  if(game.ticks%5===0) {
    const direction=user.x<bot.x?1:2;
    const dist=Math.abs(user.x-bot.x);
    ai=dist>26 ? direction : [8,8,16,32,64][Math.floor(Math.random()*5)];
    if(dist<72 && dist>28 && Math.random()<.15) ai|=4;
  }
  step(game,[consumeInput(),ai]);
  if(game.winner!==null) finish();
},1000/30);
async function lan(invite) {
  if(location.protocol==='file:') {
    panel('Chơi qua Wi-Fi','Chạy CHOI-LAN.bat trên laptop rồi mở địa chỉ hiện trong cửa sổ. Ví dụ: http://localhost:8080',[['Quay lại',menu]]);
    return;
  }
  const round=++epoch;
  panel('Kết nối…','Đang mở phòng đấu.',[]);
  try {
    const data=await api(invite?'join':'create',invite||'','1',{fighter:chosen});
    if(round!==epoch) return;
    session=data;
    mine=invite?1:0;
    seq=0;
    mode='waiting';
    $('#quit').hidden=false;
    if(!invite) {
      panel('Chờ đối thủ','Gửi link mời. Trận bắt đầu khi bạn của ông chọn xong võ sĩ.',[]);
      const origins=[location.origin];
      for(const origin of origins) {
        const field=document.createElement('input');
        field.readOnly=true;
        field.value=origin+'/?room='+data.id;
        field.onclick=()=>field.select();
        const copy=document.createElement('button');
        copy.textContent='Sao chép link mời';
        copy.onclick=async()=>{
          try {await navigator.clipboard.writeText(field.value);copy.textContent='Đã sao chép'}
          catch {field.select();copy.textContent='Chọn Sao chép trên thiết bị'}
        };
        $('#links').append(field,copy);
      }
      if(!origins.length) $('#msg').textContent='Hãy kết nối Wi-Fi rồi tạo lại phòng.';
    }
    $('#role').textContent='';
    while(round===epoch) {
      const state=await api('sync',data.id,data.token,{seq:++seq,keys:consumeInput()});
      if(round!==epoch) return;
      game=state.game;
      if(state.ready) {
        if(mode!=='lan'){fightUI(true);$('#role').textContent='Bạn · '+fighters[chosen].name+' · P'+(mine+1)}
        mode='lan';
        $('#panel').hidden=true;
        if(game.winner!==null) {finish();return}
      }
      await new Promise(r=>setTimeout(r,state.ready ? 45 : 500));
    }
  } catch(e) {
    if(round!==epoch) return;
    mode='error';
    panel('Mất kết nối',e.message||'Kiểm tra máy chủ và Wi-Fi.',[['Về menu',leave]]);
  }
}
function selectFighter(kind) {
  mode='select';
  $('#eyebrow').textContent='CHỌN VÕ SĨ';
  $('#portrait').src='/'+chosen+'.png';
  const info=fighters[chosen];
  panel(info.name,info.move+' · '+info.hint,[
    [kind==='solo'?'Vào trận':kind==='host'?'Tạo phòng':'Sẵn sàng',()=>{
      if(kind==='solo') solo();
      else {$('#eyebrow').textContent='PHÒNG ĐẤU';lan(kind==='guest'?new URLSearchParams(location.search).get('room'):null)}
    }],
    ['Quay lại',menu]
  ]);
  for(const [id,f] of Object.entries(fighters)){
    const btn=document.createElement('button');
    const img=document.createElement('img');
    img.src='/'+id+'-face.png';img.alt='';
    btn.append(img,f.name);
    btn.setAttribute('aria-pressed',String(id===chosen));
    btn.onclick=()=>{chosen=id;selectFighter(kind);$('#roster button[aria-pressed=true]').focus()};
    $('#roster').append(btn);
  }
}
function menu() {
  mode='menu';
  $('#role').textContent='';
  $('#quit').hidden=true;
  $('#eyebrow').textContent='ĐẤU TRƯỜNG PIXEL';
  $('#portrait').src='/rex.png';
  const invite=new URLSearchParams(location.search).get('room');
  panel('Neon Duel',invite?'Bạn nhận được lời mời giao đấu.':'',invite?
    [['Chọn võ sĩ',()=>selectFighter('guest')],['Bỏ qua',leave]]:
    [['Đấu với máy',()=>selectFighter('solo')],['Mời bạn đấu',()=>selectFighter('host')]]);
}
$('#quit').onclick=leave;
if(new URLSearchParams(location.search).get('room')) selectFighter('guest');
else menu();
draw();
