// Local adapter for the same Worker used online. Requires Node.js 22.13+.
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import './build.mjs';
const {default:worker}=await import('./dist/server/index.js');
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(fileURLToPath(new URL('./drizzle/0000_rooms.sql',import.meta.url)),'utf8'));
const DB={
  prepare(sql) {
    return {bind(...params) {
      const query=db.prepare(sql);
      return {run:()=>({meta:query.run(...params)}),first:()=>query.get(...params)};
    }};
  },
  batch(statements) {
    db.exec('BEGIN');
    try {const results=statements.map(s=>s.run());db.exec('COMMIT');return results}
    catch(error){db.exec('ROLLBACK');throw error}
  }
};
const port=Number(process.env.PORT||8080);
http.createServer(async(req,res)=>{
  try {
    const request=new Request(new URL(req.url,'http://localhost'),{method:req.method,headers:req.headers});
    const result=await worker.fetch(request,{DB});
    res.writeHead(result.status,Object.fromEntries(result.headers));
    res.end(Buffer.from(await result.arrayBuffer()));
  } catch(error){console.error(error);res.writeHead(500);res.end('Server error')}
}).listen(port,()=>console.log('Neon Duel: http://localhost:'+port));
