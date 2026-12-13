// KARANLIK KÖY: CİN GECESİ
// MYE104 - Ödev 1: Yapay zekâ ile Expo Go mobil oyun
// Tüm oyun (HTML + CSS + JS + Three.js 3B sahne) bu tek dosyanın içindedir ve react-native-webview ile gösterilir.
// Skor tablosu Supabase'e CDN üzerinden bağlanır (tablo: skorlar).

import React, { useMemo, useState } from 'react';
import { View, Text, StatusBar, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { WebView } from 'react-native-webview';

// !!! Kendi Supabase bilgilerini buraya yaz. Sadece PUBLISHABLE (eski adıyla anon) anahtarı kullan.
// !!! secret / service_role anahtarını ASLA buraya yazma.
const SUPABASE_URL = 'SUPABASE_URL';
const SUPABASE_KEY = 'SUPABASE_KEY';

const GAME_HTML = String.raw`<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;touch-action:none}
html,body{margin:0;height:var(--h,100%);overflow:hidden;background:#05070d;font-family:-apple-system,Roboto,Arial,sans-serif;color:#eee}
canvas{position:fixed;left:0;top:0;width:100%;height:var(--h,100%);display:block}
.hide{display:none!important}
#menu{position:fixed;left:0;top:0;width:100%;height:var(--h,100%);display:flex;flex-direction:column;justify-content:space-between;padding:10px 12px;background:linear-gradient(#000a,#0000 35%,#0000 55%,#000c)}
#menu h1{margin:4px 0 0;text-align:center;font-size:24px;letter-spacing:3px;color:#d33;text-shadow:0 0 14px #800,0 2px 0 #000}
#menu h2{margin:0;text-align:center;font-size:12px;font-weight:400;color:#bbb;letter-spacing:2px}
.panel{background:#000b;border:1px solid #522;border-radius:12px;padding:10px}
#cards{display:flex;gap:6px;margin:8px 0}
.card{flex:1;padding:6px 4px;border:2px solid #433;border-radius:10px;background:#1118;text-align:center;font-size:11px;line-height:1.25}
.card b{display:block;font-size:12px;color:#fff}
.card.sel{border-color:#e33;background:#4008}
#nm{width:100%;padding:10px;border-radius:8px;border:1px solid #644;background:#111;color:#fff;font-size:16px;-webkit-user-select:text;user-select:text}
.row{display:flex;gap:8px;margin-top:8px}
button{font:inherit;border:0;border-radius:10px;padding:12px;color:#fff;background:#a11;font-weight:700;font-size:15px}
button.alt{background:#345}
#go{flex:2}
.ov{position:fixed;inset:0;background:#000d;display:flex;align-items:center;justify-content:center;padding:14px;z-index:20}
.ov .panel{width:100%;max-width:440px;max-height:92%;overflow:auto;touch-action:pan-y}
.ov h3{margin:0 0 6px;color:#e55;text-align:center}
table{width:100%;border-collapse:collapse;font-size:13px}
td,th{padding:4px 5px;border-bottom:1px solid #322;text-align:left}
th{color:#e88}
#hud{position:fixed;left:0;top:0;width:100%;height:var(--h,100%);pointer-events:none}
#tasks{position:absolute;left:8px;top:8px;background:#000a;border-radius:10px;padding:7px 9px;font-size:12px;line-height:1.55;max-width:56vw}
#tasks .ok{color:#7e7;text-decoration:line-through}
#bars{position:absolute;right:8px;top:8px;width:140px;font-size:11px}
.bar{height:16px;background:#000a;border-radius:8px;margin-bottom:5px;position:relative;overflow:hidden}
.bar i{display:block;height:100%;width:0}
.bar span{position:absolute;left:7px;top:1px;font-weight:700;text-shadow:0 0 3px #000}
#fearBar{background:#c11}#stamBar{background:#2a8}
#timer{text-align:right;font-weight:700;font-size:15px;text-shadow:0 0 4px #000}
#obj{position:absolute;left:50%;top:8px;transform:translateX(-50%);display:none}
#stick{position:absolute;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:2px solid #fff6;background:#fff1;display:none}
#knob{position:absolute;left:35px;top:35px;width:40px;height:40px;border-radius:50%;background:#fffa}
.btn{position:absolute;pointer-events:auto;border-radius:50%;width:76px;height:76px;padding:0;font-size:13px;background:#a11c;border:2px solid #fff5}
#act{right:16px;bottom:84px;width:88px;height:88px}
#run{right:114px;bottom:84px;background:#235c;width:72px;height:72px}
#act.off{opacity:.35}
#hint{position:absolute;right:10px;bottom:178px;width:170px;text-align:center;font-size:12px;text-shadow:0 0 4px #000;color:#ffd}
#toast{position:absolute;left:50%;bottom:34%;transform:translateX(-50%);background:#000c;padding:8px 14px;border-radius:10px;font-size:14px;opacity:0;transition:opacity .3s;text-align:center;max-width:80vw}
#vig{position:absolute;inset:0;background:radial-gradient(transparent 40%,#a00 130%);opacity:0}
#flash{position:absolute;inset:0;background:#f00;opacity:0}
#ritual{position:absolute;left:50%;top:44px;transform:translateX(-50%);width:50%;max-width:300px;display:none}
#ritual .bar{height:20px}#ritual i{background:#fc3}
#dlg{position:fixed;left:8px;right:8px;bottom:calc(var(--h,100vh) - 100% + 0px);bottom:56px;background:#000e;border:2px solid #b94;border-radius:12px;padding:12px;z-index:10}
#dlg b{color:#fc6;font-size:15px}
#dlg p{margin:6px 0;font-size:15px;line-height:1.4}
#dlg small{color:#999}
#menu .panel{margin-bottom:44px}
@media (max-height:460px){
 #menu h1{font-size:18px}#menu h2{display:none}
 .card span{display:none}.card{padding:5px 2px}
 #menu .panel{padding:6px;margin-bottom:40px}#nm{padding:6px;font-size:14px}
 .row{margin-top:5px}button{padding:8px;font-size:13px}#cards{margin:5px 0}
 #tasks{font-size:10px;line-height:1.35;padding:4px 6px}
 #act{bottom:78px;width:76px;height:76px;font-size:11px}#run{bottom:78px;right:100px;width:62px;height:62px}
 #hint{bottom:160px}
}
</style></head><body>
<canvas id="c"></canvas>

<div id="menu">
  <div><h1>KARANLIK KÖY</h1><h2>CİN GECESİ</h2></div>
  <div class="panel">
    <input id="nm" maxlength="16" placeholder="Adın nedir evladım?">
    <div id="cards"></div>
    <div class="row"><button id="go">OYUNA BAŞLA</button><button class="alt" id="bBoard">SKORLAR</button><button class="alt" id="bHelp">?</button></div>
  </div>
</div>

<div id="hud" class="hide">
  <div id="tasks"></div>
  <div id="bars"><div class="bar"><i id="fearBar"></i><span>KORKU</span></div><div class="bar"><i id="stamBar"></i><span>NEFES</span></div><div id="timer"></div></div>
  <div id="obj"></div>
  <div id="ritual"><div class="bar"><i id="ritBar"></i><span>DUA</span></div></div>
  <div id="stick"><div id="knob"></div></div>
  <div id="hint"></div>
  <button class="btn" id="run">KOŞ</button>
  <button class="btn off" id="act">-</button>
  <div id="toast"></div><div id="vig"></div><div id="flash"></div>
</div>

<div id="dlg" class="hide"><b id="dName"></b><p id="dTxt"></p><small>Devam için dokun ▶</small></div>

<div id="help" class="ov hide"><div class="panel">
  <h3>NASIL OYNANIR</h3>
  <p style="font-size:14px;line-height:1.5">Köyü bir cin bastı! Gün doğmadan önce:<br>
  1. Meydandaki <b>Muhtar</b> ile konuş.<br>
  2. Yeşil evden <b>Kandil</b>, mavi evden <b>Tuz</b>, kırmızı evden <b>Muska</b> bul.<br>
  3. Cami avlusunda <b>Hoca Dede</b>'ye ver.<br>
  4. Çeşmenin başında <b>DUA ET</b> düğmesini basılı tutarak duayı bitir.<br><br>
  <b>Sol yarı:</b> yürümek &nbsp; <b>Sağ yarı:</b> bakmak<br>
  <b>KOŞ:</b> cinden kaçmak için (nefesin biter!)<br>
  Evlere girebilirsin. İçeride cin yavaşlar, korkun azalır. Köylüyle konuşmak da korkuyu azaltır.<br>
  Korku %100 olursa kaybedersin.</p>
  <button class="alt" style="width:100%" id="helpX">TAMAM</button>
</div></div>

<div id="boardOv" class="ov hide"><div class="panel">
  <h3>SKOR TABLOSU</h3><div id="boardMenu"></div>
  <button class="alt" style="width:100%;margin-top:8px" id="boardX">KAPAT</button>
</div></div>

<div id="end" class="ov hide"><div class="panel">
  <h3 id="endTitle"></h3>
  <p id="endMsg" style="text-align:center;margin:4px 0"></p>
  <p id="endScore" style="text-align:center;font-size:22px;margin:4px 0;color:#fc6"></p>
  <p id="endSave" style="text-align:center;font-size:12px;color:#aaa;margin:2px 0 8px"></p>
  <div id="endBoard"></div>
  <button style="width:100%;margin-top:8px" id="again">TEKRAR OYNA</button>
</div></div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
<script>
(function(){
var SUPABASE_URL="__SUPABASE_URL__", SUPABASE_KEY="__SUPABASE_KEY__";
var $=function(id){return document.getElementById(id);};
function fit(){document.documentElement.style.setProperty('--h',window.innerHeight+'px');}
fit();
var W=window.innerWidth,H=window.innerHeight;
var TIME_LIMIT=540;

// ---------- Supabase ----------
var sb=null;
function sbReady(){return SUPABASE_URL.indexOf("http")===0 && SUPABASE_KEY.indexOf("SUPABASE")<0;}
try{ if(typeof supabase!=="undefined" && sbReady()){ sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}); } }catch(e){ sb=null; }
function renderBoard(el,rows,msg){
  el.innerHTML="";
  if(msg){var p=document.createElement("p");p.style.cssText="text-align:center;color:#e88;font-size:13px";p.textContent=msg;el.appendChild(p);return;}
  var t=document.createElement("table");
  var h=document.createElement("tr");
  ["#","Oyuncu","Puan","Sonuç"].forEach(function(x){var th=document.createElement("th");th.textContent=x;h.appendChild(th);});
  t.appendChild(h);
  rows.forEach(function(r,i){
    var tr=document.createElement("tr");
    var cells=[i+1,r.oyuncu_adi,r.puan,r.sonuc==="kazandi"?"Kurtuldu":"Kaybetti"];
    cells.forEach(function(c){var td=document.createElement("td");td.textContent=String(c);tr.appendChild(td);});
    t.appendChild(tr);
  });
  if(!rows.length){var p2=document.createElement("p");p2.style.cssText="text-align:center;color:#aaa";p2.textContent="Henüz skor yok. İlk sen ol!";el.appendChild(p2);return;}
  el.appendChild(t);
}
function loadBoard(el){
  if(!sb){renderBoard(el,[],"Supabase ayarlanmadı (SUPABASE_URL / SUPABASE_KEY).");return Promise.resolve();}
  el.textContent="Yükleniyor...";
  return sb.from("skorlar").select("oyuncu_adi,puan,sure,sonuc,karakter").order("puan",{ascending:false}).limit(10)
    .then(function(r){ if(r.error){renderBoard(el,[],"Okuma hatası: "+r.error.message);} else {renderBoard(el,r.data||[]);} })
    .catch(function(e){renderBoard(el,[],"Bağlantı hatası: "+e.message);});
}
function saveScore(row){
  if(!sb){return Promise.resolve("Supabase ayarlanmadı, skor kaydedilemedi.");}
  return sb.from("skorlar").insert(row).then(function(r){ return r.error? "Kayıt hatası: "+r.error.message : "Skor Supabase'e kaydedildi ✓"; })
    .catch(function(e){return "Bağlantı hatası: "+e.message;});
}

if(typeof THREE==="undefined"){
  $("menu").innerHTML="<div class='panel' style='margin:auto'><h3>Three.js yüklenemedi</h3><p>İnternet bağlantını kontrol edip uygulamayı yeniden aç.</p></div>";
  return;
}

// ---------- Sahne ----------
var renderer=new THREE.WebGLRenderer({canvas:$("c"),antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
renderer.setSize(W,H);
var scene=new THREE.Scene();
scene.background=new THREE.Color(0x070b14);
scene.fog=new THREE.FogExp2(0x070b14,0.032);
var camera=new THREE.PerspectiveCamera(65,W/H,0.1,200);
window.addEventListener("resize",function(){fit();W=window.innerWidth;H=window.innerHeight;renderer.setSize(W,H);camera.aspect=W/H;camera.updateProjectionMatrix();layoutLineup();});

var mats={};
function M(c){ if(!mats[c]) mats[c]=new THREE.MeshLambertMaterial({color:c}); return mats[c]; }
function E(c,o){ return new THREE.MeshBasicMaterial({color:c,transparent:o!==undefined,opacity:o===undefined?1:o}); }
function mesh(geo,mat,x,y,z,parent){ var m=new THREE.Mesh(geo,mat); m.position.set(x||0,y||0,z||0); if(parent)parent.add(m); return m; }

scene.add(new THREE.HemisphereLight(0x5566aa,0x151008,0.75));
var moonL=new THREE.DirectionalLight(0x7788cc,0.55); moonL.position.set(-30,50,-40); scene.add(moonL);
var moon=mesh(new THREE.SphereGeometry(5,16,12),E(0xe8ecff),-60,60,-110,scene); moon.material.fog=false;
(function(){ var g=new THREE.BufferGeometry(),p=[]; for(var i=0;i<350;i++){var a=Math.random()*6.28,b=Math.random()*1.2+0.15,r=140; p.push(Math.cos(a)*Math.cos(b)*r,Math.sin(b)*r,Math.sin(a)*Math.cos(b)*r);} g.setAttribute("position",new THREE.Float32BufferAttribute(p,3)); var s=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.3,fog:false})); scene.add(s); })();

// ---------- Çarpışma ----------
var C=[];
var BOUND=46;
function addCol(x,z,w,d){C.push({x1:x-w/2,z1:z-d/2,x2:x+w/2,z2:z+d/2});}
function resolve(p,r){
  for(var i=0;i<C.length;i++){
    var b=C[i];
    var cx=Math.max(b.x1,Math.min(p.x,b.x2)), cz=Math.max(b.z1,Math.min(p.z,b.z2));
    var dx=p.x-cx, dz=p.z-cz, d2=dx*dx+dz*dz;
    if(d2<r*r){
      if(d2>1e-6){var d=Math.sqrt(d2);p.x=cx+dx/d*r;p.z=cz+dz/d*r;}
      else{p.z=b.z2+r;}
    }
  }
  p.x=Math.max(-BOUND,Math.min(BOUND,p.x)); p.z=Math.max(-BOUND,Math.min(BOUND,p.z));
}

// ---------- Köylü karakterleri ----------
function buildPerson(o){
  var root=new THREE.Group(), g=new THREE.Group(); root.add(g);
  var skin=M(o.skin||0xd9a679), parts={};
  var t=o.type;
  if(t==="etek"){
    parts.skirt=mesh(new THREE.CylinderGeometry(0.3,0.64,1.0,14),M(o.bottom),0,0.6,0,g);
    mesh(new THREE.CylinderGeometry(0.645,0.66,0.1,14),M(o.trim||0xf2d16b),0,0.14,0,g);
    mesh(new THREE.BoxGeometry(0.4,0.55,0.03),M(0xeeeeee),0,0.95,0.33,g);
  } else {
    var sal=(t==="salvar");
    var leg=function(x){
      var pv=new THREE.Group(); pv.position.set(x,0.98,0);
      mesh(new THREE.CylinderGeometry(sal?0.27:0.12,sal?0.1:0.1,0.9,10),M(o.bottom),0,-0.45,0,pv);
      if(sal) mesh(new THREE.CylinderGeometry(0.115,0.115,0.07,8),M(o.trim||0xf2d16b),0,-0.86,0,pv);
      mesh(new THREE.BoxGeometry(0.17,0.1,0.3),M(0x221a14),0,-0.93,0.06,pv);
      g.add(pv); return pv;
    };
    parts.legL=leg(-0.15); parts.legR=leg(0.15);
    if(sal) mesh(new THREE.SphereGeometry(0.34,10,8),M(o.bottom),0,0.98,0,g).scale.set(1.1,0.7,0.9);
  }
  mesh(new THREE.CylinderGeometry(0.27,0.31,0.72,12),M(o.top),0,1.32,0,g);
  if(o.cardigan){
    mesh(new THREE.CylinderGeometry(0.305,0.345,0.7,12),M(o.cardigan),0,1.31,0,g);
    mesh(new THREE.BoxGeometry(0.14,0.7,0.03),M(o.top),0,1.31,0.335,g);
    for(var bi=0;bi<3;bi++) mesh(new THREE.SphereGeometry(0.025,6,6),M(0x3a2a1a),0.09,1.1+bi*0.2,0.345,g);
  }
  var arm=function(x){
    var pv=new THREE.Group(); pv.position.set(x,1.6,0);
    mesh(new THREE.CylinderGeometry(0.075,0.06,0.62,8),M(o.cardigan||o.sleeve||o.top),0,-0.31,0,pv);
    mesh(new THREE.SphereGeometry(0.07,8,8),skin,0,-0.66,0,pv);
    g.add(pv); return pv;
  };
  parts.armL=arm(-0.37); parts.armR=arm(0.37);
  mesh(new THREE.SphereGeometry(0.22,14,12),skin,0,1.88,0,g);
  mesh(new THREE.SphereGeometry(0.03,6,6),E(0x111111),-0.08,1.91,0.19,g);
  mesh(new THREE.SphereGeometry(0.03,6,6),E(0x111111),0.08,1.91,0.19,g);
  mesh(new THREE.SphereGeometry(0.04,6,6),M(0xc08a60),0,1.85,0.22,g);
  if(t==="etek"||t==="salvar"){
    var sc=new THREE.Mesh(new THREE.SphereGeometry(0.262,14,12,0,Math.PI*2,0,Math.PI*0.72),M(o.scarf||0x8a2b3a));
    sc.position.set(0,1.9,-0.045); g.add(sc);
    mesh(new THREE.CylinderGeometry(0.2,0.3,0.26,12),M(o.scarf||0x8a2b3a),0,1.64,-0.02,g);
    mesh(new THREE.SphereGeometry(0.07,8,8),M(o.scarf||0x8a2b3a),0,1.7,0.15,g);
    mesh(new THREE.BoxGeometry(0.16,0.012,0.012),E(0x111111),-0.08,1.97,0.2,g).rotation.z=0.2;
  } else {
    mesh(new THREE.SphereGeometry(0.06,6,6),M(0xcfcfcf),-0.2,1.9,0,g);
    mesh(new THREE.SphereGeometry(0.06,6,6),M(0xcfcfcf),0.2,1.9,0,g);
    mesh(new THREE.BoxGeometry(0.22,0.045,0.05),M(0xe8e8e8),0,1.8,0.2,g);
    mesh(new THREE.BoxGeometry(0.07,0.015,0.02),M(0xdddddd),-0.08,1.96,0.2,g);
    mesh(new THREE.BoxGeometry(0.07,0.015,0.02),M(0xdddddd),0.08,1.96,0.2,g);
    if(o.hat==="takke"){ mesh(new THREE.SphereGeometry(0.235,12,8,0,Math.PI*2,0,Math.PI/2),M(0xf4f1e6),0,1.93,0,g); }
    else { mesh(new THREE.CylinderGeometry(0.25,0.25,0.08,12),M(o.hatC||0x3a3a3a),0,2.06,0,g); mesh(new THREE.BoxGeometry(0.3,0.02,0.16),M(o.hatC||0x3a3a3a),0,2.03,0.22,g); }
  }
  if(o.cane){
    var cn=new THREE.Group(); cn.position.set(0.5,0,0.3);
    mesh(new THREE.CylinderGeometry(0.025,0.025,1.1,6),M(0x5a3a1a),0,0.55,0,cn);
    var hook=mesh(new THREE.TorusGeometry(0.07,0.022,6,12,Math.PI),M(0x5a3a1a),0.07,1.1,0,cn);
    g.add(cn); parts.armR.rotation.x=-0.55; parts.armR.position.z=0.05; parts.cane=true;
  }
  root.userData={inner:g,parts:parts,type:t};
  return root;
}
function animPerson(root,t,sp){
  var p=root.userData.parts,g=root.userData.inner,s=Math.sin(t*9)*0.65*sp;
  if(p.legL){p.legL.rotation.x=s;p.legR.rotation.x=-s;}
  if(p.skirt){p.skirt.rotation.z=Math.sin(t*9)*0.05*sp;}
  p.armL.rotation.x=-s*0.8; if(!p.cane)p.armR.rotation.x=s*0.8;
  g.position.y=Math.abs(Math.sin(t*9))*0.06*sp+Math.sin(t*2)*0.008;
}

var CHARS=[
 {key:"fatma",name:"Fatma Teyze",desc:"Etekli, çevik. Hızlı yürür.",spd:1.1,fear:1.1,stam:1.0,o:{type:"etek",bottom:0x6b2f7a,trim:0xf2d16b,top:0xd8c9a8,scarf:0xc23b55,sleeve:0xd8c9a8,skin:0xe3b78f}},
 {key:"hatice",name:"Hatice Teyze",desc:"Şalvarlı. Nefesi güçlü.",spd:1.0,fear:1.0,stam:1.7,o:{type:"salvar",bottom:0x2f6a4a,trim:0xf2d16b,top:0xe9d9b5,scarf:0x3f5fa8,sleeve:0xe9d9b5,skin:0xe0b087}},
 {key:"mehmet",name:"Mehmet Dede",desc:"Bastonlu, cesur. Az korkar.",spd:0.92,fear:0.65,stam:1.0,o:{type:"baston",bottom:0x4a4034,top:0xd8d2c0,sleeve:0x6b5a3c,hat:"kasket",hatC:0x5a5a52,cane:true,skin:0xd2a07a}},
 {key:"osman",name:"Osman Dede",desc:"Hırkalı. Çabuk toparlanır.",spd:0.97,fear:1.0,stam:1.0,decay:1.8,o:{type:"hirka",bottom:0x35404f,top:0xcfc7b0,cardigan:0x7a4a2a,hat:"takke",skin:0xd9a883}}
];
var NPCDEF=[
 {id:"muhtar",name:"Muhtar Rıza Dede",x:3.5,z:2.5,face:-0.9,o:{type:"baston",bottom:0x3d3d3d,top:0xc9c1a8,cardigan:0x2f4a5a,hat:"kasket",hatC:0x2a2a2a,cane:true,skin:0xd0a078}},
 {id:"ayse",name:"Ayşe Teyze",x:-19.2,z:-4.6,face:1.2,o:{type:"etek",bottom:0x8a3b2a,top:0xe0d4b8,scarf:0xe8c24a,skin:0xe3b78f}},
 {id:"hasan",name:"Hasan Dede",x:15.2,z:-6.5,face:-1.2,o:{type:"hirka",bottom:0x3a3a30,top:0xbdb59c,cardigan:0x4a5a3a,hat:"takke",skin:0xd2a07a}},
 {id:"zeynep",name:"Zeynep Nine",x:-16,z:-23.5,face:0.5,o:{type:"salvar",bottom:0x7a2a4a,trim:0xf2d16b,top:0xd8d0b8,scarf:0x2f7a6a,skin:0xdcae88}},
 {id:"hoca",name:"Hoca Dede",x:0,z:-16.5,face:0,o:{type:"baston",bottom:0x2e2e2e,top:0xeeeeee,cardigan:0x59482e,hat:"takke",cane:true,skin:0xd2a47c}},
 {id:"emine",name:"Emine Hala",x:-8,z:8,face:0.8,o:{type:"etek",bottom:0x2f4f7a,trim:0xdddddd,top:0xcfc3a8,scarf:0x7a3a8a,skin:0xe0b48c}}
];

// ---------- Cin ----------
function buildCin(){
  var g=new THREE.Group();
  var robe=new THREE.MeshLambertMaterial({color:0x050505,transparent:true,opacity:0.93});
  mesh(new THREE.CylinderGeometry(0.28,1.0,3.1,12),robe,0,1.55,0,g);
  mesh(new THREE.SphereGeometry(0.34,12,10),new THREE.MeshBasicMaterial({color:0x8a8a7a}),0,3.3,0,g);
  mesh(new THREE.SphereGeometry(0.075,8,8),E(0xff2a00),-0.14,3.36,0.28,g);
  mesh(new THREE.SphereGeometry(0.075,8,8),E(0xff2a00),0.14,3.36,0.28,g);
  mesh(new THREE.BoxGeometry(0.24,0.1,0.05),E(0x000000),0,3.14,0.31,g);
  var h1=mesh(new THREE.ConeGeometry(0.07,0.38,6),M(0x3a0808),-0.2,3.7,0,g); h1.rotation.z=0.4;
  var h2=mesh(new THREE.ConeGeometry(0.07,0.38,6),M(0x3a0808),0.2,3.7,0,g); h2.rotation.z=-0.4;
  var a1=mesh(new THREE.CylinderGeometry(0.06,0.03,1.9,6),robe,-0.7,2.3,0.7,g); a1.rotation.x=-1.2; a1.rotation.z=-0.3;
  var a2=mesh(new THREE.CylinderGeometry(0.06,0.03,1.9,6),robe,0.7,2.3,0.7,g); a2.rotation.x=-1.2; a2.rotation.z=0.3;
  var L=new THREE.PointLight(0xff2200,0.9,11); L.position.set(0,3.3,0.4); g.add(L);
  g.visible=false; scene.add(g); return g;
}

// ---------- Dünya ----------
var houses=[], pickups=[], npcs=[], flickers=[];
var player=null, playerLight=new THREE.PointLight(0xffcc88,1.0,15); scene.add(playerLight);

function buildHouse(hx,hz,w,d,wallC,roofC,enter,name){
  var gr=new THREE.Group(); gr.position.set(hx,0,hz); scene.add(gr);
  var Hh=3.2,t=0.35,gap=1.9;
  function wall(ww,hh,dd,x,y,z,col){ mesh(new THREE.BoxGeometry(ww,hh,dd),M(col||wallC),x,y,z,gr); }
  wall(w,Hh,t,0,Hh/2,-d/2); addCol(hx,hz-d/2,w,t);
  wall(t,Hh,d,-w/2,Hh/2,0); addCol(hx-w/2,hz,t,d);
  wall(t,Hh,d,w/2,Hh/2,0); addCol(hx+w/2,hz,t,d);
  if(enter){
    var fw=(w-gap)/2;
    wall(fw,Hh,t,-(gap/2+fw/2),Hh/2,d/2); addCol(hx-(gap/2+fw/2),hz+d/2,fw,t);
    wall(fw,Hh,t,(gap/2+fw/2),Hh/2,d/2); addCol(hx+(gap/2+fw/2),hz+d/2,fw,t);
    wall(gap,Hh-2.5,t,0,2.5+(Hh-2.5)/2,d/2);
    mesh(new THREE.BoxGeometry(0.12,2.5,0.12),M(0x3a2410),-gap/2,1.25,d/2+0.05,gr);
    mesh(new THREE.BoxGeometry(0.12,2.5,0.12),M(0x3a2410),gap/2,1.25,d/2+0.05,gr);
  } else {
    wall(w,Hh,t,0,Hh/2,d/2); addCol(hx,hz+d/2,w,t);
    mesh(new THREE.BoxGeometry(1.4,2.2,0.1),M(0x4a2e14),0,1.1,d/2+0.2,gr);
  }
  for(var s=-1;s<=1;s+=2){ mesh(new THREE.BoxGeometry(0.06,0.8,0.9),E(enter?0xffc86a:0x2a2a22),s*(w/2+0.02),1.8,-d/6,gr); }
  mesh(new THREE.BoxGeometry(w-0.4,0.06,d-0.4),M(0x5a4028),0,0.03,0,gr);
  var roof=new THREE.Mesh(new THREE.ConeGeometry(1,2.1,4),M(roofC));
  roof.rotation.y=Math.PI/4; roof.scale.set((w+1.2)/1.4142,1,(d+1.2)/1.4142); roof.position.y=Hh+1.05; gr.add(roof);
  mesh(new THREE.BoxGeometry(0.6,1.4,0.6),M(0x6a6a62),w/4,Hh+1.1,-d/4,gr);
  var h={x:hx,z:hz,w:w,d:d,roof:roof,enter:enter,name:name};
  if(enter){
    var lamp=new THREE.PointLight(0xffaa55,1.1,11); lamp.position.set(0,2.5,0); gr.add(lamp); flickers.push(lamp); h.lamp=lamp;
    mesh(new THREE.SphereGeometry(0.14,8,8),E(0xffe0a0),0,2.6,0,gr);
    mesh(new THREE.BoxGeometry(w-1.6,0.5,1.0),M(0x7a3b3b),0,0.3,-d/2+0.8,gr);
    mesh(new THREE.BoxGeometry(w-1.6,0.35,0.3),M(0x9a5b3b),0,0.7,-d/2+0.45,gr);
    mesh(new THREE.CylinderGeometry(0.7,0.7,0.5,12),M(0x6a4a2a),-w/4,0.25,d/5,gr);
    mesh(new THREE.BoxGeometry(1.1,1.0,0.8),M(0x555048),w/2-1.0,0.5,-d/2+0.7,gr);
    mesh(new THREE.BoxGeometry(0.8,0.1,0.8),E(0xff6a1a),w/2-1.0,1.03,-d/2+0.7,gr);
    mesh(new THREE.BoxGeometry(2.4,0.04,1.5),M(0xa83a3a),0,0.08,d/6,gr);
  }
  houses.push(h); return h;
}
function inHouse(h,x,z){return h.enter && x>h.x-h.w/2+0.2&&x<h.x+h.w/2-0.2&&z>h.z-h.d/2+0.2&&z<h.z+h.d/2-0.2;}

function makePickup(kind,x,y,z){
  var g=new THREE.Group(); g.position.set(x,y,z);
  if(kind==="kandil"){
    mesh(new THREE.CylinderGeometry(0.14,0.17,0.28,10),E(0xffcc44),0,0,0,g);
    mesh(new THREE.CylinderGeometry(0.2,0.14,0.08,10),M(0x553311),0,-0.17,0,g);
    mesh(new THREE.ConeGeometry(0.05,0.18,6),E(0xff8822),0,0.22,0,g);
  } else if(kind==="tuz"){
    mesh(new THREE.CylinderGeometry(0.13,0.15,0.3,10),E(0xf6f6f6),0,0,0,g);
    mesh(new THREE.CylinderGeometry(0.1,0.1,0.07,10),E(0x3a6ad0),0,0.18,0,g);
  } else {
    mesh(new THREE.ConeGeometry(0.2,0.34,3),E(0x2fbf6a),0,0,0,g).rotation.x=Math.PI;
    mesh(new THREE.TorusGeometry(0.16,0.015,6,12),E(0x222222),0,0.2,0,g);
  }
  mesh(new THREE.SphereGeometry(0.5,10,8),E(0xffee99,0.18),0,0,0,g);
  scene.add(g);
  var p={kind:kind,obj:g,taken:false,x:x,z:z,y:y};
  pickups.push(p); return p;
}

function buildWorld(){
  mesh(new THREE.PlaneGeometry(130,130),M(0x1b2a18),0,0,0,scene).rotation.x=-Math.PI/2;
  var dirt=0x3a2f22;
  var c=mesh(new THREE.CircleGeometry(8,24),M(dirt),0,0.02,0,scene); c.rotation.x=-Math.PI/2;
  [[0,-12,4,40],[-14,-3,22,3.5],[14,-5,22,3.5],[-12,-18,14,3],[0,14,4,16]].forEach(function(s){
    var m=mesh(new THREE.PlaneGeometry(s[2],s[3]),M(dirt),s[0],0.02,s[1],scene); m.rotation.x=-Math.PI/2;
  });
  // çeşme
  mesh(new THREE.CylinderGeometry(1.8,2.0,0.7,16),M(0x777770),0,0.35,0,scene);
  mesh(new THREE.CylinderGeometry(1.5,1.5,0.1,16),E(0x335577),0,0.7,0,scene);
  mesh(new THREE.CylinderGeometry(0.28,0.4,2.2,10),M(0x888880),0,1.6,0,scene);
  mesh(new THREE.SphereGeometry(0.35,8,8),M(0x888880),0,2.8,0,scene);
  addCol(0,0,3.4,3.4);
  // evler
  var hG=buildHouse(-17,-6,8,7,0xb9a98a,0x6a2a1a,true,"Yeşil Ev"); hG.roof.material=M(0x2e6b3a);
  var hB=buildHouse(17,-8,8,7,0xa9b4bd,0x2a3a6a,true,"Mavi Ev"); hB.roof.material=M(0x2a4f8a);
  var hR=buildHouse(-18,-26,8,7,0xc2a89a,0x7a2020,true,"Kırmızı Ev");
  buildHouse(-30,10,7,6,0xaa9f8a,0x4a3020,false);
  buildHouse(27,12,7,6,0xb0a590,0x4a3a28,false);
  buildHouse(20,-27,7,6,0xa8a090,0x4a2a20,false);
  buildHouse(-31,-13,7,6,0xb3a58a,0x3a3a30,false);
  buildHouse(32,-14,7,6,0xaa9d88,0x553a2a,false);
  // cami
  mesh(new THREE.BoxGeometry(11,6.5,8),M(0xd6d0c0),0,3.25,-27,scene); addCol(0,-27,11,8);
  mesh(new THREE.SphereGeometry(4,16,10,0,Math.PI*2,0,Math.PI/2),M(0x4a6a6a),0,6.5,-27,scene);
  mesh(new THREE.CylinderGeometry(0.55,0.65,12,10),M(0xe8e2d2),7,6,-27,scene); addCol(7,-27,1.4,1.4);
  mesh(new THREE.ConeGeometry(0.75,2.4,10),M(0x4a6a6a),7,13.2,-27,scene);
  mesh(new THREE.BoxGeometry(2,3,0.2),M(0x2a1a0a),0,1.5,-22.95,scene);
  var cl=new THREE.PointLight(0x66ffaa,0.5,12); cl.position.set(0,4,-20); scene.add(cl);
  // mezarlık
  for(var i=0;i<12;i++){ var gx=30+(i%4)*2.6, gz=-34+Math.floor(i/4)*3; mesh(new THREE.BoxGeometry(0.7,1.1,0.18),M(0x6a6a66),gx,0.55,gz,scene).rotation.y=(Math.random()-0.5)*0.3; }
  addCol(33.5,-31,11,10);
  // ağaçlar
  var rnd=function(a,b){return a+Math.random()*(b-a);};
  for(var n=0;n<46;n++){
    var tx=rnd(-44,44),tz=rnd(-44,44),ok=true;
    if(Math.hypot(tx,tz)<8||Math.hypot(tx,tz-14)<7) ok=false;
    houses.forEach(function(h){ if(Math.abs(tx-h.x)<h.w/2+3&&Math.abs(tz-h.z)<h.d/2+3) ok=false; });
    if(Math.abs(tx)<8&&tz<-18&&tz>-34) ok=false;
    if(tx>26&&tz<-28) ok=false;
    if(!ok)continue;
    var s=rnd(0.9,1.5);
    mesh(new THREE.CylinderGeometry(0.2*s,0.3*s,2.6*s,6),M(0x2e2016),tx,1.3*s,tz,scene);
    mesh(new THREE.ConeGeometry(1.5*s,3.4*s,7),M(0x14301c),tx,3.6*s,tz,scene);
    mesh(new THREE.ConeGeometry(1.1*s,2.6*s,7),M(0x1a3a22),tx,5.2*s,tz,scene);
    addCol(tx,tz,0.8,0.8);
  }
  // dağlar
  for(var k=0;k<22;k++){ var a=k/22*Math.PI*2, r=62; mesh(new THREE.ConeGeometry(rnd(10,16),rnd(14,26),6),M(0x0c1018),Math.cos(a)*r,6,Math.sin(a)*r,scene); }
  // çit
  for(var f=-4;f<=4;f++){ mesh(new THREE.BoxGeometry(0.15,1.1,0.15),M(0x4a3420),f*2.2-10,0.55,22,scene); }
  mesh(new THREE.BoxGeometry(20,0.1,0.1),M(0x4a3420),-1,0.9,22,scene);
  // eşyalar
  [[hG,"kandil"],[hB,"tuz"],[hR,"muska"]].forEach(function(q){
    var h=q[0], px=h.x-h.w/2+0.9, pz=h.z+0.3;
    mesh(new THREE.BoxGeometry(0.9,0.8,0.9),M(0x6a4a2a),px,0.4,pz,scene);
    makePickup(q[1],px,1.0,pz);
  });
  // köylüler
  NPCDEF.forEach(function(n){
    var p=buildPerson(n.o); p.position.set(n.x,0,n.z); p.rotation.y=n.face; scene.add(p);
    addCol(n.x,n.z,0.9,0.9);
    npcs.push({def:n,obj:p,x:n.x,z:n.z});
  });
}

// ---------- Oyun durumu ----------
var state="menu", selChar=0, lineup=[], T=0;
var yaw=0, pitch=0.35, fear=0, stam=100, tLeft=TIME_LIMIT, runLock=false;
var done=[false,false,false,false,false,false];
var items={kandil:false,tuz:false,muska:false};
var cin=null, cinState={active:false,stun:0,blink:10,pos:new THREE.Vector3(0,0,-60),spd:3.1};
var ritual=0, actDown=false, runDown=false, dlgOpen=false, dlgLines=[], dlgIdx=0, dlgNpc=null, hbT=0, shakeT=0;
var keys={};
var joy={id:null,ox:0,oy:0,x:0,y:0}, look={id:null,lx:0,ly:0};
var FOUNTAIN={x:0,z:0};

buildWorld();
cin=buildCin();

function layoutLineup(){
  if(!lineup.length)return;
  var halfH=Math.tan(65*Math.PI/360)*7.5, halfW=halfH*(W/H);
  var sp=Math.min(2.3,halfW*1.7/3);
  lineup.forEach(function(p,i){ p.position.set((i-1.5)*sp,0,12); });
}
var menuLight=new THREE.PointLight(0xffbb77,1.4,16); menuLight.position.set(0,3.5,15); scene.add(menuLight);
CHARS.forEach(function(c){ var p=buildPerson(c.o); scene.add(p); lineup.push(p); });
layoutLineup();

// menü arayüzü
var cardsEl=$("cards");
CHARS.forEach(function(c,i){
  var d=document.createElement("div"); d.className="card"+(i===0?" sel":"");
  var b=document.createElement("b"); b.textContent=c.name; var s=document.createElement("span"); s.textContent=c.desc;
  d.appendChild(b); d.appendChild(s);
  d.addEventListener("click",function(){ selChar=i; var cs=cardsEl.children; for(var j=0;j<cs.length;j++)cs[j].className="card"+(j===i?" sel":""); });
  cardsEl.appendChild(d);
});
$("bHelp").addEventListener("click",function(){$("help").className="ov";});
$("helpX").addEventListener("click",function(){$("help").className="ov hide";});
$("bBoard").addEventListener("click",function(){$("boardOv").className="ov";loadBoard($("boardMenu"));});
$("boardX").addEventListener("click",function(){$("boardOv").className="ov hide";});
$("go").addEventListener("click",startGame);
$("again").addEventListener("click",function(){ $("end").className="ov hide"; resetToMenu(); });

// ---------- Ses ----------
var AC=null;
function initAudio(){
  if(AC)return;
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    var o1=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();
    o1.type="sawtooth";o2.type="sawtooth";o1.frequency.value=46;o2.frequency.value=46.8;
    f.type="lowpass";f.frequency.value=130;g.gain.value=0.07;
    o1.connect(f);o2.connect(f);f.connect(g);g.connect(AC.destination);o1.start();o2.start();
  }catch(e){AC=null;}
}
function thump(v){
  if(!AC)return;
  try{ var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime; o.frequency.value=58; o.connect(g); g.connect(AC.destination);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+0.02); g.gain.exponentialRampToValueAtTime(0.001,t+0.22); o.start(t); o.stop(t+0.25);}catch(e){}
}
function scream(){
  if(!AC)return;
  try{ var len=AC.sampleRate*0.7,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
  for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
  var s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter(); f.type="bandpass";f.frequency.value=900; s.buffer=buf; g.gain.value=0.5; s.connect(f);f.connect(g);g.connect(AC.destination);s.start();}catch(e){}
}

// ---------- Yardımcılar ----------
function toast(msg,ms){ var t=$("toast"); t.textContent=msg; t.style.opacity=1; clearTimeout(toast.h); toast.h=setTimeout(function(){t.style.opacity=0;},ms||2200); }
function flash(a){ var f=$("flash"); f.style.transition="none"; f.style.opacity=a||0.6; setTimeout(function(){f.style.transition="opacity .6s"; f.style.opacity=0;},30); }
function dist(ax,az,bx,bz){return Math.hypot(ax-bx,az-bz);}
function itemCount(){return (items.kandil?1:0)+(items.tuz?1:0)+(items.muska?1:0);}
function doneCount(){var n=0;for(var i=0;i<done.length;i++)if(done[i])n++;return n;}

function renderTasks(){
  var L=[
    [done[0],"Meydandaki Muhtar Dede ile konuş"],
    [done[1],"Yeşil evden KANDİL al"],
    [done[2],"Mavi evden TUZ al"],
    [done[3],"Kırmızı evden MUSKA al"],
    [done[4],"Cami avlusunda Hoca Dede'ye ver"],
    [done[5],"Çeşme başında DUA ET"]
  ];
  var el=$("tasks"); el.innerHTML="<b>GÖREVLER</b>";
  L.forEach(function(x){ var d=document.createElement("div"); if(x[0])d.className="ok"; d.textContent=(x[0]?"✔ ":"▫ ")+x[1]; el.appendChild(d); });
}

// ---------- Diyalog ----------
function npcLines(id){
  if(id==="muhtar"){
    if(!done[0]) return {l:["Evladım, hayırdır bu saatte dışarıda? Köyü bir cin bastı, gece olunca dolaşıyor!","Kurtuluşumuz için üç şey lazım: Yeşil evden kandil, Mavi evden tuz, Kırmızı evden muska.","Hepsini cami avlusunda Hoca Dede'ye götür. Sonra çeşmenin başında duayı bitireceksin.","Cin seni görürse KOŞ! Evlere gir, orada yavaşlar. Haydi, Allah yardımcın olsun!"],after:function(){done[0]=true;startCin();renderTasks();toast("Cin uyandı... Dikkat!",2600);}};
    return {l:["Ne duruyorsun evladım? Eşyaları bul, vakit daralıyor!","Cin yaklaşırsa en yakın eve gir."]};
  }
  if(id==="ayse"){
    if(!items.kandil) return {l:["Ay oğlum, korkudan ellerim titriyor... Cin dolaşıyor bu aralar.","Kandil, sol duvardaki sandığın üstünde duruyor. Al da git bu evden."]};
    return {l:["Kandili aldın mı, hayırlı olsun. Işığı cini uzak tutar derler."]};
  }
  if(id==="hasan"){
    if(!items.tuz) return {l:["Cin dediğin tuzdan ürkermiş, eskiler öyle derdi.","Tuz kavanozu sol duvardaki sandığın üstünde, al evladım."]};
    return {l:["Tuz yanında, korkma. Bastonumu da versem veririm ama bana lazım, hehe."]};
  }
  if(id==="zeynep"){
    if(!items.muska) return {l:["Hoca Efendi şu muskayı bana yazmıştı. Sol duvardaki sandığın üstündeki muskayı al, sana lazım.","Cin kapıdan girince bile ışıktan yavaşlıyor, bunu sakın unutma kızım."]};
    return {l:["Muskayı sakla. Cin pençesini vurduğunda seni korur."]};
  }
  if(id==="emine"){
    return {l:["Gece olunca ahırın yanında bir gölge gördüm, tüylerim diken diken oldu!","Cin evlerin içinde yavaşlıyor. Koşamıyorsan eve kaç, nefes al."]};
  }
  if(id==="hoca"){
    if(!done[0]) return {l:["Muhtar seni çağırıyor evladım, önce onunla konuş."]};
    if(!done[4]){
      if(itemCount()<3) return {l:["Evladım, kandil, tuz ve muskayı getir. Şimdilik "+itemCount()+"/3 var.","Kandil Yeşil evde, tuz Mavi evde, muska Kırmızı evde."]};
      return {l:["Maşallah, hepsini getirdin! Allah razı olsun.","Şimdi çeşmenin başına git ve DUA ET düğmesini basılı tut. Dua bitene kadar bırakma.","Cin sana saldıracak. Korkma, kaçma, ama yakalanma da!"],after:function(){done[4]=true;renderTasks();toast("Çeşmeye git ve DUA ET!",2600);cinState.spd+=0.5;}};
    }
    return {l:["Haydi evladım, çeşmeye! Dua seni bekliyor."]};
  }
  return {l:["..."]};
}
function openDialog(npc){
  var r=npcLines(npc.def.id); dlgLines=r.l; dlgIdx=0; dlgNpc=r; dlgOpen=true;
  $("dName").textContent=npc.def.name; $("dTxt").textContent=dlgLines[0]; $("dlg").className="";
  fear=Math.max(0,fear-18);
}
$("dlg").addEventListener("click",function(){
  dlgIdx++;
  if(dlgIdx>=dlgLines.length){ $("dlg").className="hide"; dlgOpen=false; if(dlgNpc&&dlgNpc.after)dlgNpc.after(); dlgNpc=null; }
  else $("dTxt").textContent=dlgLines[dlgIdx];
});

// ---------- Cin ----------
function startCin(){
  cinState.active=true; cinState.stun=0; cinState.blink=14;
  var a=Math.random()*6.28; cinState.pos.set(player.position.x+Math.cos(a)*38,0,player.position.z+Math.sin(a)*38);
  cinState.pos.x=Math.max(-BOUND,Math.min(BOUND,cinState.pos.x)); cinState.pos.z=Math.max(-BOUND,Math.min(BOUND,cinState.pos.z));
  cin.visible=true; scream();
}
function blinkCin(){
  var a=Math.random()*6.28, r=13+Math.random()*3;
  cinState.pos.set(player.position.x+Math.cos(a)*r,0,player.position.z+Math.sin(a)*r);
  cinState.pos.x=Math.max(-BOUND,Math.min(BOUND,cinState.pos.x)); cinState.pos.z=Math.max(-BOUND,Math.min(BOUND,cinState.pos.z));
  flash(0.25);
}

// ---------- Etkileşim ----------
function nearest(){
  var best=null,bd=99,px=player.position.x,pz=player.position.z;
  npcs.forEach(function(n){ var d=dist(px,pz,n.x,n.z); if(d<3.2&&d<bd){bd=d;best={type:"npc",ref:n,label:"KONUŞ"};} });
  pickups.forEach(function(p){ if(p.taken)return; var d=dist(px,pz,p.x,p.z); if(d<2.4&&d<bd){bd=d;best={type:"pick",ref:p,label:"AL"};} });
  if(!best && done[4] && !done[5] && dist(px,pz,FOUNTAIN.x,FOUNTAIN.z)<5.5) best={type:"ritual",label:"DUA ET (BAS-TUT)"};
  return best;
}
var curAct=null;
function doAction(){
  if(!curAct||dlgOpen)return;
  if(curAct.type==="npc"){ openDialog(curAct.ref); }
  else if(curAct.type==="pick"){
    var p=curAct.ref; p.taken=true; scene.remove(p.obj); items[p.kind]=true;
    var map={kandil:1,tuz:2,muska:3}; done[map[p.kind]]=true; renderTasks();
    var msg={kandil:"Kandili aldın! Işığın genişledi, korku daha yavaş artıyor.",tuz:"Tuzu aldın! Cin biraz yavaşladı.",muska:"Muskayı aldın! Cin vurunca daha az korkarsın."}[p.kind];
    toast(msg,3000); flash(0.25);
    if(p.kind==="tuz")cinState.spd*=0.88;
  }
}
function setAct(pressed){ actDown=pressed; if(pressed&&state==="play")doAction(); }
var actEl=$("act"), runEl=$("run");
["pointerdown"].forEach(function(ev){ actEl.addEventListener(ev,function(e){e.preventDefault();setAct(true);}); runEl.addEventListener(ev,function(e){e.preventDefault();runDown=true;}); });
["pointerup","pointercancel","pointerleave"].forEach(function(ev){ actEl.addEventListener(ev,function(){actDown=false;}); runEl.addEventListener(ev,function(){runDown=false;}); });

// ---------- Girdi ----------
function onStart(e){
  if(state!=="play"||dlgOpen)return;
  var handled=false;
  for(var i=0;i<e.changedTouches.length;i++){
    var t=e.changedTouches[i];
    if(t.target.closest&&t.target.closest(".btn"))continue;
    handled=true;
    if(t.clientX<W*0.5&&joy.id===null){ joy.id=t.identifier;joy.ox=t.clientX;joy.oy=t.clientY;joy.x=0;joy.y=0;
      var s=$("stick"); s.style.display="block"; s.style.left=t.clientX+"px"; s.style.top=t.clientY+"px"; $("knob").style.transform="translate(0,0)"; }
    else if(t.clientX>=W*0.5&&look.id===null){ look.id=t.identifier;look.lx=t.clientX;look.ly=t.clientY; }
  }
  if(handled)e.preventDefault();
}
function onMove(e){
  for(var i=0;i<e.changedTouches.length;i++){
    var t=e.changedTouches[i];
    if(t.identifier===joy.id){ var dx=t.clientX-joy.ox,dy=t.clientY-joy.oy,l=Math.hypot(dx,dy),m=50; if(l>m){dx=dx/l*m;dy=dy/l*m;} joy.x=dx/m;joy.y=dy/m; $("knob").style.transform="translate("+dx+"px,"+dy+"px)"; }
    else if(t.identifier===look.id){ yaw-=(t.clientX-look.lx)*0.0065; pitch=Math.max(0.05,Math.min(0.9,pitch+(t.clientY-look.ly)*0.004)); look.lx=t.clientX;look.ly=t.clientY; }
  }
  e.preventDefault();
}
function onEnd(e){
  for(var i=0;i<e.changedTouches.length;i++){
    var t=e.changedTouches[i];
    if(t.identifier===joy.id){joy.id=null;joy.x=0;joy.y=0;$("stick").style.display="none";}
    if(t.identifier===look.id){look.id=null;}
  }
}
document.addEventListener("touchstart",onStart,{passive:false});
document.addEventListener("touchmove",onMove,{passive:false});
document.addEventListener("touchend",onEnd);
document.addEventListener("touchcancel",onEnd);
var mdrag=false,mlx=0,mly=0;
document.addEventListener("mousedown",function(e){ if(state==="play"&&e.clientX>W*0.5&&!(e.target.closest&&e.target.closest(".btn"))){mdrag=true;mlx=e.clientX;mly=e.clientY;} });
document.addEventListener("mousemove",function(e){ if(mdrag){yaw-=(e.clientX-mlx)*0.006;pitch=Math.max(0.05,Math.min(0.9,pitch+(e.clientY-mly)*0.004));mlx=e.clientX;mly=e.clientY;} });
document.addEventListener("mouseup",function(){mdrag=false;});
document.addEventListener("keydown",function(e){ if(e.target.tagName==="INPUT")return; keys[e.key.toLowerCase()]=true; if(e.key===" "||e.key==="e")setAct(true); });
document.addEventListener("keyup",function(e){ keys[e.key.toLowerCase()]=false; if(e.key===" "||e.key==="e")actDown=false; });

// ---------- Başlat / bitir ----------
function startGame(){
  var nm=($("nm").value||"").replace(/[<>]/g,"").trim().slice(0,16)||"Isimsiz";
  window.__name=nm;
  initAudio(); if(AC&&AC.state==="suspended")AC.resume();
  lineup.forEach(function(p){scene.remove(p);}); menuLight.visible=false;
  var ch=CHARS[selChar]; window.__ch=ch;
  if(player)scene.remove(player);
  player=buildPerson(ch.o); player.position.set(0,0,14); scene.add(player);
  yaw=Math.PI; pitch=0.35; fear=0; stam=100; tLeft=TIME_LIMIT; ritual=0; done=[false,false,false,false,false,false];
  items={kandil:false,tuz:false,muska:false};
  pickups.forEach(function(p){ if(p.taken){p.taken=false;scene.add(p.obj);} });
  cinState.active=false; cinState.spd=3.1; cin.visible=false; cinState.stun=0;
  playerLight.intensity=1.0; playerLight.distance=15;
  state="play"; dlgOpen=false;
  $("menu").className="hide"; $("hud").className=""; $("obj").style.display="block"; $("dlg").className="hide";
  renderTasks();
  toast("Muhtar Dede meydanda, çeşmenin yanında. Git, konuş!",3500);
}
function resetToMenu(){
  state="menu"; $("hud").className="hide"; $("menu").className="";
  if(player){scene.remove(player);player=null;}
  cin.visible=false; cinState.active=false;
  lineup.forEach(function(p){scene.add(p);}); menuLight.visible=true;
  $("vig").style.opacity=0;
}
function endGame(win,msg){
  if(state!=="play")return; state="end";
  var secs=Math.round(TIME_LIMIT-tLeft);
  var score=doneCount()*150+(win?1000+Math.round(tLeft)*2+Math.round((100-fear)*3):0);
  $("hud").className="hide"; $("stick").style.display="none";
  $("endTitle").textContent=win?"KURTULDUN! 🌅":"CİN SENİ YAKALADI 👻";
  $("endTitle").style.color=win?"#7e7":"#e55";
  $("endMsg").textContent=msg; $("endScore").textContent="Puan: "+score+"  ("+secs+" sn)";
  $("endSave").textContent="Skor kaydediliyor..."; $("endBoard").innerHTML=""; $("end").className="ov";
  saveScore({oyuncu_adi:window.__name,puan:score,sure:secs,sonuc:win?"kazandi":"kaybetti",karakter:window.__ch.name}).then(function(m){ $("endSave").textContent=m; return loadBoard($("endBoard")); });
}

// ---------- Güncelleme ----------
function angDiff(a,b){var d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d;}
function update(dt){
  var ch=window.__ch;
  tLeft-=dt; if(tLeft<=0){endGame(false,"Sabah oldu ama dua tamamlanamadı. Cin köyü ele geçirdi.");return;}
  if(dlgOpen){ return; }
  // girdi
  var fw=-joy.y, st=joy.x;
  if(keys.w||keys.arrowup)fw+=1; if(keys.s||keys.arrowdown)fw-=1; if(keys.d||keys.arrowright)st+=1; if(keys.a||keys.arrowleft)st-=1;
  if(keys.q)yaw+=1.8*dt; if(keys.e&&false)yaw-=1.8*dt;
  var len=Math.hypot(fw,st); if(len>1){fw/=len;st/=len;len=1;}
  var wantRun=(runDown||keys.shift)&&len>0.15;
  var running=wantRun&&stam>3&&!runLock;
  if(stam<=3)runLock=true; if(stam>30)runLock=false;
  var sp=(running?6.9:4.2)*ch.spd;
  var mvx=Math.sin(yaw)*fw-Math.cos(yaw)*st, mvz=Math.cos(yaw)*fw+Math.sin(yaw)*st;
  var pp=player.position;
  pp.x+=mvx*sp*dt; pp.z+=mvz*sp*dt; resolve(pp,0.42);
  if(len>0.12){ var target=Math.atan2(mvx,mvz); player.rotation.y+=angDiff(player.rotation.y,target)*Math.min(1,dt*12); }
  animPerson(player,T,len>0.12?(running?1.35:0.9):0);
  stam=running?Math.max(0,stam-24*dt):Math.min(100,stam+11*ch.stam*dt);
  // ev içi
  var inside=null;
  houses.forEach(function(h){ var i=inHouse(h,pp.x,pp.z); h.roof.visible=!i; if(i)inside=h; });
  // kamera
  var cd=inside?3.4:4.8, hz=Math.cos(pitch)*cd, ch2=Math.sin(pitch)*cd;
  var cx=pp.x-Math.sin(yaw)*hz, cz=pp.z-Math.cos(yaw)*hz, cy=pp.y+1.7+ch2;
  if(inside){ cx=Math.max(inside.x-inside.w/2+0.4,Math.min(inside.x+inside.w/2-0.4,cx)); cz=Math.max(inside.z-inside.d/2+0.4,Math.min(inside.z+inside.d/2-0.4,cz)); cy=Math.min(cy,3.0); }
  if(shakeT>0){shakeT-=dt;cx+=(Math.random()-0.5)*0.25;cy+=(Math.random()-0.5)*0.25;}
  camera.position.set(cx,cy,cz); camera.lookAt(pp.x,pp.y+1.5,pp.z);
  playerLight.position.set(pp.x,2.6,pp.z);
  playerLight.intensity=1.0+(items.kandil?0.7:0); playerLight.distance=15+(items.kandil?6:0);
  // cin
  var dC=99;
  if(cinState.active){
    cinState.stun-=dt;
    if(cinState.stun>0){ cin.visible=false; }
    else{
      cin.visible=true;
      var ddx=pp.x-cinState.pos.x, ddz=pp.z-cinState.pos.z; dC=Math.hypot(ddx,ddz);
      var cs=cinState.spd*(inside?0.5:1)*(done[4]?1.15:1);
      if(dC>0.1){ cinState.pos.x+=ddx/dC*cs*dt; cinState.pos.z+=ddz/dC*cs*dt; }
      cin.position.set(cinState.pos.x,0.25+Math.sin(T*2.2)*0.25,cinState.pos.z);
      cin.rotation.y=Math.atan2(ddx,ddz);
      cin.children[0].rotation.z=Math.sin(T*3)*0.05;
      cinState.blink-=dt;
      if(cinState.blink<=0){ blinkCin(); cinState.blink=(done[4]?4:9)+Math.random()*5; scream(); shakeT=0.3; }
      if(dC<1.5){
        var dmg=items.muska?22:42;
        fear+=dmg*ch.fear; cinState.stun=3.5; shakeT=0.5; flash(0.7); scream(); toast("Cin seni yakaladı! Kaç!",1800);
        cinState.pos.set(pp.x+(Math.random()<0.5?-1:1)*26,0,pp.z+(Math.random()<0.5?-1:1)*26);
      }
    }
  }
  // korku
  var rate=-2.2*(ch.decay||1);
  if(cinState.active&&cinState.stun<=0){ if(dC<5)rate=9; else if(dC<10)rate=4.5; else if(dC<16)rate=1.4; }
  if(inside)rate-=3.2;
  if(rate>0){ rate*=ch.fear*(items.kandil?0.75:1); }
  fear=Math.max(0,fear+rate*dt);
  if(fear>=100){ endGame(false,"Korkudan bayıldın... Cin seni köyün karanlığına çekti."); return; }
  $("fearBar").style.width=Math.min(100,fear)+"%"; $("stamBar").style.width=stam+"%";
  $("vig").style.opacity=Math.min(0.9,fear/100*1.1);
  var m=Math.floor(tLeft/60),s=Math.floor(tLeft%60); $("timer").textContent="Gün doğumu "+m+":"+(s<10?"0":"")+s;
  // kalp atışı
  hbT-=dt; if(hbT<=0){ var hb=Math.max(0.35,1.25-fear/100*0.9); hbT=hb; if(fear>15){thump(0.25+fear/300);setTimeout(function(){thump(0.18);},160);} }
  // etkileşim
  curAct=nearest();
  if(curAct&&curAct.type==="ritual"&&actDown){
    ritual+=dt/9; $("ritual").style.display="block";
    if(Math.random()<dt*2)cinState.blink-=1;
    if(ritual>=1){ done[5]=true; renderTasks(); endGame(true,"Dua tamamlandı, cin dumana karıştı! Sabah ezanı okunuyor, köy kurtuldu."); return; }
  } else { ritual=Math.max(0,ritual-dt*0.35); if(ritual<=0)$("ritual").style.display="none"; }
  $("ritBar").style.width=(ritual*100)+"%";
  var ab=$("act"); if(curAct){ab.className="btn";ab.textContent=curAct.label;} else {ab.className="btn off";ab.textContent="-";}
  $("hint").textContent=(done[4]&&!done[5])?"Çeşmeye git! DUA ET'i basılı tut.":"";
  // hedef oku
  var tx,tz,tn="";
  if(!done[0]){tx=npcs[0].x;tz=npcs[0].z;tn="Muhtar";}
  else {
    var bd=999,bp=null; pickups.forEach(function(p){ if(!p.taken){var d=dist(pp.x,pp.z,p.x,p.z); if(d<bd){bd=d;bp=p;}} });
    if(bp){tx=bp.x;tz=bp.z;tn={kandil:"Kandil",tuz:"Tuz",muska:"Muska"}[bp.kind];}
    else if(!done[4]){tx=0;tz=-16.5;tn="Hoca Dede";}
    else {tx=0;tz=0;tn="Çeşme";}
  }
  var ang=Math.atan2(tx-pp.x,tz-pp.z), rel=angDiff(yaw,ang);
  var oe=$("obj"); oe.innerHTML=""; var ar=document.createElement("span"); ar.style.cssText="display:inline-block;font-size:22px;color:#fc6;transform:rotate("+(-rel*57.3+0)+"deg)"; ar.textContent="▲";
  var tt=document.createElement("span"); tt.style.cssText="font-size:12px;margin-left:6px;text-shadow:0 0 4px #000"; tt.textContent=tn+" "+Math.round(dist(pp.x,pp.z,tx,tz))+" m";
  oe.appendChild(ar); oe.appendChild(tt);
}

// ---------- Döngü ----------
var last=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  var dt=Math.min(0.05,(now-last)/1000); last=now; T+=dt;
  flickers.forEach(function(l,i){ l.intensity=1.0+Math.sin(T*9+i*3)*0.12+(Math.random()-0.5)*0.12; });
  pickups.forEach(function(p){ if(!p.taken){p.obj.rotation.y+=dt*1.5;p.obj.position.y=p.y+Math.sin(T*2+p.x)*0.05;} });
  npcs.forEach(function(n,i){ animPerson(n.obj,T+i,0); });
  if(state==="menu"){
    lineup.forEach(function(p,i){ p.rotation.y=(i===selChar)?Math.sin(T*1.2)*0.6:0; var sc=(i===selChar)?1.12:1; p.scale.set(sc,sc,sc); animPerson(p,T+i,0); });
    var halfH=Math.tan(65*Math.PI/360)*7.5; camera.position.set(0,1.7,19.5); camera.lookAt(0,0.55,12);
    var cx2=(selChar-1.5)*Math.min(2.3,halfH*(W/H)*1.7/3); menuLight.position.set(cx2,3.5,15.5);
  } else if(state==="play"){ update(dt); }
  renderer.render(scene,camera);
}
window.__ch=CHARS[0]; window.__name="Isimsiz";
window.__dbg={get state(){return state;},get fear(){return fear;},done:function(){return done;},tp:function(x,z){player.position.x=x;player.position.z=z;},act:function(){doAction();},items:function(){return items;},cin:function(){return cinState;},startCin:startCin,end:endGame};
requestAnimationFrame(loop);
})();
</script>
</body></html>
`;

export default function App() {
  const [hata, setHata] = useState(null);
  const html = useMemo(
    () =>
      GAME_HTML
        .replace('__SUPABASE_URL__', () => SUPABASE_URL)
        .replace('__SUPABASE_KEY__', () => SUPABASE_KEY),
    []
  );

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <WebView
        style={styles.web}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://localhost' }}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#cc2222" />
            <Text style={styles.loadingText}>Köy karanlığa gömülüyor...</Text>
          </View>
        )}
        onError={(e) => setHata(e.nativeEvent.description)}
        onHttpError={(e) => setHata('HTTP ' + e.nativeEvent.statusCode)}
      />
      {hata ? (
        <View style={styles.err}>
          <Text style={styles.errText}>Yükleme hatası: {hata}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#05070d', paddingBottom: Platform.OS === 'android' ? 16 : 0 },
  web: { flex: 1, backgroundColor: '#05070d' },
  loading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#05070d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: { color: '#bbbbbb', marginTop: 12 },
  err: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#a11', padding: 8 },
  errText: { color: '#fff', textAlign: 'center' },
});
