import {readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs';
const read=name=>readFileSync(name,'utf8');
const assets={};
for(const [name,type] of Object.entries({'index.html':'text/html','client.js':'text/javascript','motion.js':'text/javascript','arena.js':'text/javascript','style.css':'text/css'})) {
  assets['/'+name]=[read('public/'+name),type];
}
for(const id of ['miku','rex','naruto','faker','muteki','gaim'].flatMap(name=>[name,name+'-frames',name+'-face'])) {
  assets['/'+id+'.png']=[readFileSync('public/'+id+'.png').toString('base64'),'image/png'];
}
assets['/']=assets['/index.html'];
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+read('public/arena.js')+'\n'+read('worker.mjs'));
mkdirSync('dist/.openai',{recursive:true});
cpSync('.openai/hosting.json','dist/.openai/hosting.json');
cpSync('drizzle','dist/.openai/drizzle',{recursive:true});
