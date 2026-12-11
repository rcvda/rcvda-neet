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

function cvar(n,fb){var v="";try{v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();}catch(e){}return v||fb;}
function dark(){var t=document.documentElement.getAttribute("data-theme");if(t)return t==="dark";return !!(window.matchMedia&&matchMedia("(prefers-color-scheme:dark)").matches);}
function laCol(c){return dark()?LA_HEX_D[c]:cvar(LA_TOKEN[c],LA_HEX[c]);}
function af(i){return (dark()?AF_D:AF_L)[i];}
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
function axes(svg,host,lo,hi,fmt,cats){
  var c=uiC(host),pw=VBW-PADL-PADR,ph=VBH-PADT-PADB;
  ticks(lo,hi,4).forEach(function(tv){
    var y=PADT+ph-(tv-lo)/(hi-lo)*ph;
    svg.appendChild(el("line",{x1:PADL,y1:y,x2:VBW-PADR,y2:y,stroke:c.line,"stroke-width":1}));
    var tx=el("text",{x:PADL-5,y:y+3.5,"text-anchor":"end",fill:c.muted,"font-size":9});tx.textContent=fmt(tv);svg.appendChild(tx);
  });
  if(cats)cats.forEach(function(lab,i){var x=PADL+(i+0.5)/cats.length*pw;var tx=el("text",{x:x,y:VBH-PADB+13,"text-anchor":"middle",fill:c.muted,"font-size":9});tx.textContent=lab;svg.appendChild(tx);});
  return{pw:pw,ph:ph,x0:PADL,y0:PADT+ph,yFor:function(v){return PADT+ph-(v-lo)/(hi-lo)*ph;}};
}
function newSvg(host){var s=el("svg",{viewBox:"0 0 "+VBW+" "+VBH,class:"chart",role:"img"});host.innerHTML="";host.appendChild(s);return s;}

