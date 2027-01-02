/* RCVDA NEET dashboard — front end. Hand-built inline SVG, no external libraries.
 * For each .rcvda-neet container it loads neet-data.json (jsDelivr live, bundled fallback),
 * resolves colours from rcvda-core tokens (DESIGN.md hex fallback), tracks the estate's dark
 * mode, and renders KPIs, SVG charts and an SVG choropleth. AF palette for non-identity series. */
(function(){
"use strict";
var NS="http://www.w3.org/2000/svg";
var BOR=["DAR","HAR","MID","RED","STO"];
var NM={DAR:"Darlington",HAR:"Hartlepool",MID:"Middlesbrough",RED:"Redcar & Cleveland",STO:"Stockton-on-Tees"};
var LA_HEX={DAR:"#900030",HAR:"#248000",MID:"#EF8A00",RED:"#217887",STO:"#1D8AD7"};
var LA_HEX_D={DAR:"#C24A72",HAR:"#5AAE3A",MID:"#F2A133",RED:"#4FA3B2",STO:"#5AAEE6"};
var LA_TOKEN={DAR:"--la-darlington",HAR:"--la-hartlepool",MID:"--la-middlesbrough",RED:"--la-redcar-cleveland",STO:"--la-stockton"};
var GSSNM={E06000005:"DAR",E06000001:"HAR",E06000002:"MID",E06000003:"RED",E06000004:"STO"};
var AF_L=["#12436D","#28A197","#801650","#F46A25","#3D3D3D","#A285D1"];
var AF_D=["#6BA8D9","#39C2B0","#CC5E8F","#F5894F","#BFBFBF","#C3A9E8"];
var DRAMP=["#e6e6e6","#b0b0b0","#727272","#333333"]; /* AF single-hue grey sequential; pale (low) -> charcoal (high). Map draws a constant light plate so this reads the same in both themes */
var MAPPLATE="#f3f5f8"; /* fixed pale paper behind the choropleth, both themes (sequential greys need a light ground, like ONS/AF maps) */
var TAG={neet:{c:"#1f6fb2",nm:"NEET"},atrisk:{c:"#e68a00",nm:"At risk"},both:{c:"#2e8b4e",nm:"Both"}};
var GSS2BOR={E06000001:"HAR",E06000002:"MID",E06000003:"RED",E06000004:"STO",E06000005:"DAR"};
var VIC={
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  briefcase:'<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  "book-open":'<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  "map-pin":'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  library:'<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
  database:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>'
};
function vicon(n,sz){sz=sz||18;return '<svg class="vic" width="'+sz+'" height="'+sz+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(VIC[n]||"")+'</svg>';}
function rootOf(host){return host.closest?host.closest(".rcvda-neet"):null;}
function hidOf(host){var r=rootOf(host);if(!r||!host.id)return{};r._hid=r._hid||{};r._hid[host.id]=r._hid[host.id]||{};return r._hid[host.id];}
function selOf(host){var r=rootOf(host);return(r&&r._sel)||null;}
function dimB(host,code){var s=selOf(host);return(s&&code!==s)?0.18:1;}

function cvar(n,fb){var v="";try{v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();}catch(e){}return v||fb;}
function dark(){var t=document.documentElement.getAttribute("data-theme");if(t)return t==="dark";return !!(window.matchMedia&&matchMedia("(prefers-color-scheme:dark)").matches);}
function laCol(c){return dark()?LA_HEX_D[c]:cvar(LA_TOKEN[c],LA_HEX[c]);}
function tvCol(){return dark()?"#5A6BA8":"#2A3B72";} /* Tees Valley whole-area / combined total — DESIGN.md navy; never a single borough */
function af(i){return (dark()?AF_D:AF_L)[i];}
/* ---- Tees Valley whole-area aggregates: Σnumerator / Σdenominator from the PUBLISHED counts in the data
   payload (never derived in the browser by multiplying a rounded rate back out) ---- */
function tvSum(obj){return BOR.reduce(function(s,b){return s+(+obj[b]||0);},0);}
function tvSumK(obj,k){return BOR.reduce(function(s,b){return s+(+(obj[b]||[])[k]||0);},0);}
function tvRateCohort(numObj,denObj){var c=tvSum(numObj),d=tvSum(denObj);return d?Math.round(c/d*1000)/10:null;}
function tvRateK(numObj,denObj,k){var c=tvSumK(numObj,k),d=tvSumK(denObj,k);return d?Math.round(c/d*1000)/10:null;}
function tvYearSum(series){return series.yr.map(function(_,i){return BOR.reduce(function(s,b){return s+(+(series[b]||[])[i]||0);},0);});}
function tvYearAvg(series){return tvYearSum(series).map(function(v){return Math.round(v/BOR.length);});}
/* house display rule (WEB-PLATFORM.md): every percentage carries its numerator and denominator */
function pctTip(r,n,dn,unit,avg){var head=r+(avg?"% average":"%");if(n==null)return head;return head+" · "+commas(n)+(dn!=null?" of "+commas(dn):"")+(unit?" "+unit:"");}
function uiC(host){var cs=getComputedStyle(host);return{ink:cs.getPropertyValue("--n-ink").trim()||"#0e1f40",muted:cs.getPropertyValue("--n-muted").trim()||"#5a6b86",line:cs.getPropertyValue("--n-line").trim()||"#d9e0ea",mapbg:cs.getPropertyValue("--n-map-bg").trim()||"#e4e9ef"};}
function el(tag,at){var e=document.createElementNS(NS,tag);if(at)for(var k in at)e.setAttribute(k,at[k]);return e;}
function commas(n){return n==null?"—":Number(n).toLocaleString();}
function hx(h){h=h.replace("#","");return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function lerp(stops,t){t=Math.max(0,Math.min(1,t));var x=t*(stops.length-1),i=Math.min(stops.length-2,Math.floor(x)),f=x-i,a=hx(stops[i]),b=hx(stops[i+1]);return"rgb("+Math.round(a[0]+(b[0]-a[0])*f)+","+Math.round(a[1]+(b[1]-a[1])*f)+","+Math.round(a[2]+(b[2]-a[2])*f)+")";}

/* ---- shared tooltip ---- */
var TIP;
function tipEl(){if(!TIP){TIP=document.createElement("div");TIP.className="ntip";document.body.appendChild(TIP);}return TIP;}
function tipShow(host,evt,html){var t=tipEl();t.className="ntip";host.appendChild?0:0;t.innerHTML=html;t.style.opacity="1";tipMove(evt);}
function tipMove(evt){if(!TIP)return;var x=evt.clientX+14,y=evt.clientY+14;var w=TIP.offsetWidth,h=TIP.offsetHeight;if(x+w>innerWidth)x=evt.clientX-w-14;if(y+h>innerHeight)y=evt.clientY-h-14;TIP.style.left=x+"px";TIP.style.top=y+"px";}
function tipHide(){if(TIP)TIP.style.opacity="0";}
function hoverable(node,host,html){node.style.cursor="default";node.addEventListener("mouseenter",function(e){tipShow(host,e,html);});node.addEventListener("mousemove",tipMove);node.addEventListener("mouseleave",tipHide);}

/* ---- scales ---- */
function niceMax(v){if(v<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;var n=f<=1?1:f<=2?2:f<=5?5:10;return n*p;}
function ticks(lo,hi,n){var out=[],step=(hi-lo)/n;for(var i=0;i<=n;i++)out.push(lo+step*i);return out;}

/* ====== CHARTS ====== (viewBox-scaled; width:100% via CSS) */
var VBW=360, VBH=232, PADL=34, PADR=12, PADT=12, PADB=34;
function axes(svg,host,lo,hi,fmt,cats,tvLast){
  var c=uiC(host),pw=VBW-PADL-PADR,ph=VBH-PADT-PADB;
  ticks(lo,hi,4).forEach(function(tv){
    var y=PADT+ph-(tv-lo)/(hi-lo)*ph;
    svg.appendChild(el("line",{x1:PADL,y1:y,x2:VBW-PADR,y2:y,stroke:c.line,"stroke-width":1}));
    var tx=el("text",{x:PADL-5,y:y+3.5,"text-anchor":"end",fill:c.muted,"font-size":9});tx.textContent=fmt(tv);svg.appendChild(tx);
  });
  if(cats)cats.forEach(function(lab,i){var isTV=tvLast&&i===cats.length-1;var x=PADL+(i+0.5)/cats.length*pw;var tx=el("text",{x:x,y:VBH-PADB+13,"text-anchor":"middle",fill:isTV?tvCol():c.muted,"font-size":9,"font-weight":isTV?"700":"400"});tx.textContent=lab;svg.appendChild(tx);});
  return{pw:pw,ph:ph,x0:PADL,y0:PADT+ph,yFor:function(v){return PADT+ph-(v-lo)/(hi-lo)*ph;}};
}
function newSvg(host){var s=el("svg",{viewBox:"0 0 "+VBW+" "+VBH,class:"chart",role:"img"});host.innerHTML="";host.appendChild(s);return s;}

function barChart(host,o){ /* o:{values[],counts?,ref?{label,val},unit,pct,total?:{value,count,label}} */
  var items=BOR.map(function(b,i){return{code:b,name:NM[b],short:NM[b].split(/[\s-]/)[0],col:laCol(b),v:o.values[i],cnt:o.counts?o.counts[i]:null,dn:o.dens?o.dens[i]:null,tv:false};});
  var hasTV=!!(o.total&&o.total.value!=null);
  if(hasTV)items.push({code:"__TV",name:o.total.label||"Tees Valley",short:"Tees Valley",col:tvCol(),v:o.total.value,cnt:(o.total.count!=null?o.total.count:null),dn:(o.total.den!=null?o.total.den:null),tv:true});
  var s=newSvg(host),hi=niceMax(Math.max.apply(null,items.map(function(it){return it.v;}).concat(o.ref?[o.ref.val]:[]))),A=axes(s,host,0,hi,function(v){return (Math.round(v*10)/10)+(o.pct?"%":"");},items.map(function(it){return it.short;}),hasTV);
  var bw=A.pw/items.length*0.6;
  if(hasTV){var c0=uiC(host),dx=A.x0+(BOR.length)/items.length*A.pw;s.appendChild(el("line",{x1:dx,y1:PADT,x2:dx,y2:A.y0,stroke:c0.line,"stroke-width":1,"stroke-dasharray":"2 3"}));}
  items.forEach(function(it,i){
    var v=it.v,x=A.x0+(i+0.5)/items.length*A.pw-bw/2,y=A.yFor(v),h=A.y0-y;
    var r=el("rect",{x:x,y:y,width:bw,height:Math.max(0,h),rx:3,fill:it.col,"fill-opacity":it.tv?1:dimB(host,it.code)});
    hoverable(r,host,"<b>"+it.name+"</b>: "+pctTip(v,it.cnt,it.dn,o.unit,it.tv));
    s.appendChild(r);
  });
  if(o.ref){var c=uiC(host),yr=A.yFor(o.ref.val);s.appendChild(el("line",{x1:A.x0,y1:yr,x2:VBW-PADR,y2:yr,stroke:c.muted,"stroke-width":1.4,"stroke-dasharray":"5 4"}));
    var tx=el("text",{x:VBW-PADR,y:yr-3,"text-anchor":"end",fill:c.muted,"font-size":9});tx.textContent=o.ref.label;s.appendChild(tx);}
}
function groupedBar(host,o){ /* o:{groups:[{label,color,values,counts}], pct, unit, total?:{values,counts}, refs?:[{group,name,val,num,den}]} — refs draw a dashed England line per group, labelled in an extra end column */
  var hid=hidOf(host),visIdx=[];o.groups.forEach(function(g,gi){if(!hid[g.label])visIdx.push(gi);});
  var vis=visIdx.map(function(gi){return o.groups[gi];});
  var hasTV=!!(o.total&&o.total.values);
  var cats=BOR.map(function(b){return{code:b,short:NM[b].split(/[\s-]/)[0],tv:false};});
  if(hasTV)cats.push({code:"__TV",short:"Tees Valley",tv:true});
  var refs=(o.refs||[]).filter(function(r){return r.val!=null&&!hid[r.group];});
  if(refs.length)cats.push({code:"__ENG",short:"England",ref:true});
  var all=[];(vis.length?vis:o.groups).forEach(function(g){all=all.concat(g.values);});if(hasTV)all=all.concat(o.total.values);all=all.concat(refs.map(function(r){return r.val;}));
  var s=newSvg(host),hi=niceMax(Math.max.apply(null,all)),A=axes(s,host,0,hi,function(v){return (Math.round(v*10)/10)+(o.pct?"%":"");},cats.map(function(ct){return ct.short;}),hasTV);
  var gw=A.pw/cats.length*0.64,bw=gw/(vis.length||1);
  if(hasTV){var c0=uiC(host),dx=A.x0+(BOR.length)/cats.length*A.pw;s.appendChild(el("line",{x1:dx,y1:PADT,x2:dx,y2:A.y0,stroke:c0.line,"stroke-width":1,"stroke-dasharray":"2 3"}));}
  cats.forEach(function(ct,i){
    if(ct.ref)return;
    var gx=A.x0+(i+0.5)/cats.length*A.pw-gw/2,bi=ct.tv?-1:BOR.indexOf(ct.code);
    vis.forEach(function(g,j){
      var gi=visIdx[j];
      var v=ct.tv?o.total.values[gi]:g.values[bi];
      var cntv=ct.tv?(o.total.counts?o.total.counts[gi]:null):(g.counts?g.counts[bi]:null);
      var denv=ct.tv?(o.total.dens?o.total.dens[gi]:null):(g.dens?g.dens[bi]:null);
      var x=gx+j*bw,y=A.yFor(v),h=A.y0-y;
      var r=el("rect",{x:x,y:y,width:bw-1,height:Math.max(0,h),rx:2,fill:g.color,"fill-opacity":ct.tv?1:dimB(host,ct.code)});
      hoverable(r,host,"<b>"+(ct.tv?"Tees Valley":NM[ct.code])+" — "+g.label+"</b>: "+pctTip(v,cntv,denv,o.unit,ct.tv));
      s.appendChild(r);
    });
  });
  refs.forEach(function(r){
    var g=o.groups.filter(function(q){return q.label===r.group;})[0],y=A.yFor(r.val),x2=VBW-PADR,c=uiC(host),lx=A.x0+(cats.length-0.5)/cats.length*A.pw;
    s.appendChild(el("line",{x1:A.x0,y1:y,x2:x2,y2:y,class:"ref-halo","stroke-width":4}));
    s.appendChild(el("line",{x1:A.x0,y1:y,x2:x2,y2:y,stroke:g.color,"stroke-width":1.8,"stroke-dasharray":"5 3"}));
    [[r.name,13],[r.val+(o.pct?"%":""),4]].forEach(function(q,k){var t=el("text",{x:lx,y:y-q[1],"text-anchor":"middle",fill:k?c.ink:c.muted,"font-size":9,"font-weight":k?"700":"400"});t.textContent=q[0];s.appendChild(t);});
    var hit=el("line",{x1:A.x0,y1:y,x2:x2,y2:y,stroke:"transparent","stroke-width":9,"pointer-events":"stroke"});
    hoverable(hit,host,"<b>England — "+r.group+"</b>: "+pctTip(r.val,r.num,r.den,o.unit,false));s.appendChild(hit);
  });
  legend(host,o.groups.map(function(g){return{label:g.label,color:g.color};}));
}
function stackedBar(host,o){ /* o:{segs:[{label,color?|colorFn(code),counts:[perBor],tvCount}], dens:[perBor], tvDen, unit, fixedMax?, totalFmt?(total,coh)} — segments stack to a total per borough + TV */
  var cats=BOR.map(function(b){return{code:b,short:NM[b].split(/[\s-]/)[0],tv:false};});cats.push({code:"__TV",short:"Tees Valley",tv:true});
  function den(ci){return cats[ci].tv?o.tvDen:o.dens[BOR.indexOf(cats[ci].code)];}
  function cnt(si,ci){return cats[ci].tv?o.segs[si].tvCount:o.segs[si].counts[BOR.indexOf(cats[ci].code)];}
  function val(si,ci){var d=den(ci),c=cnt(si,ci);return (d&&c!=null)?c/d*100:0;}
  var totals=cats.map(function(ct,ci){var t=0;o.segs.forEach(function(s,si){t+=val(si,ci);});return t;});
  var s=newSvg(host),hi=niceMax(o.fixedMax||Math.max.apply(null,totals)),A=axes(s,host,0,hi,function(v){return (Math.round(v*10)/10)+"%";},cats.map(function(ct){return ct.short;}),true);
  var bw=A.pw/cats.length*0.6,c0=uiC(host),dx=A.x0+(BOR.length)/cats.length*A.pw;
  s.appendChild(el("line",{x1:dx,y1:PADT,x2:dx,y2:A.y0,stroke:c0.line,"stroke-width":1,"stroke-dasharray":"2 3"}));
  cats.forEach(function(ct,ci){
    var x=A.x0+(ci+0.5)/cats.length*A.pw-bw/2,cum=0,op=ct.tv?1:dimB(host,ct.code);
    o.segs.forEach(function(seg,si){
      var v=val(si,ci);if(v<=0){return;}
      var yb=A.yFor(cum),yt=A.yFor(cum+v),col=seg.colorFn?seg.colorFn(ct.code):seg.color;
      var r=el("rect",{x:x,y:yt,width:bw,height:Math.max(0,yb-yt),fill:col,"fill-opacity":op});
      hoverable(r,host,"<b>"+(ct.tv?"Tees Valley":NM[ct.code])+" — "+seg.label+"</b>: "+pctTip(Math.round(v*10)/10,cnt(si,ci),den(ci),o.unit,false));
      s.appendChild(r);cum+=v;
    });
    var ty=A.yFor(cum),lab=o.totalFmt?o.totalFmt(cum,den(ci)):(Math.round(cum*10)/10+"%");
    var tx=el("text",{x:x+bw/2,y:ty-4,"text-anchor":"middle",fill:c0.ink,"font-size":10,"font-weight":700});tx.textContent=lab;s.appendChild(tx);
  });
  legend(host,o.segs.map(function(sg){return{label:sg.label,color:sg.colorFn?sg.colorFn("STO"):sg.color};}));
}
function eaStack(host,o){ /* o:{cats:[{label,base}], segs:[{label,color}], rates:[[perCat]], counts:[[perCat|null]], unit} — a 100% stacked bar per category (e.g. Tees Valley vs England) */
  var s=newSvg(host),A=axes(s,host,0,100,function(v){return v+"%";},o.cats.map(function(c){return c.label;}),false);
  var bw=A.pw/o.cats.length*0.46;
  o.cats.forEach(function(ct,ci){
    var x=A.x0+(ci+0.5)/o.cats.length*A.pw-bw/2,cum=0;
    o.segs.forEach(function(seg,si){
      var v=o.rates[si][ci];if(v==null||v<=0){return;}
      var yb=A.yFor(cum),yt=A.yFor(cum+v),cnt=(o.counts&&o.counts[si])?o.counts[si][ci]:null;
      var r=el("rect",{x:x,y:yt,width:bw,height:Math.max(0,yb-yt),fill:seg.color});
      hoverable(r,host,"<b>"+ct.label+" — "+seg.label+"</b>: "+pctTip(Math.round(v*10)/10,cnt,cnt!=null?ct.base:null,o.unit,false));
      s.appendChild(r);cum+=v;
    });
  });
  legend(host,o.segs.map(function(sg){return{label:sg.label,color:sg.color};}));
}
function lineChart(host,o){ /* o:{labels, series:[{label,color,values,dash}], pct, sel} */
  var hid=hidOf(host),_bn={};BOR.forEach(function(b){_bn[NM[b]]=1;});
  var vis=o.series.filter(function(se){return !hid[se.label];});
  var all=[];vis.forEach(function(se){all=all.concat(se.values.filter(function(x){return x!=null;}));});if(!all.length)all=[0];
  var lo=o.zero?0:Math.floor(Math.min.apply(null,all)),hi=Math.ceil(Math.max.apply(null,all));
  if(hi-lo<2){hi=lo+2;}
  var s=newSvg(host),A=axes(s,host,lo,hi,function(v){return (Math.round(v*10)/10)+(o.pct?"%":"");},o.labels);
  vis.forEach(function(se){
    var _s=selOf(host),op=(_s&&_bn[se.label]&&se.label!==NM[_s])?0.16:1;
    var d="";se.values.forEach(function(v,i){if(v==null)return;var x=A.x0+(i/(o.labels.length-1))*A.pw,y=A.yFor(v);d+=(d?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);});
    s.appendChild(el("path",{d:d,fill:"none",stroke:se.color,"stroke-width":se.dash?1.4:(se.wide?2.8:2),"stroke-dasharray":se.dash||"","stroke-linejoin":"round","stroke-opacity":op}));
    if(!se.dash)se.values.forEach(function(v,i){if(v==null)return;var x=A.x0+(i/(o.labels.length-1))*A.pw,y=A.yFor(v);var ci=el("circle",{cx:x,cy:y,r:2.6,fill:se.color,"fill-opacity":op});
      var body=se.num?pctTip(v,se.num[i],se.den?se.den[i]:null,se.unit,false):(v+(o.pct?"%":""));
      hoverable(ci,host,"<b>"+se.label+"</b> "+o.labels[i]+": "+body);s.appendChild(ci);});
  });
  var _x=o.series.filter(function(se){return !_bn[se.label];});
  if(_x.length)legend(host,_x.map(function(se){return{label:se.label,color:se.color};}));
}
function legend(host,items){var hid=hidOf(host);var d=document.createElement("div");d.className="legend";
  d.innerHTML=items.map(function(it){var off=!!hid[it.label];return '<button type="button" class="legitem'+(off?" is-off":"")+'" data-l="'+gesc(it.label)+'" aria-pressed="'+(off?"false":"true")+'"><i style="background:'+it.color+'"></i>'+it.label+'</button>';}).join("");
  d.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var l=b.getAttribute("data-l");hid[l]=!hid[l];var r=rootOf(host);if(r&&r._redraw)r._redraw();});
  host.appendChild(d);}
function scatter(host,o){ /* o:{points:[{code,x,y}], xTitle, xMax} */
  var s=newSvg(host),c=uiC(host),pw=VBW-PADL-PADR,ph=VBH-PADT-PADB;
  var ys=o.points.map(function(p){return p.y;}),hiY=Math.ceil(Math.max.apply(null,ys)),loY=Math.floor(Math.min.apply(null,ys));if(hiY-loY<2)hiY=loY+2;
  ticks(loY,hiY,4).forEach(function(tv){var y=PADT+ph-(tv-loY)/(hiY-loY)*ph;s.appendChild(el("line",{x1:PADL,y1:y,x2:VBW-PADR,y2:y,stroke:c.line,"stroke-width":1}));var tx=el("text",{x:PADL-5,y:y+3.5,"text-anchor":"end",fill:c.muted,"font-size":9});tx.textContent=(Math.round(tv*10)/10)+"%";s.appendChild(tx);});
  [0,o.xMax/2,o.xMax].forEach(function(xv){var x=PADL+xv/o.xMax*pw;var tx=el("text",{x:x,y:VBH-PADB+13,"text-anchor":"middle",fill:c.muted,"font-size":9});tx.textContent=xv;s.appendChild(tx);});
  var xt=el("text",{x:PADL+pw/2,y:VBH-3,"text-anchor":"middle",fill:c.muted,"font-size":9});xt.textContent=o.xTitle;s.appendChild(xt);
  o.points.forEach(function(p){var x=PADL+p.x/o.xMax*pw,y=PADT+ph-(p.y-loY)/(hiY-loY)*ph;var _s=selOf(host),dm=(_s&&p.code!==_s);
    var ci=el("circle",{cx:x,cy:y,r:7,fill:laCol(p.code),"fill-opacity":dm?0.16:0.95,stroke:"#fff","stroke-width":1.6,"stroke-opacity":dm?0.3:1});
    hoverable(ci,host,"<b>"+NM[p.code]+"</b>: "+pctTip(p.y,p.num,p.den,o.unit,false)+" · risk "+p.x);s.appendChild(ci);});
}

/* ====== SVG CHOROPLETH ====== */
function eachCoord(g,cb){function r(ring){ring.forEach(function(c){cb(c[0],c[1]);});}if(g.type==="Polygon")g.coordinates.forEach(r);else if(g.type==="MultiPolygon")g.coordinates.forEach(function(p){p.forEach(r);});}
function makeProj(geo,W,H,pad){var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;geo.features.forEach(function(f){eachCoord(f.geometry,function(lo,la){if(lo<mnx)mnx=lo;if(lo>mxx)mxx=lo;if(la<mny)mny=la;if(la>mxy)mxy=la;});});
  var k=Math.cos((mny+mxy)/2*Math.PI/180),lonS=(mxx-mnx)*k,latS=(mxy-mny),iw=W-2*pad,ih=H-2*pad,s=Math.min(iw/lonS,ih/latS),ox=pad+(iw-lonS*s)/2,oy=pad+(ih-latS*s)/2;
  return function(lo,la){return[ox+(lo-mnx)*k*s,oy+(mxy-la)*s];};}
function pathD(g,proj){var d="";function r(ring){ring.forEach(function(c,i){var p=proj(c[0],c[1]);d+=(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1);});d+="Z";}if(g.type==="Polygon")g.coordinates.forEach(r);else if(g.type==="MultiPolygon")g.coordinates.forEach(function(p){p.forEach(r);});return d;}
function polyArea(g){function ra(r){var a=0;for(var i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(a/2);}var t=0;if(g.type==="Polygon")g.coordinates.forEach(function(r){t+=ra(r);});else if(g.type==="MultiPolygon")g.coordinates.forEach(function(p){p.forEach(function(r){t+=ra(r);});});return t;}
function donut(parent,cx,cy,progs){
  var n=progs.length,R=9+n*1.7,r0=R*0.5;
  parent.appendChild(el("circle",{cx:cx,cy:cy,r:R+1.5,fill:"#ffffff","fill-opacity":0.96}));
  progs.forEach(function(p,i){
    var a0=i/n*2*Math.PI-Math.PI/2,a1=(i+1)/n*2*Math.PI-Math.PI/2,
        x0=cx+R*Math.cos(a0),y0=cy+R*Math.sin(a0),x1=cx+R*Math.cos(a1),y1=cy+R*Math.sin(a1),
        lg=(a1-a0)>Math.PI?1:0;
    parent.appendChild(el("path",{d:"M"+cx+" "+cy+" L"+x0.toFixed(1)+" "+y0.toFixed(1)+" A"+R+" "+R+" 0 "+lg+" 1 "+x1.toFixed(1)+" "+y1.toFixed(1)+" Z",fill:(TAG[p.t]||TAG.both).c,"fill-opacity":0.95}));
  });
  parent.appendChild(el("circle",{cx:cx,cy:cy,r:r0,fill:"#ffffff"}));
  var t=el("text",{x:cx,y:cy+3.3,"text-anchor":"middle","font-size":10,"font-weight":"700",fill:"#243244"});t.textContent=n;parent.appendChild(t);
  var hit=el("circle",{cx:cx,cy:cy,r:R+2,fill:"transparent"});parent.appendChild(hit);return{hit:hit,R:R};
}
function choropleth(host,geo,D,sel){
  var cl=D.claimant,prov=D.provision||{providers:[],linked:[]};
  var W=760,H=440,s=el("svg",{viewBox:"0 0 "+W+" "+H,class:"chart",role:"img","aria-label":"Tees Valley boroughs by 16-24 claimant rate with re-engagement provision"});
  host.innerHTML="";host.appendChild(s);
  s.appendChild(el("rect",{x:0,y:0,width:W,height:H,rx:10,fill:MAPPLATE}));
  var proj=makeProj(geo,W,H,14),rate=cl.demand_16_24_rate,lo=cl.eng_16_24,hi=Math.max.apply(null,BOR.map(function(b){return rate[b];}));
  /* paint largest-area borough FIRST (bottom), smallest LAST (top), so small central
     boroughs like Middlesbrough keep their outline instead of being washed out by neighbours */
  var feats=geo.features.slice().map(function(f){var code=GSSNM[f.properties.LAD26CD];return{f:f,code:code,a:polyArea(f.geometry)};}).filter(function(x){return x.code;});
  feats.sort(function(a,b){return b.a-a.a;});
  feats.forEach(function(x){var dm=(sel&&x.code!==sel);
    var v=rate[x.code],t=(v-lo)/(hi-lo),fill=lerp(DRAMP,t),border=laCol(x.code);
    var p=el("path",{d:pathD(x.f.geometry,proj),fill:fill,"fill-opacity":dm?0.3:0.9,stroke:border,"stroke-width":dm?1.2:2.4,"stroke-opacity":dm?0.4:1,"stroke-linejoin":"round"});
    hoverable(p,host,"<b>"+NM[x.code]+"</b>: "+v+"% claiming · "+commas(cl.demand_16_24_count[x.code])+(cl.pop_16_24?" of "+commas(cl.pop_16_24[x.code])+" aged 16–24":""));
    s.appendChild(p);
  });
  var pos={};prov.providers.forEach(function(pr){pos[pr.name]=proj(pr.lng,pr.lat);});
  (prov.linked||[]).forEach(function(pair){var a=pos[pair[0]],b=pos[pair[1]];if(a&&b)s.appendChild(el("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:laCol("RED"),"stroke-width":1.4,"stroke-dasharray":"4 4","stroke-opacity":0.8}));});
  prov.providers.forEach(function(pr){var p=pos[pr.name];var d=donut(s,p[0],p[1],pr.programmes);
    var mix={};pr.programmes.forEach(function(x){mix[x.t]=(mix[x.t]||0)+1;});
    var parts=Object.keys(mix).map(function(k){return mix[k]+" "+(TAG[k]||{nm:k}).nm;}).join(", ");
    hoverable(d.hit,host,"<b>"+pr.name+"</b>: "+pr.programmes.length+" programmes · "+parts);});
}

/* ====== DATA LOAD ====== */
function loadJSON(src,fb){
  return fetch(src,{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json();}).catch(function(){return fb?fetch(fb,{cache:"no-store"}).then(function(r){return r.json();}):Promise.reject();});
}

/* ====== RENDER ====== */
function kpi(k,v,n){return '<div class="kpi"><div class="k">'+k+'</div><div class="v">'+v+'</div><div class="n">'+n+'</div></div>';}
var SRCLINKS=[
  ["DfE Key Stage 4 destination measures 2024/25","https://explore-education-statistics.service.gov.uk/find-statistics/key-stage-4-destination-measures/2024-25"],
  ["DfE school census &amp; pupil absence 2024/25","https://explore-education-statistics.service.gov.uk/find-statistics/pupil-absence-in-schools-in-england/2024-25"],
  ["DfE pupil absence in schools","https://explore-education-statistics.service.gov.uk/find-statistics/pupil-absence-in-schools-in-england/2024-25"],
  ["DfE Participation &amp; NEET","https://explore-education-statistics.service.gov.uk/find-statistics/participation-in-education-training-and-neet-age-16-to-17-by-local-authority/2025-26"],
  ["ONS Claimant Count via Nomis","https://www.nomisweb.co.uk/"]
];
function linkSrc(s){for(var i=0;i<SRCLINKS.length;i++){var n=SRCLINKS[i][0],u=SRCLINKS[i][1];if(s.indexOf(n)>=0){s=s.split(n).join('<a href="'+u+'" target="_blank" rel="noopener">'+n+'</a>');}}return s;}
function panel(id,title,sub,src){return '<div class="panel"><h3>'+title+'</h3><p class="sub">'+sub+'</p><div class="chart-host" id="'+id+'"></div><p class="src">Source: '+linkSrc(src)+'</p></div>';}

function renderCoverage(host,D){
  var cl=D.claimant,prov=D.provision||{providers:[]};
  var pop=cl.pop_16_24||{};
  var rows=BOR.map(function(b){
    var dem=cl.demand_16_24_count[b]||0,provs=prov.providers.filter(function(p){return GSS2BOR[p.gss]===b;});
    var progs=provs.reduce(function(s,p){return s+p.programmes.length;},0),per=progs?Math.round(dem/progs):null;
    return{b:b,dem:dem,den:pop[b]||null,rate:cl.demand_16_24_rate[b],progs:progs,per:per};
  }).sort(function(a,b){return b.dem-a.dem;});
  var maxGap=Math.max.apply(null,rows.filter(function(r){return r.per!=null;}).map(function(r){return r.per;}).concat([0]));
  var totDem=rows.reduce(function(s,r){return s+r.dem;},0),totProg=rows.reduce(function(s,r){return s+r.progs;},0),totPer=totProg?Math.round(totDem/totProg):null,totPop=tvSum(pop),tvRate=totPop?Math.round(totDem/totPop*1000)/10:null;
  var claim=function(n,dn){return dn?commas(n)+' of '+commas(dn):commas(n);};
  host.innerHTML='<div class="covwrap"><table class="covtbl"><thead><tr><th>Borough</th><th>16–24 rate</th><th>Claimants of 16–24s</th><th>Pro&shy;grammes</th><th>Per pro&shy;gramme</th></tr></thead><tbody>'+
    rows.map(function(r){var wide=(r.per!=null&&r.per===maxGap);
      return '<tr'+(wide?' style="background:rgba(230,138,0,.13)"':'')+'><td><span class="bn"><i style="background:'+laCol(r.b)+'"></i>'+NM[r.b]+'</span></td><td>'+r.rate+'%</td><td>'+claim(r.dem,r.den)+'</td><td>'+r.progs+'</td><td><b>'+(r.per!=null?commas(r.per):"—")+'</b></td></tr>';}).join("")+'</tbody>'+
    '<tfoot><tr class="tvtot"><td><span class="bn"><i style="background:'+tvCol()+'"></i><span>Tees Valley <small class="tvq">(average rate, total claimants of 16–24 population)</small></span></span></td><td>'+(tvRate!=null?tvRate+"%":"—")+'</td><td>'+claim(totDem,totPop||null)+'</td><td>'+totProg+'</td><td><b>'+(totPer!=null?commas(totPer):"—")+'</b></td></tr></tfoot></table></div>';
  var byGap=rows.filter(function(r){return r.per!=null;}).sort(function(a,b){return b.per-a.per;});
  if(byGap.length){var p=document.createElement("p");p.className="src";p.style.borderTop="0";p.style.paddingTop="6px";
    p.textContent=NM[byGap[0].b]+" carries the widest gap — about "+commas(byGap[0].per)+" young claimants per programme (programme counts, not learner numbers).";host.appendChild(p);}
}
function glossPanel(host){
  if(!host)return;
  if(!GMAP||!GMAP.entries||!GMAP.entries.length){host.innerHTML='';return;}
  host.innerHTML='<dl class="gloss">'+GMAP.entries.map(function(e){
    var ab=(e.abbr&&e.abbr!==e.term)?' <span class="gl-abbr">('+gesc(e.abbr)+')</span>':'';
    var src=e.source_url?'<span class="gl-src"><a href="'+gesc(e.source_url)+'" target="_blank" rel="noopener">'+gesc(e.source||"Source")+'</a></span>':'';
    return '<dt>'+gesc(e.term)+ab+'</dt><dd>'+gesc(e.definition)+' '+src+'</dd>';
  }).join("")+'</dl>';
}
function render(host,D,geo){
  var ne=D.neet,cl=D.claimant,sc=D.schools,ea=D.econ;
  var trend=(ne.by_year.STO[ne.by_year.STO.length-1]-ne.by_year.STO[0]).toFixed(1);
  host.innerHTML=
    (host.getAttribute("data-title")?'<h1>'+host.getAttribute("data-title")+'</h1>':'')+
    '<p class="lede">A living view of 16–18 and 18–24 NEET across the five boroughs, computed from the held data (DfE participation &amp; NEET '+ne.period+'; ONS/Nomis claimant count '+cl.period+'). Figures refresh as the source releases do.</p>'+
    '<div class="borkey" role="group" aria-label="Focus a borough"><span class="borkey-lab">Boroughs</span>'+
      '<button type="button" class="borchip tv'+(host._sel?"":" is-active")+'" data-bor="" aria-pressed="'+(host._sel?"false":"true")+'"><i style="background:'+tvCol()+'"></i>Tees Valley</button>'+
      BOR.map(function(b){var on=host._sel===b;return '<button type="button" class="borchip'+(on?" is-active":"")+'" data-bor="'+b+'" aria-pressed="'+(on?"true":"false")+'"><i style="background:'+laCol(b)+'"></i>'+NM[b]+'</button>';}).join("")+
    '</div>'+
    '<div class="kpis">'+
      kpi("Highest 16–18 NEET+NK",ne.rate.STO+"%","Stockton · "+commas(ne.count.STO)+" of "+commas(ne.cohort.STO)+" · England "+ne.eng+"%")+
      kpi("Stockton since "+ne.by_year.yr[0],(trend>=0?"+":"")+trend+"pp","16–18 NEET+NK")+
      kpi("Highest 18–24 claimant",cl.rate_18_24.STO+"%","Stockton · "+commas(cl.count_18_24.STO)+" of "+commas(cl.pop_18_24?cl.pop_18_24.STO:null)+" · England "+cl.eng_18_24+"%")+
      kpi("Latest NEET release",ne.period,"DfE participation &amp; NEET")+
    '</div>'+
    '<div class="band"><h3>'+vicon("users")+'16–18 NEET</h3><div class="rule"></div></div>'+
    '<div class="grid">'+
      panel("c-rate","Current NEET &amp; not known, "+ne.period,"Each bar splits <b>known to be NEET</b> and <b>not known</b>; together they are the NEET‑or‑not‑known rate (labelled on top) — the comparable figure across authorities. England "+ne.eng+"%.","DfE Participation &amp; NEET (16–17 by LA), "+ne.period)+
      panel("c-year","Historic NEET+NK by year","Calendar years "+ne.by_year.yr[0]+"–"+ne.period+".","DfE Participation &amp; NEET (16–17 by LA)")+
      panel("c-age","By age — 16 vs 17","The 16→17 transition is where NEET climbs.","DfE Participation &amp; NEET (16–17 by LA), "+ne.period)+
      panel("c-sex","By sex","Males more likely to be NEET or not known in four of the five authorities; level in Stockton.","DfE Participation &amp; NEET (16–17 by LA), "+ne.period)+
      panel("c-send","By SEND, "+ne.by_send.year,"Young people with SEND — especially those with an EHC plan — are far more likely to be NEET or not known.","DfE Participation &amp; NEET (16–17 by LA), "+ne.by_send.year)+
      panel("c-risk","Risk vs NEET","Composite disadvantage risk (x) against NEET+NK rate (y).","NEET+NK: DfE Participation &amp; NEET, "+ne.period+"; risk score derived from the deprivation &amp; absence indicators")+
    '</div>'+
    '<div class="band"><h3>'+vicon("briefcase")+'18–24 NEET</h3><div class="rule"></div></div>'+
    '<div class="grid">'+
      panel("c-cr","Current 18–24 claimant rate, "+cl.period,"Every authority above England ("+cl.eng_18_24+"%) and NE ("+cl.ne_18_24+"%).","ONS Claimant Count via Nomis + ONS population, "+cl.period)+
      panel("c-cc","Historic youth claimant count","18–24 claimants, October each year.","ONS Claimant Count via Nomis")+
      panel("c-ea","18–24 economic activity, "+ea.period,"Lower employment and higher unemployment than England; about a quarter are in full‑time education. Local‑authority breakdown isn’t published (APS sample sizes), so Tees Valley vs England only.","ONS LFS / Annual Population Survey — young people aged 16–24 (table A06), "+ea.period)+
    '</div>'+
    '<div class="band"><h3>'+vicon("book-open")+'16–18 context</h3><div class="rule"></div></div>'+
    '<div class="grid">'+
      panel("c-dest","Destinations after Year 11 (KS4)","Where 16‑year‑olds go on leaving Year 11. FE college dominates; FE = "+sc.fe_national+"% nationally.","DfE Key Stage 4 destination measures 2023/24")+
      panel("c-dest19","Destinations after 16–19 study","Where young people go on finishing college/sixth form (~age 18). "+sc.dest1619.tv.notrec.toLocaleString()+" across Tees Valley had no sustained destination.","DfE 16–19 destination measures "+sc.dest1619.period)+
      panel("c-fsm","Structural disadvantage","FSM-ever vs persistent absence. Dashed lines show the England rate for each.","DfE school census &amp; pupil absence 2024/25")+
      panel("c-abs","Historic overall absence by year","All five improving and converging.","DfE pupil absence in schools, to 2024/25")+
    '</div>'+
    '<div class="band"><h3>'+vicon("map-pin")+'Re-engagement provision</h3><div class="rule"></div></div>'+
    '<div class="maprow">'+
      '<div class="panel wide"><h3>Provision against need</h3><p class="sub">Borough shading = 16–24 claimant rate (need), floor = England ('+cl.eng_16_24+'%). Markers show each provider’s programmes, split NEET / at-risk / both; size by programme count.</p>'+
        '<div class="mapwrap"><div class="chart-host" id="c-map"></div></div>'+
        '<div class="legend" id="map-leg"></div>'+
        '<p class="src">Source: '+linkSrc('ONS Claimant Count via Nomis + ONS population, '+cl.period+'; provision from the FE+ deck (programme counts, not learner numbers). Boundaries ONS LAD (GSS-keyed).')+'</p></div>'+
      '<div class="panel wide"><h3>Need vs provision</h3><div id="c-cov"></div></div>'+
    '</div>'+
    '<div class="band"><h3>'+vicon("library")+'Glossary</h3><div class="rule"></div></div>'+
    '<div class="glosswrap" id="c-gloss"></div>'+
    '<div class="foot">'+vicon("database",16)+'<div><b>A living dashboard.</b> Figures are read from the open-data repo <a href="https://github.com/rcvda/tees-valley-neet" target="_blank" rel="noopener">rcvda/tees-valley-neet</a> and refresh on each source’s own cycle — DfE NEET &amp; participation annually (published early July, from a December–February snapshot); the ONS claimant count monthly — as new releases are folded in; terms are defined in the shared <a href="https://github.com/rcvda/rcvda-glossary" target="_blank" rel="noopener">RCVDA glossary</a>. Underlying DfE and ONS data under the Open Government Licence v3.0; compiled by RCVDA (data CC BY 4.0). <b>Cite this data:</b> <a href="https://doi.org/10.5281/zenodo.25157242" target="_blank" rel="noopener">doi.org/10.5281/zenodo.25157242</a>.</div></div>';

  stackedBar(host.querySelector("#c-rate"),{unit:"young people",dens:BOR.map(function(b){return ne.cohort[b];}),tvDen:tvSum(ne.cohort),segs:[{label:"Known to be NEET",color:af(0),counts:BOR.map(function(b){return ne.known[b];}),tvCount:tvSum(ne.known)},{label:"Not known",color:af(4),counts:BOR.map(function(b){return ne.nk[b];}),tvCount:tvSum(ne.nk)}],totalFmt:function(cum){return (Math.round(cum*10)/10)+"%";}});
  lineChart(host.querySelector("#c-year"),{labels:ne.by_year.yr,pct:true,series:BOR.map(function(b){return{label:NM[b],color:laCol(b),values:ne.by_year[b],num:ne.by_year_num&&ne.by_year_num[b],den:ne.by_year_den&&ne.by_year_den[b],unit:"young people"};}).concat([{label:"England",color:uiC(host).muted,values:ne.by_year.ENG,dash:"5 4",num:ne.eng_by_year_num,den:ne.eng_by_year_den,unit:"young people"}])});
  groupedBar(host.querySelector("#c-age"),{pct:true,unit:"young people",groups:[{label:"Age 16",color:af(0),values:BOR.map(function(b){return ne.by_age[b][0];}),counts:BOR.map(function(b){return ne.by_age_n[b][0];}),dens:BOR.map(function(b){return ne.by_age_den[b][0];})},{label:"Age 17",color:af(3),values:BOR.map(function(b){return ne.by_age[b][1];}),counts:BOR.map(function(b){return ne.by_age_n[b][1];}),dens:BOR.map(function(b){return ne.by_age_den[b][1];})}],total:{values:[tvRateK(ne.by_age_n,ne.by_age_den,0),tvRateK(ne.by_age_n,ne.by_age_den,1)],counts:[tvSumK(ne.by_age_n,0),tvSumK(ne.by_age_n,1)],dens:[tvSumK(ne.by_age_den,0),tvSumK(ne.by_age_den,1)]}});
  barChart(host.querySelector("#c-cr"),{values:BOR.map(function(b){return cl.rate_18_24[b];}),counts:BOR.map(function(b){return cl.count_18_24[b];}),dens:BOR.map(function(b){return cl.pop_18_24?cl.pop_18_24[b]:null;}),unit:"aged 18–24",pct:true,ref:{label:"England "+cl.eng_18_24+"%",val:cl.eng_18_24},total:{value:tvRateCohort(cl.count_18_24,cl.pop_18_24||{}),count:tvSum(cl.count_18_24),den:tvSum(cl.pop_18_24||{})}});
  lineChart(host.querySelector("#c-cc"),{labels:cl.count_18_24_series.yr,series:BOR.map(function(b){return{label:NM[b],color:laCol(b),values:cl.count_18_24_series[b]};}).concat([{label:"Tees Valley avg",color:tvCol(),values:tvYearAvg(cl.count_18_24_series),wide:true}])});
  eaStack(host.querySelector("#c-ea"),{unit:"aged 18–24",cats:[{label:"Tees Valley",base:ea.base_tv},{label:"England",base:null}],segs:[{label:"In employment",color:af(0)},{label:"Unemployed",color:af(3)},{label:"In full-time education",color:af(1)},{label:"Other inactive",color:af(4)}],rates:[[ea.tv.emp.r,ea.eng.emp],[ea.tv.unemp.r,ea.eng.unemp],[ea.tv.fte.r,ea.eng.fte],[ea.tv.other.r,ea.eng.other]],counts:[[ea.tv.emp.n,null],[ea.tv.unemp.n,null],[ea.tv.fte.n,null],[ea.tv.other.n,null]]});
  groupedBar(host.querySelector("#c-sex"),{pct:true,unit:"young people",groups:[["Female",1],["Male",0]].map(function(q,i){return {label:q[0],color:af(i),values:BOR.map(function(b){return ne.by_sex[b][q[1]];}),counts:BOR.map(function(b){return ne.by_sex_n[b][q[1]];}),dens:BOR.map(function(b){return ne.by_sex_den[b][q[1]];})};}),total:{values:[1,0].map(function(k){return tvRateK(ne.by_sex_n,ne.by_sex_den,k);}),counts:[1,0].map(function(k){return tvSumK(ne.by_sex_n,k);}),dens:[1,0].map(function(k){return tvSumK(ne.by_sex_den,k);})}});
  groupedBar(host.querySelector("#c-send"),{pct:true,unit:"young people",groups:[{label:"No SEN",color:af(0),values:BOR.map(function(b){return ne.by_send.rate[b][0];}),counts:BOR.map(function(b){return ne.by_send.n[b][0];}),dens:BOR.map(function(b){return ne.by_send.den[b][0];})},{label:"SEN support",color:af(1),values:BOR.map(function(b){return ne.by_send.rate[b][2];}),counts:BOR.map(function(b){return ne.by_send.n[b][2];}),dens:BOR.map(function(b){return ne.by_send.den[b][2];})},{label:"EHC plan",color:af(2),values:BOR.map(function(b){return ne.by_send.rate[b][1];}),counts:BOR.map(function(b){return ne.by_send.n[b][1];}),dens:BOR.map(function(b){return ne.by_send.den[b][1];})}],total:{values:[tvRateK(ne.by_send.n,ne.by_send.den,0),tvRateK(ne.by_send.n,ne.by_send.den,2),tvRateK(ne.by_send.n,ne.by_send.den,1)],counts:[tvSumK(ne.by_send.n,0),tvSumK(ne.by_send.n,2),tvSumK(ne.by_send.n,1)],dens:[tvSumK(ne.by_send.den,0),tvSumK(ne.by_send.den,2),tvSumK(ne.by_send.den,1)]}});
  scatter(host.querySelector("#c-risk"),{xTitle:"Composite risk score",xMax:100,unit:"young people",points:BOR.map(function(b){return{code:b,x:ne.risk_score[b],y:ne.rate[b],num:ne.count[b],den:ne.cohort[b]};})});
  groupedBar(host.querySelector("#c-dest"),{pct:true,unit:"KS4 leavers",groups:[{label:"FE college",color:af(0),values:BOR.map(function(b){return sc.ks4_dest[b][0];}),counts:BOR.map(function(b){return sc.ks4_num[b][0];}),dens:BOR.map(function(b){return sc.ks4_den[b][0];})},{label:"School sixth form",color:af(5),values:BOR.map(function(b){return sc.ks4_dest[b][1];}),counts:BOR.map(function(b){return sc.ks4_num[b][1];}),dens:BOR.map(function(b){return sc.ks4_den[b][1];})},{label:"Not sustained",color:af(4),values:BOR.map(function(b){return sc.ks4_dest[b][2];}),counts:BOR.map(function(b){return sc.ks4_num[b][2];}),dens:BOR.map(function(b){return sc.ks4_den[b][2];})}]});
  (function(){var d19=sc.dest1619;stackedBar(host.querySelector("#c-dest19"),{unit:"leavers",fixedMax:100,dens:BOR.map(function(b){return d19.borough[b].coh;}),tvDen:d19.tv.coh,segs:[{label:"Sustained education",color:af(0),counts:BOR.map(function(b){return d19.borough[b].edu;}),tvCount:d19.tv.edu},{label:"Apprenticeship",color:af(1),counts:BOR.map(function(b){return d19.borough[b].appr;}),tvCount:d19.tv.appr},{label:"Employment",color:af(2),counts:BOR.map(function(b){return d19.borough[b].emp;}),tvCount:d19.tv.emp},{label:"Not recorded as sustained",color:af(3),counts:BOR.map(function(b){return d19.borough[b].notrec;}),tvCount:d19.tv.notrec},{label:"Activity not captured",color:af(4),counts:BOR.map(function(b){return d19.borough[b].notcap;}),tvCount:d19.tv.notcap}],totalFmt:function(){return "";}});})();
  groupedBar(host.querySelector("#c-fsm"),{pct:true,unit:"pupils",refs:[{group:"FSM-ever %",name:"FSM-ever",val:sc.eng_fsm,num:sc.eng_fsm_num,den:sc.eng_fsm_den},{group:"Persistent absence %",name:"Absence",val:sc.eng_absence,num:sc.eng_absence_num,den:sc.eng_absence_den}],groups:[{label:"FSM-ever %",color:af(1),values:BOR.map(function(b){return sc.fsm_absence[b][0];}),counts:BOR.map(function(b){return sc.fsm_absence_num[b][0];}),dens:BOR.map(function(b){return sc.fsm_absence_den[b][0];})},{label:"Persistent absence %",color:af(3),values:BOR.map(function(b){return sc.fsm_absence[b][1];}),counts:BOR.map(function(b){return sc.fsm_absence_num[b][1];}),dens:BOR.map(function(b){return sc.fsm_absence_den[b][1];})}]});
  lineChart(host.querySelector("#c-abs"),{labels:sc.absence_by_year.yr,pct:true,series:BOR.map(function(b){return{label:NM[b],color:laCol(b),values:sc.absence_by_year[b],num:sc.absence_num&&sc.absence_num[b],den:sc.absence_den&&sc.absence_den[b],unit:"sessions"};})});
  choropleth(host.querySelector("#c-map"),geo,D,host._sel);
  host.querySelector("#map-leg").innerHTML='<span><i style="background:'+TAG.neet.c+'"></i>NEET</span><span><i style="background:'+TAG.atrisk.c+'"></i>At risk</span><span><i style="background:'+TAG.both.c+'"></i>Both</span><span><i style="background:linear-gradient(90deg,'+DRAMP.join(",")+');border-radius:2px"></i>Low → high need</span>';
  renderCoverage(host.querySelector("#c-cov"),D);
  glossPanel(host.querySelector("#c-gloss"));
}

var GLOSS_WIRE=["neet","activity-not-known","fsm-ever","persistent-absence","sustained-destination","participation-education-training","key-stage-4","ons-claimant-count"];
var GMAP=null;
function gesc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function buildGmap(g){
  var byId={};((g&&g.entries)||[]).forEach(function(e){byId[e.id]=e;});
  var list=[];
  GLOSS_WIRE.forEach(function(id){var e=byId[id];if(!e)return;
    var al=e.aliases;al=(al&&al.join)?al.slice():(typeof al==="string"?al.split("|"):[]);al.push(e.term);
    al=al.filter(function(x){return x&&String(x).length>1;});
    al.forEach(function(a){try{list.push({re:new RegExp("\\b"+String(a).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i"),e:e,len:String(a).length});}catch(_){}});
  });
  list.sort(function(a,b){return b.len-a.len;});
  GMAP={list:list,entries:GLOSS_WIRE.map(function(id){return byId[id];}).filter(Boolean)};
}
function glchip(e,label){
  var src=e.source_url?'<span class="gl-src">Source: <a href="'+gesc(e.source_url)+'" target="_blank" rel="noopener">'+gesc(e.source||e.source_url)+'</a></span>':'';
  return '<span class="gl" tabindex="0">'+gesc(label)+'<span class="gl-pop"><b class="gl-t">'+gesc(e.term)+'</b>'+gesc(e.definition)+src+'</span></span>';
}
// Slide an open explanation sideways so it stays inside the window, 8px clear of either edge.
function keepPopInView(e){
  var gl=e.target.closest&&e.target.closest(".gl");if(!gl)return;
  requestAnimationFrame(function(){
    var pop=gl.querySelector(".gl-pop");if(!pop)return;
    pop.style.left="";
    var r=pop.getBoundingClientRect();if(!r.width)return;
    var shift=Math.min(0,document.documentElement.clientWidth-8-r.right);
    shift=Math.max(shift,8-r.left);
    if(shift)pop.style.left=shift+"px";
  });
}
function autoGlossEl(elm){
  var text=elm.textContent,marks=[],usedId={},usedPos=[];
  GMAP.list.forEach(function(it){if(usedId[it.e.id])return;var m=it.re.exec(text);if(!m)return;
    var s=m.index,en=s+m[0].length;if(usedPos.some(function(p){return s<p.e&&en>p.s;}))return;
    marks.push({s:s,e:en,txt:m[0],ent:it.e});usedPos.push({s:s,e:en});usedId[it.e.id]=1;});
  if(!marks.length)return;
  marks.sort(function(a,b){return a.s-b.s;});
  var out="",last=0;
  marks.forEach(function(mk){out+=gesc(text.slice(last,mk.s))+glchip(mk.ent,mk.txt);last=mk.e;});
  out+=gesc(text.slice(last));elm.innerHTML=out;
}
function autoGloss(host){if(!GMAP)return;
  [".lede",".kpi .lab",".panel h3",".panel .sub"].forEach(function(sel){
    var ns=host.querySelectorAll(sel);for(var i=0;i<ns.length;i++)autoGlossEl(ns[i]);});
}
function boot(host){
  var src=host.getAttribute("data-src"),fb=host.getAttribute("data-fallback"),gsrc=host.getAttribute("data-geo"),gfb=host.getAttribute("data-geo-fallback");
  var gls=host.getAttribute("data-gloss"),glfb=host.getAttribute("data-gloss-fallback");
  host.innerHTML='<div class="loading">Loading…</div>';
  host.addEventListener("mouseover",keepPopInView);
  host.addEventListener("focusin",keepPopInView);
  host.addEventListener("click",function(e){var b=e.target.closest(".borkey .borchip");if(!b)return;var v=b.getAttribute("data-bor")||null;host._sel=(v&&host._sel!==v)?v:null;if(host._redraw)host._redraw();});
  Promise.all([loadJSON(src,fb),loadJSON(gsrc,gfb)]).then(function(res){
    var D=res[0],geo=res[1];
    var draw=function(){render(host,D,geo);autoGloss(host);};
    draw();
    host._redraw=draw;
    var mo=new MutationObserver(function(){if(host._redraw)host._redraw();});
    mo.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    if("ResizeObserver" in window){var _w=0,_raf=0;new ResizeObserver(function(en){var w=en&&en[0]?Math.round(en[0].contentRect.width):0;if(w===_w)return;_w=w;if(_raf)return;_raf=requestAnimationFrame(function(){_raf=0;if(host._redraw)host._redraw();});}).observe(host);}
    if(gls||glfb){loadJSON(gls,glfb).then(function(g){buildGmap(g);if(host._redraw)host._redraw();}).catch(function(){});}
  }).catch(function(){host.innerHTML='<div class="loading">Could not load the dashboard data.</div>';});
}
function init(){var hs=document.querySelectorAll(".rcvda-neet");for(var i=0;i<hs.length;i++)boot(hs[i]);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
