const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
async function handle(req,env) {
  const url=new URL(req.url), path=url.pathname;
  if(req.method==='GET' && Object.hasOwn(assets,path)) {
    const [content,type]=assets[path];
    if(type==='image/png') return new Response(Uint8Array.from(atob(content),c=>c.charCodeAt(0)),{headers:{'Content-Type':type}});
    return new Response(content,{headers:{'Content-Type':type+'; charset=utf-8'}});
  }
  const token=req.headers.get('x-duel');
  if(req.method!=='POST'||!token) return json({error:'Đường dẫn không hợp lệ.'},404);
  const db=env.DB,now=Date.now(),id=url.searchParams.get('id');
  const requested=url.searchParams.get('fighter');
  const pick=Object.hasOwn(fighters,requested)?requested:'miku';
  if(path==='/create') {
    const room=crypto.randomUUID(),host=crypto.randomUUID();
    await db.batch([
      db.prepare('DELETE FROM rooms WHERE max(t0,t1) < ?').bind(now-3600000),
      db.prepare('INSERT INTO rooms(id,host,game,tick,t0,t1) VALUES(?,?,?,?,?,?)').bind(room,host,JSON.stringify(newMatch(pick,'rex')),now,now,now)
    ]);
    return json({id:room,token:host});
  }
  if(path==='/join') {
    const guest=crypto.randomUUID();
    const result=await db.prepare("UPDATE rooms SET guest=?,game=json_set(game,'$.players[1].id',?),t1=?,tick=?,rev=rev+1 WHERE id=? AND guest IS NULL AND t0>?").bind(guest,pick,now,now,id,now-30000).run();
    return result.meta.changes ? json({id,token:guest}) : json({error:'Phòng đã đóng hoặc đã đủ người.'},409);
  }
  if(path==='/leave') {
    await db.prepare("DELETE FROM rooms WHERE id=? AND (host=? OR guest=?) AND json_extract(game,'$.winner') IS NULL").bind(id,token,token).run();
    return json({});
  }
  if(path!=='/sync') return json({},404);
  const keys=Number(url.searchParams.get('keys'))&127;
  for(let attempt=0;attempt<8;attempt++) {
    const row=await db.prepare('SELECT * FROM rooms WHERE id=?').bind(id).first();
    if(!row || (row.host!==token && row.guest!==token)) return json({error:'Phòng đã đóng.'},404);
    const side=row.host===token?0:1;
    const game=JSON.parse(row.game);
    if(row.guest && game.winner===null && now-row['t'+(1-side)]>20000) return json({error:'Đối thủ đã mất kết nối.'},410);
    let tick=row.tick;
    if(row.guest) {
      const steps=Math.min(600,Math.floor((now-tick)*30/1000));
      for(let i=0;i<steps && game.winner===null;i++) {
        tick+=1000/30;
        step(game,[tick-row.t0<900?row.k0:0,tick-row.t1<900?row.k1:0]);
      }
    } else tick=now;
    const sql='UPDATE rooms SET game=?,tick=?,k'+side+'=?,t'+side+'=?,rev=rev+1 WHERE id=? AND rev=?';
    const result=await db.prepare(sql).bind(JSON.stringify(game),tick,keys,now,id,row.rev).run();
    if(result.meta.changes) return json({ready:!!row.guest,game});
  }
  return json({error:'Máy chủ đang bận.'},503);
}
export default {fetch:handle};
