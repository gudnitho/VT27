/* Vistar appið svo það opnist líka án netsambands. Nær alltaf í nýjustu útgáfu þegar net er til staðar. */
var C="vt27-v39";
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return Promise.all([c.addAll(["./","./index.html","./manifest.webmanifest","./icon-192.png","./apple-touch-icon.png","./kort-heim.jpg","./kort-3d.jpg","./kort-3vallees.jpg","./kort-orelle.jpg","./kort-orelle-inset.jpg"]),c.addAll(["./kort-heim-hd.jpg","./kort-3vallees-hd.jpg"]).catch(function(){})])}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);
 if(u.origin!==location.origin&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
 /* wx.json?t=… o.fl. vistað án fyrirspurnarstrengs svo nýjasta útgáfan finnist líka án nets */
 var key=(u.origin===location.origin&&u.search&&r.mode!=="navigate")?u.origin+u.pathname:r;
 e.respondWith(fetch(r).then(function(res){if(res&&(res.ok||res.type==="opaque")){var cp=res.clone();caches.open(C).then(function(c){c.put(key,cp)});return res}if(r.mode==="navigate")return caches.match("./index.html").then(function(m){return m||res});return res}).catch(function(){return caches.match(key,{ignoreSearch:r.mode==="navigate"}).then(function(m){return m||(r.mode==="navigate"?caches.match("./index.html"):Response.error())})}))});