function barChart(host,o){ /* o:{values[],counts?,ref?{label,val},unit,colorBy} */
  var s=newSvg(host),hi=niceMax(Math.max.apply(null,o.values.concat(o.ref?[o.ref.val]:[]))),A=axes(s,host,0,hi,function(v){return (Math.round(v*10)/10)+(o.pct?"%":"");},BOR.map(function(b){return NM[b].split(" ")[0];}));
  var bw=A.pw/BOR.length*0.6;
  BOR.forEach(function(b,i){
    var v=o.values[i],x=A.x0+(i+0.5)/BOR.length*A.pw-bw/2,y=A.yFor(v),h=A.y0-y;
    var r=el("rect",{x:x,y:y,width:bw,height:Math.max(0,h),rx:3,fill:o.colorBy==="demand"?laCol(b):laCol(b)});
    var cnt=o.counts?(" · "+commas(o.counts[i])+" "+(o.unit||"")):"";
    hoverable(r,host,"<b>"+NM[b]+"</b>: "+v+(o.pct?"%":"")+cnt);
    s.appendChild(r);
  });
  if(o.ref){var c=uiC(host),yr=A.yFor(o.ref.val);s.appendChild(el("line",{x1:A.x0,y1:yr,x2:VBW-PADR,y2:yr,stroke:c.muted,"stroke-width":1.4,"stroke-dasharray":"5 4"}));
    var tx=el("text",{x:VBW-PADR,y:yr-3,"text-anchor":"end",fill:c.muted,"font-size":9});tx.textContent=o.ref.label;s.appendChild(tx);}
}
function groupedBar(host,o){ /* o:{groups:[{label,color,values,counts}], pct, unit} */
  var all=[];o.groups.forEach(function(g){all=all.concat(g.values);});
  var s=newSvg(host),hi=niceMax(Math.max.apply(null,all)),A=axes(s,host,0,hi,function(v){return (Math.round(v*10)/10)+(o.pct?"%":"");},BOR.map(function(b){return NM[b].split(" ")[0];}));
  var gw=A.pw/BOR.length*0.64,bw=gw/o.groups.length;
  BOR.forEach(function(b,i){
    var gx=A.x0+(i+0.5)/BOR.length*A.pw-gw/2;
    o.groups.forEach(function(g,j){
      var v=g.values[i],x=gx+j*bw,y=A.yFor(v),h=A.y0-y;
      var r=el("rect",{x:x,y:y,width:bw-1,height:Math.max(0,h),rx:2,fill:g.color});
      var cnt=g.counts?(" · "+commas(g.counts[i])+" "+(o.unit||"")):"";
      hoverable(r,host,"<b>"+NM[b]+" — "+g.label+"</b>: "+v+(o.pct?"%":"")+cnt);
      s.appendChild(r);
    });
  });
  legend(host,o.groups.map(function(g){return{label:g.label,color:g.color};}));
}
function lineChart(host,o){ /* o:{labels, series:[{label,color,values,dash}], pct} */
  var all=[];o.series.forEach(function(se){all=all.concat(se.values.filter(function(x){return x!=null;}));});
  var lo=o.zero?0:Math.floor(Math.min.apply(null,all)),hi=Math.ceil(Math.max.apply(null,all));
  if(hi-lo<2){hi=lo+2;}
  var s=newSvg(host),A=axes(s,host,lo,hi,function(v){return (Math.round(v*10)/10)+(o.pct?"%":"");},o.labels);
  function xFor(i){return A.x0+(o.labels.length===1?0.5:i/(o.labels.length-1))*A.pw*(o.labels.length===1?1:1);}
  o.series.forEach(function(se){
    var d="";se.values.forEach(function(v,i){if(v==null)return;var x=A.x0+(i/(o.labels.length-1))*A.pw,y=A.yFor(v);d+=(d?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);});
    s.appendChild(el("path",{d:d,fill:"none",stroke:se.color,"stroke-width":se.dash?1.4:2,"stroke-dasharray":se.dash||"","stroke-linejoin":"round"}));
    if(!se.dash)se.values.forEach(function(v,i){if(v==null)return;var x=A.x0+(i/(o.labels.length-1))*A.pw,y=A.yFor(v);var ci=el("circle",{cx:x,cy:y,r:2.6,fill:se.color});hoverable(ci,host,"<b>"+se.label+"</b> "+o.labels[i]+": "+v+(o.pct?"%":""));s.appendChild(ci);});
  });
  var _bn={};BOR.forEach(function(b){_bn[NM[b]]=1;});var _x=o.series.filter(function(se){return !_bn[se.label];});
  if(_x.length)legend(host,_x.map(function(se){return{label:se.label,color:se.color};}));
}
function legend(host,items){var d=document.createElement("div");d.className="legend";d.innerHTML=items.map(function(it){return '<span><i style="background:'+it.color+'"></i>'+it.label+'</span>';}).join("");host.appendChild(d);}
function scatter(host,o){ /* o:{points:[{code,x,y}], xTitle, xMax} */
  var s=newSvg(host),c=uiC(host),pw=VBW-PADL-PADR,ph=VBH-PADT-PADB;
  var ys=o.points.map(function(p){return p.y;}),hiY=Math.ceil(Math.max.apply(null,ys)),loY=Math.floor(Math.min.apply(null,ys));if(hiY-loY<2)hiY=loY+2;
  ticks(loY,hiY,4).forEach(function(tv){var y=PADT+ph-(tv-loY)/(hiY-loY)*ph;s.appendChild(el("line",{x1:PADL,y1:y,x2:VBW-PADR,y2:y,stroke:c.line,"stroke-width":1}));var tx=el("text",{x:PADL-5,y:y+3.5,"text-anchor":"end",fill:c.muted,"font-size":9});tx.textContent=(Math.round(tv*10)/10)+"%";s.appendChild(tx);});
  [0,o.xMax/2,o.xMax].forEach(function(xv){var x=PADL+xv/o.xMax*pw;var tx=el("text",{x:x,y:VBH-PADB+13,"text-anchor":"middle",fill:c.muted,"font-size":9});tx.textContent=xv;s.appendChild(tx);});
  var xt=el("text",{x:PADL+pw/2,y:VBH-3,"text-anchor":"middle",fill:c.muted,"font-size":9});xt.textContent=o.xTitle;s.appendChild(xt);
  o.points.forEach(function(p){var x=PADL+p.x/o.xMax*pw,y=PADT+ph-(p.y-loY)/(hiY-loY)*ph;
    var ci=el("circle",{cx:x,cy:y,r:7,fill:laCol(p.code),"fill-opacity":0.95,stroke:"#fff","stroke-width":1.6});
    hoverable(ci,host,"<b>"+NM[p.code]+"</b>: "+p.y+"% · risk "+p.x);s.appendChild(ci);});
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
function choropleth(host,geo,D){
  var cl=D.claimant,prov=D.provision||{providers:[],linked:[]};
  var W=760,H=440,s=el("svg",{viewBox:"0 0 "+W+" "+H,class:"chart",role:"img","aria-label":"Tees Valley boroughs by 16-24 claimant rate with re-engagement provision"});
  host.innerHTML="";host.appendChild(s);
  s.appendChild(el("rect",{x:0,y:0,width:W,height:H,rx:10,fill:MAPPLATE}));
  var proj=makeProj(geo,W,H,14),rate=cl.demand_16_24_rate,lo=cl.eng_16_24,hi=Math.max.apply(null,BOR.map(function(b){return rate[b];}));
  /* paint largest-area borough FIRST (bottom), smallest LAST (top), so small central
     boroughs like Middlesbrough keep their outline instead of being washed out by neighbours */
  var feats=geo.features.slice().map(function(f){var code=GSSNM[f.properties.LAD26CD];return{f:f,code:code,a:polyArea(f.geometry)};}).filter(function(x){return x.code;});
  feats.sort(function(a,b){return b.a-a.a;});
  feats.forEach(function(x){
    var v=rate[x.code],t=(v-lo)/(hi-lo),fill=lerp(DRAMP,t),border=laCol(x.code);
    var p=el("path",{d:pathD(x.f.geometry,proj),fill:fill,"fill-opacity":0.9,stroke:border,"stroke-width":2.4,"stroke-linejoin":"round"});
    hoverable(p,host,"<b>"+NM[x.code]+"</b>: "+v+"% of 16–24 claiming · "+commas(cl.demand_16_24_count[x.code]));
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
  var rows=BOR.map(function(b){
    var dem=cl.demand_16_24_count[b]||0,provs=prov.providers.filter(function(p){return GSS2BOR[p.gss]===b;});
    var progs=provs.reduce(function(s,p){return s+p.programmes.length;},0),per=progs?Math.round(dem/progs):null;
    return{b:b,dem:dem,rate:cl.demand_16_24_rate[b],progs:progs,per:per};
  }).sort(function(a,b){return b.dem-a.dem;});
  var maxGap=Math.max.apply(null,rows.filter(function(r){return r.per!=null;}).map(function(r){return r.per;}).concat([0]));
  host.innerHTML='<table class="covtbl"><thead><tr><th>Borough</th><th>16–24 rate</th><th>Claimants</th><th>Programmes</th><th>Per programme</th></tr></thead><tbody>'+
    rows.map(function(r){var wide=(r.per!=null&&r.per===maxGap);
      return '<tr'+(wide?' style="background:rgba(230,138,0,.13)"':'')+'><td><span class="bn"><i style="background:'+laCol(r.b)+'"></i>'+NM[r.b]+'</span></td><td>'+r.rate+'%</td><td>'+commas(r.dem)+'</td><td>'+r.progs+'</td><td><b>'+(r.per!=null?commas(r.per):"—")+'</b></td></tr>';}).join("")+'</tbody></table>';
  var byGap=rows.filter(function(r){return r.per!=null;}).sort(function(a,b){return b.per-a.per;});
  if(byGap.length){var p=document.createElement("p");p.className="src";p.style.borderTop="0";p.style.paddingTop="6px";
    p.textContent=NM[byGap[0].b]+" carries the widest gap — about "+commas(byGap[0].per)+" young claimants per programme (programme counts, not learner numbers).";host.appendChild(p);}
}
function render(host,D,geo){
  var ne=D.neet,cl=D.claimant,sc=D.schools;
  var trend=(ne.by_year.STO[ne.by_year.STO.length-1]-ne.by_year.STO[0]).toFixed(1);
  host.innerHTML=
    (host.getAttribute("data-title")?'<h1>'+host.getAttribute("data-title")+'</h1>':'')+
    '<p class="lede">A living view of 16–18 and 18–24 NEET across the five boroughs, computed from the held data (DfE participation &amp; NEET '+ne.period+'; ONS/Nomis claimant count '+cl.period+'). Figures refresh as the source releases do.</p>'+
    '<div class="borkey"><span class="borkey-lab">Boroughs</span>'+BOR.map(function(b){return '<span><i style="background:'+laCol(b)+'"></i>'+NM[b]+'</span>';}).join("")+'</div>'+
    '<div class="kpis">'+
      kpi("Highest 16–18 NEET+NK",ne.rate.STO+"%","Stockton · England "+ne.eng+"%")+
      kpi("Stockton since "+ne.by_year.yr[0],(trend>=0?"+":"")+trend+"pp","16–18 NEET+NK")+
      kpi("Highest 18–24 claimant",cl.rate_18_24.STO+"%","Stockton · England "+cl.eng_18_24+"%")+
      kpi("Latest NEET release",ne.period,"DfE participation &amp; NEET")+
    '</div>'+
    '<div class="shd">16–18 NEET</div>'+
    '<div class="grid">'+
      panel("c-rate","NEET+NK rate, "+ne.period,"Stockton highest; England "+ne.eng+"%. Darlington down sharply on the latest release.","DfE Participation &amp; NEET (16–17 by LA), "+ne.period)+
      panel("c-year","NEET+NK by year","Calendar years "+ne.by_year.yr[0]+"–"+ne.period+".","DfE Participation &amp; NEET (16–17 by LA)")+
      panel("c-age","By age — 16 vs 17","The 16→17 transition is where NEET climbs.","DfE Participation &amp; NEET (16–17 by LA), "+ne.period)+
      panel("c-sex","By sex","Males more likely to be NEET in every authority.","DfE Participation &amp; NEET (16–17 by LA), "+ne.period)+
      panel("c-risk","Risk vs NEET","Composite disadvantage risk (x) against NEET+NK rate (y).","NEET+NK: DfE Participation &amp; NEET, "+ne.period+"; risk score derived from the deprivation &amp; absence indicators")+
    '</div>'+
    '<div class="shd">18–24 NEET</div>'+
    '<div class="grid">'+
      panel("c-cr","18–24 claimant rate, "+cl.period,"Every authority above England ("+cl.eng_18_24+"%) and NE ("+cl.ne_18_24+"%).","ONS Claimant Count via Nomis + ONS population, "+cl.period)+
      panel("c-cc","Youth claimant count","18–24 claimants, October each year.","ONS Claimant Count via Nomis")+
    '</div>'+
    '<div class="shd">16–18 context</div>'+
    '<div class="grid">'+
      panel("c-dest","KS4 destinations","FE college dominates; FE = "+sc.fe_national+"% nationally.","DfE Key Stage 4 destination measures 2024/25")+
      panel("c-fsm","Structural disadvantage","FSM-ever vs persistent absence; England "+sc.eng_fsm+"% / "+sc.eng_absence+"%.","DfE school census &amp; pupil absence 2024/25")+
      panel("c-abs","Overall absence by year","All five improving and converging.","DfE pupil absence in schools, to 2024/25")+
    '</div>'+
    '<div class="shd">Re-engagement provision</div>'+
    '<div class="maprow">'+
      '<div class="panel wide"><h3>Provision against need</h3><p class="sub">Borough shading = 16–24 claimant rate (need), floor = England ('+cl.eng_16_24+'%). Markers show each provider’s programmes, split NEET / at-risk / both; size by programme count.</p>'+
        '<div class="mapwrap"><div class="chart-host" id="c-map"></div></div>'+
        '<div class="legend" id="map-leg"></div>'+
        '<p class="src">Source: '+linkSrc('ONS Claimant Count via Nomis + ONS population, '+cl.period+'; provision from the FE+ deck (programme counts, not learner numbers). Boundaries ONS LAD (GSS-keyed).')+'</p></div>'+
      '<div class="panel wide"><h3>Need vs provision</h3><div id="c-cov"></div></div>'+
    '</div>';

  barChart(host.querySelector("#c-rate"),{values:BOR.map(function(b){return ne.rate[b];}),counts:BOR.map(function(b){return ne.count[b];}),unit:"young people",pct:true,ref:{label:"England "+ne.eng+"%",val:ne.eng}});
  lineChart(host.querySelector("#c-year"),{labels:ne.by_year.yr,pct:true,series:BOR.map(function(b){return{label:NM[b],color:laCol(b),values:ne.by_year[b]};}).concat([{label:"England",color:uiC(host).muted,values:ne.by_year.ENG,dash:"5 4"}])});
  groupedBar(host.querySelector("#c-age"),{pct:true,unit:"young people",groups:[{label:"Age 16",color:af(0),values:BOR.map(function(b){return ne.by_age[b][0];}),counts:BOR.map(function(b){return ne.by_age_n[b][0];})},{label:"Age 17",color:af(3),values:BOR.map(function(b){return ne.by_age[b][1];}),counts:BOR.map(function(b){return ne.by_age_n[b][1];})}]});
  barChart(host.querySelector("#c-cr"),{values:BOR.map(function(b){return cl.rate_18_24[b];}),counts:BOR.map(function(b){return cl.count_18_24[b];}),unit:"claimants",pct:true,ref:{label:"England "+cl.eng_18_24+"%",val:cl.eng_18_24}});
  lineChart(host.querySelector("#c-cc"),{labels:cl.count_18_24_series.yr,series:BOR.map(function(b){return{label:NM[b],color:laCol(b),values:cl.count_18_24_series[b]};})});
  groupedBar(host.querySelector("#c-sex"),{pct:true,unit:"young people",groups:[{label:"Male",color:af(1),values:BOR.map(function(b){return ne.by_sex[b][0];}),counts:BOR.map(function(b){return ne.by_sex_n[b][0];})},{label:"Female",color:af(2),values:BOR.map(function(b){return ne.by_sex[b][1];}),counts:BOR.map(function(b){return ne.by_sex_n[b][1];})}]});
  scatter(host.querySelector("#c-risk"),{xTitle:"Composite risk score",xMax:100,points:BOR.map(function(b){return{code:b,x:ne.risk_score[b],y:ne.rate[b]};})});
  groupedBar(host.querySelector("#c-dest"),{pct:true,groups:[{label:"FE college",color:af(0),values:BOR.map(function(b){return sc.ks4_dest[b][0];})},{label:"School sixth form",color:af(5),values:BOR.map(function(b){return sc.ks4_dest[b][1];})},{label:"Not sustained",color:af(4),values:BOR.map(function(b){return sc.ks4_dest[b][2];})}]});
  groupedBar(host.querySelector("#c-fsm"),{pct:true,groups:[{label:"FSM-ever %",color:af(1),values:BOR.map(function(b){return sc.fsm_absence[b][0];})},{label:"Persistent absence %",color:af(3),values:BOR.map(function(b){return sc.fsm_absence[b][1];})}]});
  lineChart(host.querySelector("#c-abs"),{labels:sc.absence_by_year.yr,pct:true,series:BOR.map(function(b){return{label:NM[b],color:laCol(b),values:sc.absence_by_year[b]};})});
  choropleth(host.querySelector("#c-map"),geo,D);
  host.querySelector("#map-leg").innerHTML='<span><i style="background:'+TAG.neet.c+'"></i>NEET</span><span><i style="background:'+TAG.atrisk.c+'"></i>At risk</span><span><i style="background:'+TAG.both.c+'"></i>Both</span><span><i style="background:linear-gradient(90deg,'+DRAMP.join(",")+');border-radius:2px"></i>Low → high need</span>';
  renderCoverage(host.querySelector("#c-cov"),D);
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
  GMAP={list:list};
}
function glchip(e,label){
  var src=e.source_url?'<span class="gl-src">Source: <a href="'+gesc(e.source_url)+'" target="_blank" rel="noopener">'+gesc(e.source||e.source_url)+'</a></span>':'';
  return '<span class="gl" tabindex="0">'+gesc(label)+'<span class="gl-pop"><b class="gl-t">'+gesc(e.term)+'</b>'+gesc(e.definition)+src+'</span></span>';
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
  Promise.all([loadJSON(src,fb),loadJSON(gsrc,gfb)]).then(function(res){
    var D=res[0],geo=res[1];
    var draw=function(){render(host,D,geo);autoGloss(host);};
    draw();
    host._redraw=draw;
    var mo=new MutationObserver(function(){if(host._redraw)host._redraw();});
    mo.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    if(gls||glfb){loadJSON(gls,glfb).then(function(g){buildGmap(g);autoGloss(host);}).catch(function(){});}
  }).catch(function(){host.innerHTML='<div class="loading">Could not load the dashboard data.</div>';});
}
function init(){var hs=document.querySelectorAll(".rcvda-neet");for(var i=0;i<hs.length;i++)boot(hs[i]);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
