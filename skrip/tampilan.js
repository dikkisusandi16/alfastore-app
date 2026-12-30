(function(){
if(window.__view)return;
var KUNCI=['oh custom','label price','pps per plu','cek kiriman'];
var diubah=[];
function diHalamanAwal(){
var t=(document.body.innerText||'').toLowerCase();
if(!KUNCI.every(function(k){return t.indexOf(k)>=0;}))return false;
var semua=document.body.getElementsByTagName('*');
for(var i=0;i<semua.length;i++){
var e=semua[i];
if(e.children.length||KUNCI.indexOf((e.textContent||'').trim().toLowerCase())<0)continue;
var r=e.getBoundingClientRect();
if(!r.width)continue;
var x=r.left+r.width/2,y=r.top+r.height/2;
if(x<0||y<0||x>innerWidth||y>innerHeight)return true;
var kena=document.elementFromPoint(x,y);
return !!kena&&(e.contains(kena)||kena.contains(e));
}
return false;
}
function lebarkan(){
var el=document.querySelectorAll('body,body>*,body>*>*,body>*>*>*');
Array.prototype.forEach.call(el,function(e){
var s=getComputedStyle(e),m=s.maxWidth;
if(s.position==='fixed'||m.slice(-2)!=='px')return;
if(parseFloat(m)<300||parseFloat(m)>900||e.offsetHeight<innerHeight*0.6)return;
diubah.push([e,e.style.cssText]);
e.style.setProperty('max-width','100%','important');
e.style.setProperty('width','100%','important');
});
}
function kembalikan(){diubah.forEach(function(a){a[0].style.cssText=a[1];});diubah=[];}
function atur(){
if(!document.body)return;
var mode=window.__mode||'auto';
var hp=mode==='hp'||(mode==='auto'&&(!!document.querySelector('input[type=password]')||diHalamanAwal()));
var isi=hp?'width=device-width, initial-scale=1':'width=1024, initial-scale='+(screen.width/1024).toFixed(3);
var m=document.querySelector('meta[name=viewport]');
if(!m){m=document.createElement('meta');m.name='viewport';document.head.appendChild(m);}
if(m.content!==isi)m.content=isi;
if(hp)kembalikan();else lebarkan();
}
window.__view=atur;
atur();
setInterval(atur,400);
document.addEventListener('click',function(){setTimeout(atur,80);},true);
})();
