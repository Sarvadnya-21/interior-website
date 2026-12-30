// Small PDF writer for quotations (A4, Helvetica). No library needed.
function quotePDF(q,co,cust,sum){
const cv=document.createElement('canvas').getContext('2d');
const W=(s,z,b)=>{cv.font=`${b?'bold ':''}100px Helvetica, Arial, "Liberation Sans", sans-serif`;return cv.measureText(s).width*z/100};
const clean=s=>String(s??'').replace(/₹\s?/g,'Rs. ').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/[^\x20-\x7e\xa0-\xff\n]/g,'?');
const amt=n=>'Rs. '+money(n).replace(/₹\s?/,'');
let pages=[],c,y;
const text=(s,x,yy,z=10,b=0,right=0,col='0.16 0.07 0.09')=>{s=clean(s);if(right)x-=W(s,z,b);c.push(`${col} rg BT /F${b?2:1} ${z} Tf ${x.toFixed(2)} ${yy.toFixed(2)} Td (${s.replace(/[\\()]/g,'\\$&')}) Tj ET`)};
const wrap=(s,w,z)=>{const out=[];for(const para of clean(s).split('\n')){let l='';for(let word of para.split(/\s+/)){while(W(word,z)>w){let k=word.length;while(k>1&&W(word.slice(0,k),z)>w)k--;if(l){out.push(l);l=''}out.push(word.slice(0,k));word=word.slice(k)}if(l&&W(l+' '+word,z)>w){out.push(l);l=word}else l=l?l+' '+word:word}out.push(l)}return out};
const rule=yy=>c.push(`0.85 0.76 0.74 RG 0.7 w 45 ${yy} m 550 ${yy} l S`);
const page=()=>{c=[];pages.push(c);y=790};
const need=h=>{if(y-h<50){page();head()}};
const head=()=>{text('Item',45,y,9,1);text('Qty',345,y,9,1,1);text('Unit',358,y,9,1);text('Rate',465,y,9,1,1);text('Amount',550,y,9,1,1);rule(y-7);y-=22};
page();c.push('0.353 0.102 0.169 rg 0 752 595 90 re f');
text(co.name,45,798,20,1,0,'1 1 1');text([co.phone,co.email].filter(Boolean).join('  |  '),45,778,10,0,0,'1 1 1');text('Quotation',550,798,16,1,1,'1 1 1');text(q.no,550,778,10,0,1,'1 1 1');
y=726;text('Prepared for',45,y,9);text('Date: '+dt(q.date),550,y,10,0,1);y-=15;text(cust.name||'',45,y,12,1);text('Valid until: '+dt(q.valid),550,y,10,0,1);y-=14;
for(const l of wrap([cust.phone,cust.address].filter(Boolean).join(', '),330,10)){text(l,45,y);y-=13}
y-=18;head();
for(const i of q.items){const L=wrap(i.desc,255,10);need(L.length*13+8);const y0=y;L.forEach((l,k)=>text(l,45,y0-k*13));text(String(i.qty),345,y0,10,0,1);text(i.unit||'',358,y0);text(amt(i.rate),465,y0,10,0,1);text(amt(i.qty*i.rate),550,y0,10,0,1);y-=L.length*13+3;rule(y+4);y-=10}
need(80);text('Subtotal',400,y);text(amt(sum.sub),550,y,10,0,1);y-=17;if(sum.disc){text('Discount',400,y);text('- '+amt(sum.disc),550,y,10,0,1);y-=17}text('Total',400,y,13,1);text(amt(sum.total),550,y,13,1,1);y-=34;
for(const s of [q.notes,co.terms].filter(Boolean)){for(const l of wrap(s,500,10)){if(y<50)page();text(l,45,y);y-=13}y-=8}
if(co.address)for(const l of wrap(co.address,500,9)){if(y<50)page();text(l,45,y,9);y-=12}
const o=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>5+i*2+' 0 R').join(' ')}]>>`,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'];
pages.forEach((p,i)=>{const s=p.join('\n');o.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6+i*2} 0 R>>`,`<</Length ${s.length}>>\nstream\n${s}\nendstream`)});
let out='%PDF-1.4\n',at=[];o.forEach((b,i)=>{at.push(out.length);out+=`${i+1} 0 obj\n${b}\nendobj\n`});const xr=out.length;
out+=`xref\n0 ${o.length+1}\n0000000000 65535 f \n${at.map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${o.length+1}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`;
return new Blob([Uint8Array.from(out,ch=>ch.charCodeAt(0))],{type:'application/pdf'})}
