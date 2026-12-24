/* Vistar appið svo það opnist líka án netsambands. Nær í nýjustu útgáfu þegar net er til staðar,
   en bíður ekki lengur en í nokkrar sekúndur eftir hægu neti á fjallinu. */
var C="vt27-v73";
/* Kort og letur fara í sér geymslu sem lifir milli útgáfa, svo þau séu ekki sótt aftur við hverja uppfærslu.
   Þegar korti er skipt út fær það nýtt skráarheiti í MAPS og gamla skráin hreinsast út. */
var K="vt27-kort-1";
var CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./apple-touch-icon.png","./wx.json"];
var MAPS=["./kort-heim-2.jpg","./kort-3d-2.jpg","./kort-3vallees.jpg","./kort-orelle.jpg","./kort-orelle-inset.jpg","./kort-heim-hd-2.jpg","./kort-3vallees-hd.jpg",
 /* fjallakortin: vél, gögn, hæðir, fjarlæg fjöll og snjómynd */
 "./kort-vel-4.js","./kort-gogn-4.js","./kort-haed-1.png","./kort-fjaer-1.png","./kort-snjor-1.webp"];
/* önnur mál: sótt þegar þau eru valin og geymd eftir það. Þýðingin fær nýtt númer í hverri útgáfu */
var SEINNA=["./mal-en-73.js","./kort-heim-en-1.jpg","./kort-heim-hd-en-1.jpg","./mal-fr-73.js","./kort-heim-fr-1.jpg","./kort-heim-hd-fr-1.jpg","./mal-de-73.js","./kort-heim-de-1.jpg","./kort-heim-hd-de-1.jpg"];
function isMap(u){return u.origin===location.origin&&/\/(kort|mal)-[^\/]+\.(jpg|png|webp|js)$/.test(u.pathname)}
function isFont(u){return /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)}
self.addEventListener("install",function(e){self.skipWaiting();
 e.waitUntil(caches.open(C).then(function(c){return c.addAll(CORE.map(function(u){return new Request(u,{cache:"reload"})}))}).then(function(){
  return caches.open(K).then(function(k){return Promise.all(MAPS.map(function(u){
   return k.match(u).then(function(m){if(m)return;
    /* eldri útgáfur geymdu kortin með appinu: færa þau yfir í stað þess að sækja aftur */
    return caches.match(u).then(function(o){return o?k.put(u,o):k.add(u)})}).catch(function(){})}))})}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k!==K}).map(function(k){return caches.delete(k)}))}).then(function(){
 var keep=MAPS.concat(SEINNA).map(function(m){return new URL(m,location.href).pathname});
 return caches.open(K).then(function(k){return k.keys().then(function(rs){return Promise.all(rs.filter(function(r){var u=new URL(r.url);return isMap(u)&&keep.indexOf(u.pathname)<0}).map(function(r){return k.delete(r)}))})})}).then(function(){return self.clients.claim()}))});
function good(r){return r&&(r.ok||r.type==="opaque")}
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url),font=isFont(u),map=isMap(u);
 if(u.origin!==location.origin&&!font)return;
 /* kort og letur: beint úr geymslu; letrið er endurnýjað í bakgrunni */
 if(map||font){e.respondWith(caches.open(K).then(function(k){return k.match(r,{ignoreSearch:map}).then(function(m){
   var n=(m&&map)?null:fetch(r).then(function(res){if(good(res))return k.put(r,res.clone()).then(function(){return res});return res});
   if(m){if(n)n.catch(function(){});return m}
   return n.catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(o){return o||Response.error()})})})}));return}
 /* annað: net fyrst, en geymda útgáfan ef netið svarar ekki í tæka tíð. wx.json?t=… vistað án fyrirspurnarstrengs */
 var nav=r.mode==="navigate",key=(u.search&&!nav)?u.origin+u.pathname:r;
 function stored(){return caches.match(key,{ignoreSearch:nav}).then(function(m){return m||(nav?caches.match("./index.html"):undefined)})}
 var net=fetch(r).then(function(res){if(good(res)){var cp=res.clone();return caches.open(C).then(function(c){return c.put(key,cp)}).catch(function(){}).then(function(){return res})}return res});
 e.waitUntil(net.catch(function(){}));
 e.respondWith(new Promise(function(ok){var done=false;function give(x){if(!done){done=true;ok(x)}}
  var t=setTimeout(function(){stored().then(function(m){if(m)give(m)})},nav?3500:5000);
  net.then(function(res){clearTimeout(t);if(done)return;if(good(res)||!nav)return give(res);stored().then(function(m){give(m||res)})},
   function(){clearTimeout(t);if(done)return;stored().then(function(m){give(m||Response.error())})})}))});
