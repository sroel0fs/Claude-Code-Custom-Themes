// build per-group visibility + rects for a lottie clip; output compact JSON
const fs=require('fs');
function load(file){
  const d=JSON.parse(fs.readFileSync(file,'utf8'));
  const groups=[];
  for(const L of d.layers){
    for(const g of L.shapes.filter(s=>s.ty==='gr')){
      const fl=g.it.find(i=>i.ty==='fl');
      const rects=g.it.filter(i=>i.ty==='rc').map(r=>{const [cx,cy]=r.p.k;const [w,h]=r.s.k;return [cx-w/2,cy-h/2,w,h]});
      const o=fl.o;let vis=[];
      if(o.a){const ks=o.k;for(let i=0;i<ks.length;i++){if(ks[i].s[0]>50){const on=ks[i].t;const off=i+1<ks.length?ks[i+1].t:d.op;vis.push([on,off])}}}
      else if(o.k>50)vis.push([0,d.op]);
      groups.push({layer:L.nm,color:fl.c.k.slice(0,3),rects,vis});
    }
  }
  return {nm:d.nm,op:d.op,fr:d.fr,groups};
}
module.exports=load;
if(require.main===module){
  const c=load(process.argv[2]);
  console.log(c.nm,'frames',c.op,'groups',c.groups.length);
  const sym={black:'#',orange:'O',dark_orange:'d',color_3:'g'};
  const fs_=process.argv.slice(3).map(Number);
  for(const f of fs_){
    const G=Array.from({length:40},()=>Array(56).fill('.'));
    for(const g of c.groups){if(!g.vis.some(([a,b])=>f>=a&&f<b))continue;
      for(const [x,y,w,h] of g.rects)for(let yy=Math.round(y/50);yy<Math.round((y+h)/50);yy++)for(let xx=Math.round(x/50);xx<Math.round((x+w)/50);xx++)if(G[yy]&&xx>=0&&xx<56)G[yy][xx]=sym[g.layer]||'?';}
    const rows=G.map(r=>r.join(''));
    console.log('--- frame',f);
    console.log(rows.filter(r=>/[^.]/.test(r)).map(r=>r.slice(12,52)).join('\n'));
  }
}
