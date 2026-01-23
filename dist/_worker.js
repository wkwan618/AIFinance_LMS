var Ct=Object.defineProperty;var Ge=e=>{throw TypeError(e)};var Nt=(e,t,s)=>t in e?Ct(e,t,{enumerable:!0,configurable:!0,writable:!0,value:s}):e[t]=s;var p=(e,t,s)=>Nt(e,typeof t!="symbol"?t+"":t,s),Be=(e,t,s)=>t.has(e)||Ge("Cannot "+s);var c=(e,t,s)=>(Be(e,t,"read from private field"),s?s.call(e):t.get(e)),g=(e,t,s)=>t.has(e)?Ge("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,s),h=(e,t,s,r)=>(Be(e,t,"write to private field"),r?r.call(e,s):t.set(e,s),s),w=(e,t,s)=>(Be(e,t,"access private method"),s);var Je=(e,t,s,r)=>({set _(n){h(e,t,n,s)},get _(){return c(e,t,r)}});var Ye=(e,t,s)=>(r,n)=>{let a=-1;return o(0);async function o(l){if(l<=a)throw new Error("next() called multiple times");a=l;let i,d=!1,u;if(e[l]?(u=e[l][0][0],r.req.routeIndex=l):u=l===e.length&&n||void 0,u)try{i=await u(r,()=>o(l+1))}catch(f){if(f instanceof Error&&t)r.error=f,i=await t(f,r),d=!0;else throw f}else r.finalized===!1&&s&&(i=await s(r));return i&&(r.finalized===!1||d)&&(r.res=i),r}},It=Symbol(),Ft=async(e,t=Object.create(null))=>{const{all:s=!1,dot:r=!1}=t,a=(e instanceof ut?e.raw.headers:e.headers).get("Content-Type");return a!=null&&a.startsWith("multipart/form-data")||a!=null&&a.startsWith("application/x-www-form-urlencoded")?Lt(e,{all:s,dot:r}):{}};async function Lt(e,t){const s=await e.formData();return s?Ht(s,t):{}}function Ht(e,t){const s=Object.create(null);return e.forEach((r,n)=>{t.all||n.endsWith("[]")?Mt(s,n,r):s[n]=r}),t.dot&&Object.entries(s).forEach(([r,n])=>{r.includes(".")&&(Pt(s,r,n),delete s[r])}),s}var Mt=(e,t,s)=>{e[t]!==void 0?Array.isArray(e[t])?e[t].push(s):e[t]=[e[t],s]:t.endsWith("[]")?e[t]=[s]:e[t]=s},Pt=(e,t,s)=>{let r=e;const n=t.split(".");n.forEach((a,o)=>{o===n.length-1?r[a]=s:((!r[a]||typeof r[a]!="object"||Array.isArray(r[a])||r[a]instanceof File)&&(r[a]=Object.create(null)),r=r[a])})},ot=e=>{const t=e.split("/");return t[0]===""&&t.shift(),t},Bt=e=>{const{groups:t,path:s}=qt(e),r=ot(s);return Ut(r,t)},qt=e=>{const t=[];return e=e.replace(/\{[^}]+\}/g,(s,r)=>{const n=`@${r}`;return t.push([n,s]),n}),{groups:t,path:e}},Ut=(e,t)=>{for(let s=t.length-1;s>=0;s--){const[r]=t[s];for(let n=e.length-1;n>=0;n--)if(e[n].includes(r)){e[n]=e[n].replace(r,t[s][1]);break}}return e},Oe={},kt=(e,t)=>{if(e==="*")return"*";const s=e.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);if(s){const r=`${e}#${t}`;return Oe[r]||(s[2]?Oe[r]=t&&t[0]!==":"&&t[0]!=="*"?[r,s[1],new RegExp(`^${s[2]}(?=/${t})`)]:[e,s[1],new RegExp(`^${s[2]}$`)]:Oe[r]=[e,s[1],!0]),Oe[r]}return null},$e=(e,t)=>{try{return t(e)}catch{return e.replace(/(?:%[0-9A-Fa-f]{2})+/g,s=>{try{return t(s)}catch{return s}})}},$t=e=>$e(e,decodeURI),it=e=>{const t=e.url,s=t.indexOf("/",t.indexOf(":")+4);let r=s;for(;r<t.length;r++){const n=t.charCodeAt(r);if(n===37){const a=t.indexOf("?",r),o=t.slice(s,a===-1?void 0:a);return $t(o.includes("%25")?o.replace(/%25/g,"%2525"):o)}else if(n===63)break}return t.slice(s,r)},Wt=e=>{const t=it(e);return t.length>1&&t.at(-1)==="/"?t.slice(0,-1):t},oe=(e,t,...s)=>(s.length&&(t=oe(t,...s)),`${(e==null?void 0:e[0])==="/"?"":"/"}${e}${t==="/"?"":`${(e==null?void 0:e.at(-1))==="/"?"":"/"}${(t==null?void 0:t[0])==="/"?t.slice(1):t}`}`),lt=e=>{if(e.charCodeAt(e.length-1)!==63||!e.includes(":"))return null;const t=e.split("/"),s=[];let r="";return t.forEach(n=>{if(n!==""&&!/\:/.test(n))r+="/"+n;else if(/\:/.test(n))if(/\?/.test(n)){s.length===0&&r===""?s.push("/"):s.push(r);const a=n.replace("?","");r+="/"+a,s.push(r)}else r+="/"+n}),s.filter((n,a,o)=>o.indexOf(n)===a)},qe=e=>/[%+]/.test(e)?(e.indexOf("+")!==-1&&(e=e.replace(/\+/g," ")),e.indexOf("%")!==-1?$e(e,dt):e):e,ct=(e,t,s)=>{let r;if(!s&&t&&!/[%+]/.test(t)){let o=e.indexOf("?",8);if(o===-1)return;for(e.startsWith(t,o+1)||(o=e.indexOf(`&${t}`,o+1));o!==-1;){const l=e.charCodeAt(o+t.length+1);if(l===61){const i=o+t.length+2,d=e.indexOf("&",i);return qe(e.slice(i,d===-1?void 0:d))}else if(l==38||isNaN(l))return"";o=e.indexOf(`&${t}`,o+1)}if(r=/[%+]/.test(e),!r)return}const n={};r??(r=/[%+]/.test(e));let a=e.indexOf("?",8);for(;a!==-1;){const o=e.indexOf("&",a+1);let l=e.indexOf("=",a);l>o&&o!==-1&&(l=-1);let i=e.slice(a+1,l===-1?o===-1?void 0:o:l);if(r&&(i=qe(i)),a=o,i==="")continue;let d;l===-1?d="":(d=e.slice(l+1,o===-1?void 0:o),r&&(d=qe(d))),s?(n[i]&&Array.isArray(n[i])||(n[i]=[]),n[i].push(d)):n[i]??(n[i]=d)}return t?n[t]:n},zt=ct,Vt=(e,t)=>ct(e,t,!0),dt=decodeURIComponent,Ke=e=>$e(e,dt),ce,T,q,ft,ht,ke,$,et,ut=(et=class{constructor(e,t="/",s=[[]]){g(this,q);p(this,"raw");g(this,ce);g(this,T);p(this,"routeIndex",0);p(this,"path");p(this,"bodyCache",{});g(this,$,e=>{const{bodyCache:t,raw:s}=this,r=t[e];if(r)return r;const n=Object.keys(t)[0];return n?t[n].then(a=>(n==="json"&&(a=JSON.stringify(a)),new Response(a)[e]())):t[e]=s[e]()});this.raw=e,this.path=t,h(this,T,s),h(this,ce,{})}param(e){return e?w(this,q,ft).call(this,e):w(this,q,ht).call(this)}query(e){return zt(this.url,e)}queries(e){return Vt(this.url,e)}header(e){if(e)return this.raw.headers.get(e)??void 0;const t={};return this.raw.headers.forEach((s,r)=>{t[r]=s}),t}async parseBody(e){var t;return(t=this.bodyCache).parsedBody??(t.parsedBody=await Ft(this,e))}json(){return c(this,$).call(this,"text").then(e=>JSON.parse(e))}text(){return c(this,$).call(this,"text")}arrayBuffer(){return c(this,$).call(this,"arrayBuffer")}blob(){return c(this,$).call(this,"blob")}formData(){return c(this,$).call(this,"formData")}addValidatedData(e,t){c(this,ce)[e]=t}valid(e){return c(this,ce)[e]}get url(){return this.raw.url}get method(){return this.raw.method}get[It](){return c(this,T)}get matchedRoutes(){return c(this,T)[0].map(([[,e]])=>e)}get routePath(){return c(this,T)[0].map(([[,e]])=>e)[this.routeIndex].path}},ce=new WeakMap,T=new WeakMap,q=new WeakSet,ft=function(e){const t=c(this,T)[0][this.routeIndex][1][e],s=w(this,q,ke).call(this,t);return s&&/\%/.test(s)?Ke(s):s},ht=function(){const e={},t=Object.keys(c(this,T)[0][this.routeIndex][1]);for(const s of t){const r=w(this,q,ke).call(this,c(this,T)[0][this.routeIndex][1][s]);r!==void 0&&(e[s]=/\%/.test(r)?Ke(r):r)}return e},ke=function(e){return c(this,T)[1]?c(this,T)[1][e]:e},$=new WeakMap,et),Gt={Stringify:1},pt=async(e,t,s,r,n)=>{typeof e=="object"&&!(e instanceof String)&&(e instanceof Promise||(e=e.toString()),e instanceof Promise&&(e=await e));const a=e.callbacks;return a!=null&&a.length?(n?n[0]+=e:n=[e],Promise.all(a.map(l=>l({phase:t,buffer:n,context:r}))).then(l=>Promise.all(l.filter(Boolean).map(i=>pt(i,t,!1,r,n))).then(()=>n[0]))):Promise.resolve(e)},Jt="text/plain; charset=UTF-8",Ue=(e,t)=>({"Content-Type":e,...t}),be,Ee,H,de,M,D,xe,ue,fe,Z,_e,Re,W,ie,tt,Yt=(tt=class{constructor(e,t){g(this,W);g(this,be);g(this,Ee);p(this,"env",{});g(this,H);p(this,"finalized",!1);p(this,"error");g(this,de);g(this,M);g(this,D);g(this,xe);g(this,ue);g(this,fe);g(this,Z);g(this,_e);g(this,Re);p(this,"render",(...e)=>(c(this,ue)??h(this,ue,t=>this.html(t)),c(this,ue).call(this,...e)));p(this,"setLayout",e=>h(this,xe,e));p(this,"getLayout",()=>c(this,xe));p(this,"setRenderer",e=>{h(this,ue,e)});p(this,"header",(e,t,s)=>{this.finalized&&h(this,D,new Response(c(this,D).body,c(this,D)));const r=c(this,D)?c(this,D).headers:c(this,Z)??h(this,Z,new Headers);t===void 0?r.delete(e):s!=null&&s.append?r.append(e,t):r.set(e,t)});p(this,"status",e=>{h(this,de,e)});p(this,"set",(e,t)=>{c(this,H)??h(this,H,new Map),c(this,H).set(e,t)});p(this,"get",e=>c(this,H)?c(this,H).get(e):void 0);p(this,"newResponse",(...e)=>w(this,W,ie).call(this,...e));p(this,"body",(e,t,s)=>w(this,W,ie).call(this,e,t,s));p(this,"text",(e,t,s)=>!c(this,Z)&&!c(this,de)&&!t&&!s&&!this.finalized?new Response(e):w(this,W,ie).call(this,e,t,Ue(Jt,s)));p(this,"json",(e,t,s)=>w(this,W,ie).call(this,JSON.stringify(e),t,Ue("application/json",s)));p(this,"html",(e,t,s)=>{const r=n=>w(this,W,ie).call(this,n,t,Ue("text/html; charset=UTF-8",s));return typeof e=="object"?pt(e,Gt.Stringify,!1,{}).then(r):r(e)});p(this,"redirect",(e,t)=>{const s=String(e);return this.header("Location",/[^\x00-\xFF]/.test(s)?encodeURI(s):s),this.newResponse(null,t??302)});p(this,"notFound",()=>(c(this,fe)??h(this,fe,()=>new Response),c(this,fe).call(this,this)));h(this,be,e),t&&(h(this,M,t.executionCtx),this.env=t.env,h(this,fe,t.notFoundHandler),h(this,Re,t.path),h(this,_e,t.matchResult))}get req(){return c(this,Ee)??h(this,Ee,new ut(c(this,be),c(this,Re),c(this,_e))),c(this,Ee)}get event(){if(c(this,M)&&"respondWith"in c(this,M))return c(this,M);throw Error("This context has no FetchEvent")}get executionCtx(){if(c(this,M))return c(this,M);throw Error("This context has no ExecutionContext")}get res(){return c(this,D)||h(this,D,new Response(null,{headers:c(this,Z)??h(this,Z,new Headers)}))}set res(e){if(c(this,D)&&e){e=new Response(e.body,e);for(const[t,s]of c(this,D).headers.entries())if(t!=="content-type")if(t==="set-cookie"){const r=c(this,D).headers.getSetCookie();e.headers.delete("set-cookie");for(const n of r)e.headers.append("set-cookie",n)}else e.headers.set(t,s)}h(this,D,e),this.finalized=!0}get var(){return c(this,H)?Object.fromEntries(c(this,H)):{}}},be=new WeakMap,Ee=new WeakMap,H=new WeakMap,de=new WeakMap,M=new WeakMap,D=new WeakMap,xe=new WeakMap,ue=new WeakMap,fe=new WeakMap,Z=new WeakMap,_e=new WeakMap,Re=new WeakMap,W=new WeakSet,ie=function(e,t,s){const r=c(this,D)?new Headers(c(this,D).headers):c(this,Z)??new Headers;if(typeof t=="object"&&"headers"in t){const a=t.headers instanceof Headers?t.headers:new Headers(t.headers);for(const[o,l]of a)o.toLowerCase()==="set-cookie"?r.append(o,l):r.set(o,l)}if(s)for(const[a,o]of Object.entries(s))if(typeof o=="string")r.set(a,o);else{r.delete(a);for(const l of o)r.append(a,l)}const n=typeof t=="number"?t:(t==null?void 0:t.status)??c(this,de);return new Response(e,{status:n,headers:r})},tt),E="ALL",Kt="all",Xt=["get","post","put","delete","options","patch"],mt="Can not add a route since the matcher is already built.",gt=class extends Error{},Qt="__COMPOSED_HANDLER",Zt=e=>e.text("404 Not Found",404),Xe=(e,t)=>{if("getResponse"in e){const s=e.getResponse();return t.newResponse(s.body,s)}return console.error(e),t.text("Internal Server Error",500)},C,x,yt,N,X,Te,Ae,he,es=(he=class{constructor(t={}){g(this,x);p(this,"get");p(this,"post");p(this,"put");p(this,"delete");p(this,"options");p(this,"patch");p(this,"all");p(this,"on");p(this,"use");p(this,"router");p(this,"getPath");p(this,"_basePath","/");g(this,C,"/");p(this,"routes",[]);g(this,N,Zt);p(this,"errorHandler",Xe);p(this,"onError",t=>(this.errorHandler=t,this));p(this,"notFound",t=>(h(this,N,t),this));p(this,"fetch",(t,...s)=>w(this,x,Ae).call(this,t,s[1],s[0],t.method));p(this,"request",(t,s,r,n)=>t instanceof Request?this.fetch(s?new Request(t,s):t,r,n):(t=t.toString(),this.fetch(new Request(/^https?:\/\//.test(t)?t:`http://localhost${oe("/",t)}`,s),r,n)));p(this,"fire",()=>{addEventListener("fetch",t=>{t.respondWith(w(this,x,Ae).call(this,t.request,t,void 0,t.request.method))})});[...Xt,Kt].forEach(a=>{this[a]=(o,...l)=>(typeof o=="string"?h(this,C,o):w(this,x,X).call(this,a,c(this,C),o),l.forEach(i=>{w(this,x,X).call(this,a,c(this,C),i)}),this)}),this.on=(a,o,...l)=>{for(const i of[o].flat()){h(this,C,i);for(const d of[a].flat())l.map(u=>{w(this,x,X).call(this,d.toUpperCase(),c(this,C),u)})}return this},this.use=(a,...o)=>(typeof a=="string"?h(this,C,a):(h(this,C,"*"),o.unshift(a)),o.forEach(l=>{w(this,x,X).call(this,E,c(this,C),l)}),this);const{strict:r,...n}=t;Object.assign(this,n),this.getPath=r??!0?t.getPath??it:Wt}route(t,s){const r=this.basePath(t);return s.routes.map(n=>{var o;let a;s.errorHandler===Xe?a=n.handler:(a=async(l,i)=>(await Ye([],s.errorHandler)(l,()=>n.handler(l,i))).res,a[Qt]=n.handler),w(o=r,x,X).call(o,n.method,n.path,a)}),this}basePath(t){const s=w(this,x,yt).call(this);return s._basePath=oe(this._basePath,t),s}mount(t,s,r){let n,a;r&&(typeof r=="function"?a=r:(a=r.optionHandler,r.replaceRequest===!1?n=i=>i:n=r.replaceRequest));const o=a?i=>{const d=a(i);return Array.isArray(d)?d:[d]}:i=>{let d;try{d=i.executionCtx}catch{}return[i.env,d]};n||(n=(()=>{const i=oe(this._basePath,t),d=i==="/"?0:i.length;return u=>{const f=new URL(u.url);return f.pathname=f.pathname.slice(d)||"/",new Request(f,u)}})());const l=async(i,d)=>{const u=await s(n(i.req.raw),...o(i));if(u)return u;await d()};return w(this,x,X).call(this,E,oe(t,"*"),l),this}},C=new WeakMap,x=new WeakSet,yt=function(){const t=new he({router:this.router,getPath:this.getPath});return t.errorHandler=this.errorHandler,h(t,N,c(this,N)),t.routes=this.routes,t},N=new WeakMap,X=function(t,s,r){t=t.toUpperCase(),s=oe(this._basePath,s);const n={basePath:this._basePath,path:s,method:t,handler:r};this.router.add(t,s,[r,n]),this.routes.push(n)},Te=function(t,s){if(t instanceof Error)return this.errorHandler(t,s);throw t},Ae=function(t,s,r,n){if(n==="HEAD")return(async()=>new Response(null,await w(this,x,Ae).call(this,t,s,r,"GET")))();const a=this.getPath(t,{env:r}),o=this.router.match(n,a),l=new Yt(t,{path:a,matchResult:o,env:r,executionCtx:s,notFoundHandler:c(this,N)});if(o[0].length===1){let d;try{d=o[0][0][0][0](l,async()=>{l.res=await c(this,N).call(this,l)})}catch(u){return w(this,x,Te).call(this,u,l)}return d instanceof Promise?d.then(u=>u||(l.finalized?l.res:c(this,N).call(this,l))).catch(u=>w(this,x,Te).call(this,u,l)):d??c(this,N).call(this,l)}const i=Ye(o[0],this.errorHandler,c(this,N));return(async()=>{try{const d=await i(l);if(!d.finalized)throw new Error("Context is not finalized. Did you forget to return a Response object or `await next()`?");return d.res}catch(d){return w(this,x,Te).call(this,d,l)}})()},he),wt=[];function ts(e,t){const s=this.buildAllMatchers(),r=((n,a)=>{const o=s[n]||s[E],l=o[2][a];if(l)return l;const i=a.match(o[0]);if(!i)return[[],wt];const d=i.indexOf("",1);return[o[1][d],i]});return this.match=r,r(e,t)}var Ne="[^/]+",we=".*",ve="(?:|/.*)",le=Symbol(),ss=new Set(".\\+*[^]$()");function rs(e,t){return e.length===1?t.length===1?e<t?-1:1:-1:t.length===1||e===we||e===ve?1:t===we||t===ve?-1:e===Ne?1:t===Ne?-1:e.length===t.length?e<t?-1:1:t.length-e.length}var ee,te,I,ne,ns=(ne=class{constructor(){g(this,ee);g(this,te);g(this,I,Object.create(null))}insert(t,s,r,n,a){if(t.length===0){if(c(this,ee)!==void 0)throw le;if(a)return;h(this,ee,s);return}const[o,...l]=t,i=o==="*"?l.length===0?["","",we]:["","",Ne]:o==="/*"?["","",ve]:o.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);let d;if(i){const u=i[1];let f=i[2]||Ne;if(u&&i[2]&&(f===".*"||(f=f.replace(/^\((?!\?:)(?=[^)]+\)$)/,"(?:"),/\((?!\?:)/.test(f))))throw le;if(d=c(this,I)[f],!d){if(Object.keys(c(this,I)).some(m=>m!==we&&m!==ve))throw le;if(a)return;d=c(this,I)[f]=new ne,u!==""&&h(d,te,n.varIndex++)}!a&&u!==""&&r.push([u,c(d,te)])}else if(d=c(this,I)[o],!d){if(Object.keys(c(this,I)).some(u=>u.length>1&&u!==we&&u!==ve))throw le;if(a)return;d=c(this,I)[o]=new ne}d.insert(l,s,r,n,a)}buildRegExpStr(){const s=Object.keys(c(this,I)).sort(rs).map(r=>{const n=c(this,I)[r];return(typeof c(n,te)=="number"?`(${r})@${c(n,te)}`:ss.has(r)?`\\${r}`:r)+n.buildRegExpStr()});return typeof c(this,ee)=="number"&&s.unshift(`#${c(this,ee)}`),s.length===0?"":s.length===1?s[0]:"(?:"+s.join("|")+")"}},ee=new WeakMap,te=new WeakMap,I=new WeakMap,ne),Ie,je,st,as=(st=class{constructor(){g(this,Ie,{varIndex:0});g(this,je,new ns)}insert(e,t,s){const r=[],n=[];for(let o=0;;){let l=!1;if(e=e.replace(/\{[^}]+\}/g,i=>{const d=`@\\${o}`;return n[o]=[d,i],o++,l=!0,d}),!l)break}const a=e.match(/(?::[^\/]+)|(?:\/\*$)|./g)||[];for(let o=n.length-1;o>=0;o--){const[l]=n[o];for(let i=a.length-1;i>=0;i--)if(a[i].indexOf(l)!==-1){a[i]=a[i].replace(l,n[o][1]);break}}return c(this,je).insert(a,t,r,c(this,Ie),s),r}buildRegExp(){let e=c(this,je).buildRegExpStr();if(e==="")return[/^$/,[],[]];let t=0;const s=[],r=[];return e=e.replace(/#(\d+)|@(\d+)|\.\*\$/g,(n,a,o)=>a!==void 0?(s[++t]=Number(a),"$()"):(o!==void 0&&(r[Number(o)]=++t),"")),[new RegExp(`^${e}`),s,r]}},Ie=new WeakMap,je=new WeakMap,st),os=[/^$/,[],Object.create(null)],Ce=Object.create(null);function vt(e){return Ce[e]??(Ce[e]=new RegExp(e==="*"?"":`^${e.replace(/\/\*$|([.\\+*[^\]$()])/g,(t,s)=>s?`\\${s}`:"(?:|/.*)")}$`))}function is(){Ce=Object.create(null)}function ls(e){var d;const t=new as,s=[];if(e.length===0)return os;const r=e.map(u=>[!/\*|\/:/.test(u[0]),...u]).sort(([u,f],[m,v])=>u?1:m?-1:f.length-v.length),n=Object.create(null);for(let u=0,f=-1,m=r.length;u<m;u++){const[v,b,O]=r[u];v?n[b]=[O.map(([R])=>[R,Object.create(null)]),wt]:f++;let y;try{y=t.insert(b,f,v)}catch(R){throw R===le?new gt(b):R}v||(s[f]=O.map(([R,U])=>{const Se=Object.create(null);for(U-=1;U>=0;U--){const[De,F]=y[U];Se[De]=F}return[R,Se]}))}const[a,o,l]=t.buildRegExp();for(let u=0,f=s.length;u<f;u++)for(let m=0,v=s[u].length;m<v;m++){const b=(d=s[u][m])==null?void 0:d[1];if(!b)continue;const O=Object.keys(b);for(let y=0,R=O.length;y<R;y++)b[O[y]]=l[b[O[y]]]}const i=[];for(const u in o)i[u]=s[o[u]];return[a,i,n]}function ae(e,t){if(e){for(const s of Object.keys(e).sort((r,n)=>n.length-r.length))if(vt(s).test(t))return[...e[s]]}}var z,V,Fe,bt,rt,cs=(rt=class{constructor(){g(this,Fe);p(this,"name","RegExpRouter");g(this,z);g(this,V);p(this,"match",ts);h(this,z,{[E]:Object.create(null)}),h(this,V,{[E]:Object.create(null)})}add(e,t,s){var l;const r=c(this,z),n=c(this,V);if(!r||!n)throw new Error(mt);r[e]||[r,n].forEach(i=>{i[e]=Object.create(null),Object.keys(i[E]).forEach(d=>{i[e][d]=[...i[E][d]]})}),t==="/*"&&(t="*");const a=(t.match(/\/:/g)||[]).length;if(/\*$/.test(t)){const i=vt(t);e===E?Object.keys(r).forEach(d=>{var u;(u=r[d])[t]||(u[t]=ae(r[d],t)||ae(r[E],t)||[])}):(l=r[e])[t]||(l[t]=ae(r[e],t)||ae(r[E],t)||[]),Object.keys(r).forEach(d=>{(e===E||e===d)&&Object.keys(r[d]).forEach(u=>{i.test(u)&&r[d][u].push([s,a])})}),Object.keys(n).forEach(d=>{(e===E||e===d)&&Object.keys(n[d]).forEach(u=>i.test(u)&&n[d][u].push([s,a]))});return}const o=lt(t)||[t];for(let i=0,d=o.length;i<d;i++){const u=o[i];Object.keys(n).forEach(f=>{var m;(e===E||e===f)&&((m=n[f])[u]||(m[u]=[...ae(r[f],u)||ae(r[E],u)||[]]),n[f][u].push([s,a-d+i+1]))})}}buildAllMatchers(){const e=Object.create(null);return Object.keys(c(this,V)).concat(Object.keys(c(this,z))).forEach(t=>{e[t]||(e[t]=w(this,Fe,bt).call(this,t))}),h(this,z,h(this,V,void 0)),is(),e}},z=new WeakMap,V=new WeakMap,Fe=new WeakSet,bt=function(e){const t=[];let s=e===E;return[c(this,z),c(this,V)].forEach(r=>{const n=r[e]?Object.keys(r[e]).map(a=>[a,r[e][a]]):[];n.length!==0?(s||(s=!0),t.push(...n)):e!==E&&t.push(...Object.keys(r[E]).map(a=>[a,r[E][a]]))}),s?ls(t):null},rt),G,P,nt,ds=(nt=class{constructor(e){p(this,"name","SmartRouter");g(this,G,[]);g(this,P,[]);h(this,G,e.routers)}add(e,t,s){if(!c(this,P))throw new Error(mt);c(this,P).push([e,t,s])}match(e,t){if(!c(this,P))throw new Error("Fatal error");const s=c(this,G),r=c(this,P),n=s.length;let a=0,o;for(;a<n;a++){const l=s[a];try{for(let i=0,d=r.length;i<d;i++)l.add(...r[i]);o=l.match(e,t)}catch(i){if(i instanceof gt)continue;throw i}this.match=l.match.bind(l),h(this,G,[l]),h(this,P,void 0);break}if(a===n)throw new Error("Fatal error");return this.name=`SmartRouter + ${this.activeRouter.name}`,o}get activeRouter(){if(c(this,P)||c(this,G).length!==1)throw new Error("No active router has been determined yet.");return c(this,G)[0]}},G=new WeakMap,P=new WeakMap,nt),ye=Object.create(null),J,S,se,pe,j,B,Q,me,us=(me=class{constructor(t,s,r){g(this,B);g(this,J);g(this,S);g(this,se);g(this,pe,0);g(this,j,ye);if(h(this,S,r||Object.create(null)),h(this,J,[]),t&&s){const n=Object.create(null);n[t]={handler:s,possibleKeys:[],score:0},h(this,J,[n])}h(this,se,[])}insert(t,s,r){h(this,pe,++Je(this,pe)._);let n=this;const a=Bt(s),o=[];for(let l=0,i=a.length;l<i;l++){const d=a[l],u=a[l+1],f=kt(d,u),m=Array.isArray(f)?f[0]:d;if(m in c(n,S)){n=c(n,S)[m],f&&o.push(f[1]);continue}c(n,S)[m]=new me,f&&(c(n,se).push(f),o.push(f[1])),n=c(n,S)[m]}return c(n,J).push({[t]:{handler:r,possibleKeys:o.filter((l,i,d)=>d.indexOf(l)===i),score:c(this,pe)}}),n}search(t,s){var i;const r=[];h(this,j,ye);let a=[this];const o=ot(s),l=[];for(let d=0,u=o.length;d<u;d++){const f=o[d],m=d===u-1,v=[];for(let b=0,O=a.length;b<O;b++){const y=a[b],R=c(y,S)[f];R&&(h(R,j,c(y,j)),m?(c(R,S)["*"]&&r.push(...w(this,B,Q).call(this,c(R,S)["*"],t,c(y,j))),r.push(...w(this,B,Q).call(this,R,t,c(y,j)))):v.push(R));for(let U=0,Se=c(y,se).length;U<Se;U++){const De=c(y,se)[U],F=c(y,j)===ye?{}:{...c(y,j)};if(De==="*"){const k=c(y,S)["*"];k&&(r.push(...w(this,B,Q).call(this,k,t,c(y,j))),h(k,j,F),v.push(k));continue}const[Tt,Ve,ge]=De;if(!f&&!(ge instanceof RegExp))continue;const L=c(y,S)[Tt],At=o.slice(d).join("/");if(ge instanceof RegExp){const k=ge.exec(At);if(k){if(F[Ve]=k[0],r.push(...w(this,B,Q).call(this,L,t,c(y,j),F)),Object.keys(c(L,S)).length){h(L,j,F);const Pe=((i=k[0].match(/\//))==null?void 0:i.length)??0;(l[Pe]||(l[Pe]=[])).push(L)}continue}}(ge===!0||ge.test(f))&&(F[Ve]=f,m?(r.push(...w(this,B,Q).call(this,L,t,F,c(y,j))),c(L,S)["*"]&&r.push(...w(this,B,Q).call(this,c(L,S)["*"],t,F,c(y,j)))):(h(L,j,F),v.push(L)))}}a=v.concat(l.shift()??[])}return r.length>1&&r.sort((d,u)=>d.score-u.score),[r.map(({handler:d,params:u})=>[d,u])]}},J=new WeakMap,S=new WeakMap,se=new WeakMap,pe=new WeakMap,j=new WeakMap,B=new WeakSet,Q=function(t,s,r,n){const a=[];for(let o=0,l=c(t,J).length;o<l;o++){const i=c(t,J)[o],d=i[s]||i[E],u={};if(d!==void 0&&(d.params=Object.create(null),a.push(d),r!==ye||n&&n!==ye))for(let f=0,m=d.possibleKeys.length;f<m;f++){const v=d.possibleKeys[f],b=u[d.score];d.params[v]=n!=null&&n[v]&&!b?n[v]:r[v]??(n==null?void 0:n[v]),u[d.score]=!0}}return a},me),re,at,fs=(at=class{constructor(){p(this,"name","TrieRouter");g(this,re);h(this,re,new us)}add(e,t,s){const r=lt(t);if(r){for(let n=0,a=r.length;n<a;n++)c(this,re).insert(e,r[n],s);return}c(this,re).insert(e,t,s)}match(e,t){return c(this,re).search(e,t)}},re=new WeakMap,at),Y=class extends es{constructor(e={}){super(e),this.router=e.router??new ds({routers:[new cs,new fs]})}},hs=e=>{const s={...{origin:"*",allowMethods:["GET","HEAD","PUT","POST","DELETE","PATCH"],allowHeaders:[],exposeHeaders:[]},...e},r=(a=>typeof a=="string"?a==="*"?()=>a:o=>a===o?o:null:typeof a=="function"?a:o=>a.includes(o)?o:null)(s.origin),n=(a=>typeof a=="function"?a:Array.isArray(a)?()=>a:()=>[])(s.allowMethods);return async function(o,l){var u;function i(f,m){o.res.headers.set(f,m)}const d=await r(o.req.header("origin")||"",o);if(d&&i("Access-Control-Allow-Origin",d),s.credentials&&i("Access-Control-Allow-Credentials","true"),(u=s.exposeHeaders)!=null&&u.length&&i("Access-Control-Expose-Headers",s.exposeHeaders.join(",")),o.req.method==="OPTIONS"){s.origin!=="*"&&i("Vary","Origin"),s.maxAge!=null&&i("Access-Control-Max-Age",s.maxAge.toString());const f=await n(o.req.header("origin")||"",o);f.length&&i("Access-Control-Allow-Methods",f.join(","));let m=s.allowHeaders;if(!(m!=null&&m.length)){const v=o.req.header("Access-Control-Request-Headers");v&&(m=v.split(/\s*,\s*/))}return m!=null&&m.length&&(i("Access-Control-Allow-Headers",m.join(",")),o.res.headers.append("Vary","Access-Control-Request-Headers")),o.res.headers.delete("Content-Length"),o.res.headers.delete("Content-Type"),new Response(null,{headers:o.res.headers,status:204,statusText:"No Content"})}await l(),s.origin!=="*"&&o.header("Vary","Origin",{append:!0})}},ps=/^\s*(?:text\/(?!event-stream(?:[;\s]|$))[^;\s]+|application\/(?:javascript|json|xml|xml-dtd|ecmascript|dart|postscript|rtf|tar|toml|vnd\.dart|vnd\.ms-fontobject|vnd\.ms-opentype|wasm|x-httpd-php|x-javascript|x-ns-proxy-autoconfig|x-sh|x-tar|x-virtualbox-hdd|x-virtualbox-ova|x-virtualbox-ovf|x-virtualbox-vbox|x-virtualbox-vdi|x-virtualbox-vhd|x-virtualbox-vmdk|x-www-form-urlencoded)|font\/(?:otf|ttf)|image\/(?:bmp|vnd\.adobe\.photoshop|vnd\.microsoft\.icon|vnd\.ms-dds|x-icon|x-ms-bmp)|message\/rfc822|model\/gltf-binary|x-shader\/x-fragment|x-shader\/x-vertex|[^;\s]+?\+(?:json|text|xml|yaml))(?:[;\s]|$)/i,Qe=(e,t=gs)=>{const s=/\.([a-zA-Z0-9]+?)$/,r=e.match(s);if(!r)return;let n=t[r[1]];return n&&n.startsWith("text")&&(n+="; charset=utf-8"),n},ms={aac:"audio/aac",avi:"video/x-msvideo",avif:"image/avif",av1:"video/av1",bin:"application/octet-stream",bmp:"image/bmp",css:"text/css",csv:"text/csv",eot:"application/vnd.ms-fontobject",epub:"application/epub+zip",gif:"image/gif",gz:"application/gzip",htm:"text/html",html:"text/html",ico:"image/x-icon",ics:"text/calendar",jpeg:"image/jpeg",jpg:"image/jpeg",js:"text/javascript",json:"application/json",jsonld:"application/ld+json",map:"application/json",mid:"audio/x-midi",midi:"audio/x-midi",mjs:"text/javascript",mp3:"audio/mpeg",mp4:"video/mp4",mpeg:"video/mpeg",oga:"audio/ogg",ogv:"video/ogg",ogx:"application/ogg",opus:"audio/opus",otf:"font/otf",pdf:"application/pdf",png:"image/png",rtf:"application/rtf",svg:"image/svg+xml",tif:"image/tiff",tiff:"image/tiff",ts:"video/mp2t",ttf:"font/ttf",txt:"text/plain",wasm:"application/wasm",webm:"video/webm",weba:"audio/webm",webmanifest:"application/manifest+json",webp:"image/webp",woff:"font/woff",woff2:"font/woff2",xhtml:"application/xhtml+xml",xml:"application/xml",zip:"application/zip","3gp":"video/3gpp","3g2":"video/3gpp2",gltf:"model/gltf+json",glb:"model/gltf-binary"},gs=ms,ys=(...e)=>{let t=e.filter(n=>n!=="").join("/");t=t.replace(new RegExp("(?<=\\/)\\/+","g"),"");const s=t.split("/"),r=[];for(const n of s)n===".."&&r.length>0&&r.at(-1)!==".."?r.pop():n!=="."&&r.push(n);return r.join("/")||"."},Et={br:".br",zstd:".zst",gzip:".gz"},ws=Object.keys(Et),vs="index.html",bs=e=>{const t=e.root??"./",s=e.path,r=e.join??ys;return async(n,a)=>{var u,f,m,v;if(n.finalized)return a();let o;if(e.path)o=e.path;else try{if(o=decodeURIComponent(n.req.path),/(?:^|[\/\\])\.\.(?:$|[\/\\])/.test(o))throw new Error}catch{return await((u=e.onNotFound)==null?void 0:u.call(e,n.req.path,n)),a()}let l=r(t,!s&&e.rewriteRequestPath?e.rewriteRequestPath(o):o);e.isDir&&await e.isDir(l)&&(l=r(l,vs));const i=e.getContent;let d=await i(l,n);if(d instanceof Response)return n.newResponse(d.body,d);if(d){const b=e.mimes&&Qe(l,e.mimes)||Qe(l);if(n.header("Content-Type",b||"application/octet-stream"),e.precompressed&&(!b||ps.test(b))){const O=new Set((f=n.req.header("Accept-Encoding"))==null?void 0:f.split(",").map(y=>y.trim()));for(const y of ws){if(!O.has(y))continue;const R=await i(l+Et[y],n);if(R){d=R,n.header("Content-Encoding",y),n.header("Vary","Accept-Encoding",{append:!0});break}}}return await((m=e.onFound)==null?void 0:m.call(e,l,n)),n.body(d)}await((v=e.onNotFound)==null?void 0:v.call(e,l,n)),await a()}},Es=async(e,t)=>{let s;t&&t.manifest?typeof t.manifest=="string"?s=JSON.parse(t.manifest):s=t.manifest:typeof __STATIC_CONTENT_MANIFEST=="string"?s=JSON.parse(__STATIC_CONTENT_MANIFEST):s=__STATIC_CONTENT_MANIFEST;let r;t&&t.namespace?r=t.namespace:r=__STATIC_CONTENT;const n=s[e]||e;if(!n)return null;const a=await r.get(n,{type:"stream"});return a||null},xs=e=>async function(s,r){return bs({...e,getContent:async a=>Es(a,{manifest:e.manifest,namespace:e.namespace?e.namespace:s.env?s.env.__STATIC_CONTENT:void 0})})(s,r)},_s=e=>xs(e);async function Rs(e){const t=new TextEncoder,s=crypto.randomUUID(),r=t.encode(e+s),n=await crypto.subtle.digest("SHA-256",r),o=Array.from(new Uint8Array(n)).map(l=>l.toString(16).padStart(2,"0")).join("");return`${s}:${o}`}async function js(e,t){const[s,r]=t.split(":");if(!s||!r)return!1;const a=new TextEncoder().encode(e+s),o=await crypto.subtle.digest("SHA-256",a);return Array.from(new Uint8Array(o)).map(d=>d.toString(16).padStart(2,"0")).join("")===r}async function xt(e,t="demo-secret-key"){const s={alg:"HS256",typ:"JWT"},r=Math.floor(Date.now()/1e3)+1440*60,n={...e,exp:r},a=btoa(JSON.stringify(s)),o=btoa(JSON.stringify(n)),l=`${a}.${o}`,i=new TextEncoder,d=i.encode(t),u=await crypto.subtle.importKey("raw",d,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),f=await crypto.subtle.sign("HMAC",u,i.encode(l)),m=Array.from(new Uint8Array(f)),v=btoa(String.fromCharCode(...m)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"");return`${a}.${o}.${v}`}async function Ss(e,t="demo-secret-key"){try{const[s,r,n]=e.split(".");if(!s||!r||!n)return null;const a=`${s}.${r}`,o=new TextEncoder,l=o.encode(t),i=await crypto.subtle.importKey("raw",l,{name:"HMAC",hash:"SHA-256"},!1,["verify"]),d=Uint8Array.from(atob(n.replace(/-/g,"+").replace(/_/g,"/")),m=>m.charCodeAt(0));if(!await crypto.subtle.verify("HMAC",i,d,o.encode(a)))return null;const f=JSON.parse(atob(r));return f.exp<Math.floor(Date.now()/1e3)?null:f}catch{return null}}function Ds(e){return!e||!e.startsWith("Bearer ")?null:e.substring(7)}async function _t(e,t){return await e.prepare("SELECT * FROM users WHERE email = ? AND is_active = 1").bind(t).first()||null}async function Rt(e,t){return await e.prepare("SELECT * FROM users WHERE id = ? AND is_active = 1").bind(t).first()||null}async function Os(e,t,s,r,n,a=null){return(await e.prepare("INSERT INTO users (email, password_hash, role, full_name, student_id) VALUES (?, ?, ?, ?, ?)").bind(t,s,r,n,a).run()).meta.last_row_id}async function jt(e){return(await e.prepare("SELECT * FROM cohorts WHERE is_active = 1 ORDER BY year DESC").all()).results||[]}async function Ts(e,t){return await e.prepare("SELECT * FROM cohorts WHERE id = ?").bind(t).first()||null}async function As(e,t){return await e.prepare(`
    SELECT e.*, c.name as cohort_name, c.year
    FROM enrollments e
    JOIN cohorts c ON e.cohort_id = c.id
    WHERE e.student_id = ? AND e.status = 'active' AND c.is_active = 1
    LIMIT 1
  `).bind(t).first()||null}async function Cs(e,t,s){await e.prepare("INSERT INTO enrollments (student_id, cohort_id, status) VALUES (?, ?, ?)").bind(t,s,"active").run()}async function We(e){return(await e.prepare("SELECT * FROM lessons WHERE is_published = 1 ORDER BY order_index, lesson_number").all()).results||[]}async function Ns(e,t){return await e.prepare("SELECT * FROM lessons WHERE id = ?").bind(t).first()||null}async function Is(e,t){return(await e.prepare(`
    SELECT a.*, l.title as lesson_title, l.lesson_number
    FROM assignments a
    LEFT JOIN lessons l ON a.lesson_id = l.id
    WHERE a.cohort_id = ?
    ORDER BY a.due_date ASC
  `).bind(t).all()).results||[]}async function Fs(e,t,s){const r=await e.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present
    FROM attendance
    WHERE student_id = ? AND cohort_id = ?
  `).bind(t,s).first();return!r||r.total===0?0:Math.round(r.present/r.total*100)}async function Ls(e,t){return await e.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM progress
    WHERE student_id = ?
  `).bind(t).first()||{total:0,completed:0}}async function Hs(e,t){const s=await e.prepare('SELECT COUNT(*) as count FROM enrollments WHERE cohort_id = ? AND status = "active"').bind(t).first(),r=await e.prepare(`
    SELECT AVG(rate) as avg_rate FROM (
      SELECT 
        student_id,
        (SUM(CASE WHEN status = 'present' THEN 1.0 ELSE 0 END) / COUNT(*)) * 100 as rate
      FROM attendance
      WHERE cohort_id = ?
      GROUP BY student_id
    )
  `).bind(t).first();return{totalStudents:(s==null?void 0:s.count)||0,averageAttendance:Math.round((r==null?void 0:r.avg_rate)||0)}}const Le=new Y;Le.post("/login",async e=>{try{const{email:t,password:s}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Email and password are required"},400);const r=await _t(e.env.DB,t);if(!r)return e.json({success:!1,error:"Invalid email or password"},401);if(!await js(s,r.password_hash))return e.json({success:!1,error:"Invalid email or password"},401);await e.env.DB.prepare('UPDATE users SET last_login = DATETIME("now") WHERE id = ?').bind(r.id).run();const a=await xt({userId:r.id,email:r.email,role:r.role});return e.json({success:!0,data:{token:a,user:{id:r.id,email:r.email,role:r.role,fullName:r.full_name,studentId:r.student_id}}})}catch(t){return console.error("Login error:",t),e.json({success:!1,error:"Login failed"},500)}});Le.post("/register",async e=>{try{const{email:t,password:s,fullName:r,studentId:n}=await e.req.json();if(!t||!s||!r)return e.json({success:!1,error:"Email, password, and full name are required"},400);if(await _t(e.env.DB,t))return e.json({success:!1,error:"Email already registered"},409);const o=await Rs(s),l=await Os(e.env.DB,t,o,"student",r,n||null),i=await jt(e.env.DB);i.length>0&&await Cs(e.env.DB,l,i[0].id);const d=await xt({userId:l,email:t,role:"student"});return e.json({success:!0,data:{token:d,user:{id:l,email:t,role:"student",fullName:r,studentId:n}},message:"Registration successful"})}catch(t){return console.error("Registration error:",t),e.json({success:!1,error:"Registration failed"},500)}});Le.get("/me",async e=>{try{return e.req.header("Authorization")?e.json({success:!0,data:{message:"Auth middleware will handle this"}}):e.json({success:!1,error:"Not authenticated"},401)}catch{return e.json({success:!1,error:"Failed to get user info"},500)}});const He=new Y;He.get("/",async e=>{try{const t=await We(e.env.DB),s=t.reduce((r,n)=>{const a=n.module||"Other";return r[a]||(r[a]=[]),r[a].push(n),r},{});return e.json({success:!0,data:{lessons:t,groupedByModule:s,totalLessons:t.length}})}catch(t){return console.error("Get lessons error:",t),e.json({success:!1,error:"Failed to fetch lessons"},500)}});He.get("/:id",async e=>{try{const t=parseInt(e.req.param("id"));if(isNaN(t))return e.json({success:!1,error:"Invalid lesson ID"},400);const s=await Ns(e.env.DB,t);if(!s)return e.json({success:!1,error:"Lesson not found"},404);const r=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE lesson_id = ?").bind(t).all();return e.json({success:!0,data:{lesson:s,materials:r.results||[]}})}catch(t){return console.error("Get lesson error:",t),e.json({success:!1,error:"Failed to fetch lesson"},500)}});He.post("/:id/progress",async e=>{try{const t=parseInt(e.req.param("id")),{status:s}=await e.req.json();return e.json({success:!0,message:"Progress updated"})}catch(t){return console.error("Update progress error:",t),e.json({success:!1,error:"Failed to update progress"},500)}});const ze=new Y;ze.get("/student/:userId",async e=>{try{const t=parseInt(e.req.param("userId")),s=await Rt(e.env.DB,t);if(!s||s.role!=="student")return e.json({success:!1,error:"Student not found"},404);const r=await As(e.env.DB,t),n=r?await Ts(e.env.DB,r.cohort_id):null,a=await We(e.env.DB),o=await Ls(e.env.DB,t),l=n?await Fs(e.env.DB,t,n.id):0,d=(n?await Is(e.env.DB,n.id):[]).filter(m=>m.due_date&&new Date(m.due_date)>new Date).slice(0,5),u=await e.env.DB.prepare(`
      SELECT f.*, u.full_name as from_user_name
      FROM feedback f
      JOIN users u ON f.from_user_id = u.id
      WHERE f.to_user_id = ?
      ORDER BY f.created_at DESC
      LIMIT 5
    `).bind(t).all(),f={user:{id:s.id,email:s.email,role:s.role,full_name:s.full_name,student_id:s.student_id,profile_picture:s.profile_picture,created_at:s.created_at,last_login:s.last_login,is_active:s.is_active,password_hash:""},cohort:n,totalLessons:a.length,completedLessons:o.completed,attendanceRate:l,upcomingAssignments:d,recentFeedback:u.results||[]};return e.json({success:!0,data:f})}catch(t){return console.error("Student dashboard error:",t),e.json({success:!1,error:"Failed to load student dashboard"},500)}});ze.get("/professor/:userId",async e=>{try{const t=parseInt(e.req.param("userId")),s=await Rt(e.env.DB,t);if(!s||s.role!=="professor"&&s.role!=="admin")return e.json({success:!1,error:"Professor not found"},404);const n=(await jt(e.env.DB))[0]||null,a=n?await Hs(e.env.DB,n.id):{totalStudents:0,averageAttendance:0},o=await We(e.env.DB),l=n?await e.env.DB.prepare(`
      SELECT COUNT(*) as count
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = ? AND s.status = 'submitted' AND s.grade IS NULL
    `).bind(n.id).first():null,i=n?await e.env.DB.prepare(`
      SELECT 
        'submission' as type,
        s.id,
        s.submitted_at as timestamp,
        u.full_name as student_name,
        a.title as title
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = ?
      ORDER BY s.submitted_at DESC
      LIMIT 10
    `).bind(n.id).all():null,d={user:{id:s.id,email:s.email,role:s.role,full_name:s.full_name,student_id:s.student_id,profile_picture:s.profile_picture,created_at:s.created_at,last_login:s.last_login,is_active:s.is_active,password_hash:""},activeCohort:n,totalStudents:a.totalStudents,averageAttendance:a.averageAttendance,lessonsCompleted:0,totalLessons:o.length,pendingSubmissions:(l==null?void 0:l.count)||0,recentActivity:(i==null?void 0:i.results)||[]};return e.json({success:!0,data:d})}catch(t){return console.error("Professor dashboard error:",t),e.json({success:!1,error:"Failed to load professor dashboard"},500)}});async function St(e,t){const s=e.req.header("Authorization"),r=Ds(s);if(!r)return e.json({success:!1,error:"No authentication token provided"},401);const n=await Ss(r);if(!n)return e.json({success:!1,error:"Invalid or expired token"},401);e.set("user",n),await t()}function Ms(...e){return async(t,s)=>{const r=t.get("user");if(!r||!e.includes(r.role))return t.json({success:!1,error:`Access denied. Required role: ${e.join(" or ")}`},403);await s()}}const Dt=Ms("professor","admin"),_=new Y;_.use("/*",St);_.use("/*",Dt);_.get("/lessons",async e=>{try{const t=await e.env.DB.prepare("SELECT * FROM lessons ORDER BY order_index, lesson_number").all();return e.json({success:!0,data:{lessons:t.results||[]}})}catch(t){return console.error("Get lessons error:",t),e.json({success:!1,error:"Failed to fetch lessons"},500)}});_.post("/lessons",async e=>{try{const{lesson_number:t,title:s,description:r,content_html:n,module:a,order_index:o,is_published:l}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Lesson number and title are required"},400);const i=await e.env.DB.prepare(`
      INSERT INTO lessons (lesson_number, title, description, content_html, module, order_index, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(t,s,r||null,n||null,a||null,o||null,l?1:0).run();return e.json({success:!0,data:{id:i.meta.last_row_id},message:"Lesson created successfully"})}catch(t){return console.error("Create lesson error:",t),e.json({success:!1,error:"Failed to create lesson"},500)}});_.put("/lessons/:id",async e=>{try{const t=parseInt(e.req.param("id")),{lesson_number:s,title:r,description:n,content_html:a,module:o,order_index:l,is_published:i}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE lessons 
      SET lesson_number = ?, title = ?, description = ?, content_html = ?, 
          module = ?, order_index = ?, is_published = ?, updated_at = DATETIME('now')
      WHERE id = ?
    `).bind(s,r,n,a,o,l,i?1:0,t).run(),e.json({success:!0,message:"Lesson updated successfully"})}catch(t){return console.error("Update lesson error:",t),e.json({success:!1,error:"Failed to update lesson"},500)}});_.delete("/lessons/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare("DELETE FROM lessons WHERE id = ?").bind(t).run(),e.json({success:!0,message:"Lesson deleted successfully"})}catch(t){return console.error("Delete lesson error:",t),e.json({success:!1,error:"Failed to delete lesson"},500)}});_.get("/assignments",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT a.*, l.title as lesson_title, c.name as cohort_name
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      ORDER BY a.created_at DESC
    `).all();return e.json({success:!0,data:{assignments:t.results||[]}})}catch(t){return console.error("Get assignments error:",t),e.json({success:!1,error:"Failed to fetch assignments"},500)}});_.post("/assignments",async e=>{try{const{cohort_id:t,lesson_id:s,title:r,description:n,type:a,due_date:o,total_points:l}=await e.req.json(),i=e.get("user");if(!t||!r||!a)return e.json({success:!1,error:"Cohort, title, and type are required"},400);const d=await e.env.DB.prepare(`
      INSERT INTO assignments (cohort_id, lesson_id, title, description, type, due_date, total_points, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(t,s||null,r,n||null,a,o||null,l||100,i.userId).run();return e.json({success:!0,data:{id:d.meta.last_row_id},message:"Assignment created successfully"})}catch(t){return console.error("Create assignment error:",t),e.json({success:!1,error:"Failed to create assignment"},500)}});_.put("/assignments/:id",async e=>{try{const t=parseInt(e.req.param("id")),{cohort_id:s,lesson_id:r,title:n,description:a,type:o,due_date:l,total_points:i}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE assignments 
      SET cohort_id = ?, lesson_id = ?, title = ?, description = ?, type = ?, 
          due_date = ?, total_points = ?, updated_at = DATETIME('now')
      WHERE id = ?
    `).bind(s,r,n,a,o,l,i,t).run(),e.json({success:!0,message:"Assignment updated successfully"})}catch(t){return console.error("Update assignment error:",t),e.json({success:!1,error:"Failed to update assignment"},500)}});_.delete("/assignments/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare("DELETE FROM assignments WHERE id = ?").bind(t).run(),e.json({success:!0,message:"Assignment deleted successfully"})}catch(t){return console.error("Delete assignment error:",t),e.json({success:!1,error:"Failed to delete assignment"},500)}});_.get("/students",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT 
        u.*,
        e.cohort_id,
        e.status as enrollment_status,
        c.name as cohort_name,
        c.year as cohort_year
      FROM users u
      LEFT JOIN enrollments e ON u.id = e.student_id AND e.status = 'active'
      LEFT JOIN cohorts c ON e.cohort_id = c.id
      WHERE u.role = 'student'
      ORDER BY u.full_name
    `).all();return e.json({success:!0,data:{students:t.results||[]}})}catch(t){return console.error("Get students error:",t),e.json({success:!1,error:"Failed to fetch students"},500)}});_.post("/students",async e=>{try{const{email:t,full_name:s,student_id:r,cohort_id:n,password:a}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Email and full name are required"},400);if(await e.env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(t).first())return e.json({success:!1,error:"Email already exists"},409);const l=a||"changeme123",d=new TextEncoder().encode(l+"default-salt"),u=await crypto.subtle.digest("SHA-256",d),v=`default-salt:${Array.from(new Uint8Array(u)).map(y=>y.toString(16).padStart(2,"0")).join("")}`,O=(await e.env.DB.prepare(`
      INSERT INTO users (email, password_hash, role, full_name, student_id)
      VALUES (?, ?, 'student', ?, ?)
    `).bind(t,v,s,r||null).run()).meta.last_row_id;return n&&await e.env.DB.prepare(`
        INSERT INTO enrollments (student_id, cohort_id, status)
        VALUES (?, ?, 'active')
      `).bind(O,n).run(),e.json({success:!0,data:{id:O},message:`Student added successfully. Default password: ${l}`})}catch(t){return console.error("Add student error:",t),e.json({success:!1,error:"Failed to add student"},500)}});_.put("/students/:id",async e=>{try{const t=parseInt(e.req.param("id")),{full_name:s,student_id:r,email:n,is_active:a}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE users 
      SET full_name = ?, student_id = ?, email = ?, is_active = ?
      WHERE id = ? AND role = 'student'
    `).bind(s,r,n,a?1:0,t).run(),e.json({success:!0,message:"Student updated successfully"})}catch(t){return console.error("Update student error:",t),e.json({success:!1,error:"Failed to update student"},500)}});_.delete("/students/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare(`
      UPDATE users SET is_active = 0 WHERE id = ? AND role = 'student'
    `).bind(t).run(),await e.env.DB.prepare(`
      UPDATE enrollments SET status = 'withdrawn' WHERE student_id = ?
    `).bind(t).run(),e.json({success:!0,message:"Student deactivated successfully"})}catch(t){return console.error("Delete student error:",t),e.json({success:!1,error:"Failed to deactivate student"},500)}});_.post("/students/:id/enroll",async e=>{try{const t=parseInt(e.req.param("id")),{cohort_id:s}=await e.req.json();return s?(await e.env.DB.prepare("SELECT id FROM enrollments WHERE student_id = ? AND cohort_id = ?").bind(t,s).first()?await e.env.DB.prepare("UPDATE enrollments SET status = ? WHERE student_id = ? AND cohort_id = ?").bind("active",t,s).run():await e.env.DB.prepare("INSERT INTO enrollments (student_id, cohort_id, status) VALUES (?, ?, ?)").bind(t,s,"active").run(),e.json({success:!0,message:"Student enrolled successfully"})):e.json({success:!1,error:"Cohort ID is required"},400)}catch(t){return console.error("Enroll student error:",t),e.json({success:!1,error:"Failed to enroll student"},500)}});_.get("/cohorts",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT 
        c.*,
        COUNT(DISTINCT e.student_id) as student_count
      FROM cohorts c
      LEFT JOIN enrollments e ON c.id = e.cohort_id AND e.status = 'active'
      GROUP BY c.id
      ORDER BY c.year DESC
    `).all();return e.json({success:!0,data:{cohorts:t.results||[]}})}catch(t){return console.error("Get cohorts error:",t),e.json({success:!1,error:"Failed to fetch cohorts"},500)}});_.post("/cohorts",async e=>{try{const{name:t,year:s,start_date:r,end_date:n,is_active:a}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Name and year are required"},400);const o=await e.env.DB.prepare(`
      INSERT INTO cohorts (name, year, start_date, end_date, is_active)
      VALUES (?, ?, ?, ?, ?)
    `).bind(t,s,r||null,n||null,a?1:0).run();return e.json({success:!0,data:{id:o.meta.last_row_id},message:"Cohort created successfully"})}catch(t){return console.error("Create cohort error:",t),e.json({success:!1,error:"Failed to create cohort"},500)}});_.put("/cohorts/:id",async e=>{try{const t=parseInt(e.req.param("id")),{name:s,year:r,start_date:n,end_date:a,is_active:o}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE cohorts 
      SET name = ?, year = ?, start_date = ?, end_date = ?, is_active = ?
      WHERE id = ?
    `).bind(s,r,n,a,o?1:0,t).run(),e.json({success:!0,message:"Cohort updated successfully"})}catch(t){return console.error("Update cohort error:",t),e.json({success:!1,error:"Failed to update cohort"},500)}});const K=new Y;K.use("/*",St);K.use("/*",Dt);K.post("/upload",async e=>{try{const t=await e.req.formData(),s=t.get("file"),r=t.get("lesson_id"),n=t.get("is_downloadable")==="true";if(!s)return e.json({success:!1,error:"No file provided"},400);const a=Date.now(),o=Math.random().toString(36).substring(7),l=s.name.split(".").pop(),i=`lessons/${r||"general"}/${a}-${o}.${l}`,d=await s.arrayBuffer();await e.env.R2.put(i,d,{httpMetadata:{contentType:s.type||"application/octet-stream"},customMetadata:{originalName:s.name,uploadedAt:new Date().toISOString()}});const u=await e.env.DB.prepare(`
      INSERT INTO lesson_materials (lesson_id, file_name, file_type, file_size, r2_key, is_downloadable)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(r?parseInt(r):null,s.name,s.type,s.size,i,n?1:0).run();return e.json({success:!0,data:{id:u.meta.last_row_id,file_name:s.name,r2_key:i,file_size:s.size},message:"File uploaded successfully"})}catch(t){return console.error("Upload error:",t),e.json({success:!1,error:"Failed to upload file"},500)}});K.get("/lesson/:lessonId",async e=>{try{const t=parseInt(e.req.param("lessonId")),s=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE lesson_id = ? ORDER BY uploaded_at DESC").bind(t).all();return e.json({success:!0,data:{files:s.results||[]}})}catch(t){return console.error("Get files error:",t),e.json({success:!1,error:"Failed to fetch files"},500)}});K.get("/all",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT lm.*, l.title as lesson_title, l.lesson_number
      FROM lesson_materials lm
      LEFT JOIN lessons l ON lm.lesson_id = l.id
      ORDER BY lm.uploaded_at DESC
    `).all();return e.json({success:!0,data:{files:t.results||[]}})}catch(t){return console.error("Get all files error:",t),e.json({success:!1,error:"Failed to fetch files"},500)}});K.delete("/:id",async e=>{try{const t=parseInt(e.req.param("id")),s=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE id = ?").bind(t).first();return s?(await e.env.R2.delete(s.r2_key),await e.env.DB.prepare("DELETE FROM lesson_materials WHERE id = ?").bind(t).run(),e.json({success:!0,message:"File deleted successfully"})):e.json({success:!1,error:"File not found"},404)}catch(t){return console.error("Delete file error:",t),e.json({success:!1,error:"Failed to delete file"},500)}});K.put("/:id",async e=>{try{const t=parseInt(e.req.param("id")),{is_downloadable:s,file_name:r}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE lesson_materials 
      SET is_downloadable = ?, file_name = ?
      WHERE id = ?
    `).bind(s?1:0,r,t).run(),e.json({success:!0,message:"File updated successfully"})}catch(t){return console.error("Update file error:",t),e.json({success:!1,error:"Failed to update file"},500)}});const Me=new Y;Me.get("/download/:id",async e=>{var t;try{const s=parseInt(e.req.param("id")),r=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE id = ?").bind(s).first();if(!r)return e.json({success:!1,error:"File not found"},404);if(!r.is_downloadable)return e.json({success:!1,error:"File is not downloadable"},403);const n=await e.env.R2.get(r.r2_key);if(!n)return e.json({success:!1,error:"File not found in storage"},404);const a=new Headers;return a.set("Content-Type",r.file_type||"application/octet-stream"),a.set("Content-Disposition",`attachment; filename="${r.file_name}"`),a.set("Content-Length",((t=r.file_size)==null?void 0:t.toString())||"0"),new Response(n.body,{headers:a})}catch(s){return console.error("Download error:",s),e.json({success:!1,error:"Failed to download file"},500)}});Me.get("/view/:id",async e=>{try{const t=parseInt(e.req.param("id")),s=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE id = ?").bind(t).first();if(!s)return e.json({success:!1,error:"File not found"},404);const r=await e.env.R2.get(s.r2_key);if(!r)return e.json({success:!1,error:"File not found in storage"},404);const n=new Headers;return n.set("Content-Type",s.file_type||"application/octet-stream"),n.set("Content-Disposition",`inline; filename="${s.file_name}"`),new Response(r.body,{headers:n})}catch(t){return console.error("View error:",t),e.json({success:!1,error:"Failed to view file"},500)}});Me.get("/lesson/:lessonId",async e=>{try{const t=parseInt(e.req.param("lessonId")),s=await e.env.DB.prepare(`
      SELECT id, lesson_id, file_name, file_type, file_size, is_downloadable, uploaded_at
      FROM lesson_materials 
      WHERE lesson_id = ? AND is_downloadable = 1
      ORDER BY uploaded_at DESC
    `).bind(t).all();return e.json({success:!0,data:{files:s.results||[]}})}catch(t){return console.error("Get lesson files error:",t),e.json({success:!1,error:"Failed to fetch files"},500)}});const A=new Y;A.use("/api/*",hs());A.use("/static/*",_s({root:"./public"}));A.route("/api/auth",Le);A.route("/api/lessons",He);A.route("/api/dashboard",ze);A.route("/api/admin",_);A.route("/api/admin/files",K);A.route("/api/files",Me);A.get("/api/health",e=>e.json({success:!0,message:"Finance Course LMS API is running",timestamp:new Date().toISOString()}));A.get("/admin",e=>e.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin Panel - Finance Course LMS</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
          .tab-active { border-bottom: 2px solid #4f46e5; color: #4f46e5; }
          .modal { display: none; }
          .modal.active { display: flex; }
        </style>
    </head>
    <body class="bg-gray-50">
        <nav class="bg-indigo-600 text-white shadow-lg">
            <div class="max-w-7xl mx-auto px-4 py-4">
                <div class="flex justify-between items-center">
                    <div class="flex items-center space-x-4">
                        <i class="fas fa-cog text-2xl"></i>
                        <h1 class="text-xl font-bold">Professor Admin Panel</h1>
                    </div>
                    <div class="flex items-center space-x-6">
                        <a href="/" class="hover:text-indigo-200"><i class="fas fa-home mr-1"></i>Back to Dashboard</a>
                        <button id="admin-logout-btn" class="hover:text-red-200">
                            <i class="fas fa-sign-out-alt mr-1"></i>Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
        
        <div class="max-w-7xl mx-auto px-4 py-8">
            <!-- Tabs -->
            <div class="bg-white rounded-lg shadow mb-6">
                <div class="flex border-b">
                    <button class="tab-btn flex-1 py-4 font-semibold tab-active" data-tab="lessons">
                        <i class="fas fa-book mr-2"></i>Lessons
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="assignments">
                        <i class="fas fa-clipboard-list mr-2"></i>Assignments
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="students">
                        <i class="fas fa-users mr-2"></i>Students
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="cohorts">
                        <i class="fas fa-calendar-alt mr-2"></i>Cohorts
                    </button>
                </div>
            </div>
            
            <!-- Content Panels -->
            <div id="lessons-panel" class="tab-content"></div>
            <div id="assignments-panel" class="tab-content hidden"></div>
            <div id="students-panel" class="tab-content hidden"></div>
            <div id="cohorts-panel" class="tab-content hidden"></div>
        </div>
        
        <!-- Modals -->
        <div id="lesson-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="lesson-modal-title">Add/Edit Lesson</h2>
                    <button onclick="closeModal('lesson-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="lesson-form"></form>
            </div>
        </div>
        
        <div id="assignment-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="assignment-modal-title">Add/Edit Assignment</h2>
                    <button onclick="closeModal('assignment-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="assignment-form"></form>
            </div>
        </div>
        
        <div id="student-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="student-modal-title">Add/Edit Student</h2>
                    <button onclick="closeModal('student-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="student-form"></form>
            </div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"><\/script>
        <script src="/static/admin.js"><\/script>
    </body>
    </html>
  `));A.get("/",e=>e.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Finance Course LMS - Advanced Derivatives & AI</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
          .gradient-bg {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          .card-hover {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }
          .card-hover:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
          }
        </style>
    </head>
    <body class="bg-gray-50">
        <div id="app">
            <!-- Login Screen -->
            <div id="login-screen" class="min-h-screen gradient-bg flex items-center justify-center p-4">
                <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
                    <div class="text-center mb-8">
                        <i class="fas fa-graduation-cap text-5xl text-indigo-600 mb-4"></i>
                        <h1 class="text-3xl font-bold text-gray-800 mb-2">Finance Course LMS</h1>
                        <p class="text-gray-600">Advanced Derivatives & AI in Finance</p>
                        <p class="text-sm text-gray-500 mt-1">CityU MBA Program</p>
                    </div>
                    
                    <div class="mb-6">
                        <div class="flex border-b border-gray-200">
                            <button id="login-tab" class="flex-1 py-3 text-center font-semibold text-indigo-600 border-b-2 border-indigo-600">
                                Login
                            </button>
                            <button id="register-tab" class="flex-1 py-3 text-center font-semibold text-gray-500">
                                Register
                            </button>
                        </div>
                    </div>
                    
                    <!-- Login Form -->
                    <form id="login-form" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                <i class="fas fa-envelope mr-2"></i>Email
                            </label>
                            <input type="email" id="login-email" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                   placeholder="your.email@cityu.edu.hk">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                <i class="fas fa-lock mr-2"></i>Password
                            </label>
                            <input type="password" id="login-password" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                   placeholder="Enter your password">
                        </div>
                        <div id="login-error" class="hidden text-red-600 text-sm"></div>
                        <button type="submit" class="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
                            <i class="fas fa-sign-in-alt mr-2"></i>Login
                        </button>
                    </form>
                    
                    <!-- Register Form (hidden by default) -->
                    <form id="register-form" class="space-y-4 hidden">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                            <input type="text" id="register-name" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="John Doe">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Student ID (Optional)</label>
                            <input type="text" id="register-student-id" 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="S001">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                            <input type="email" id="register-email" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="your.email@cityu.edu.hk">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <input type="password" id="register-password" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="Create a password">
                        </div>
                        <div id="register-error" class="hidden text-red-600 text-sm"></div>
                        <button type="submit" class="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition">
                            <i class="fas fa-user-plus mr-2"></i>Register
                        </button>
                    </form>
                    
                    <div class="mt-6 pt-6 border-t border-gray-200">
                        <p class="text-xs text-gray-500 text-center">
                            Demo Login: professor@cityu.edu.hk / Admin123!
                        </p>
                    </div>
                </div>
            </div>
            
            <!-- Main Dashboard (hidden by default) -->
            <div id="dashboard-screen" class="hidden">
                <nav class="bg-white shadow-md">
                    <div class="max-w-7xl mx-auto px-4 py-4">
                        <div class="flex justify-between items-center">
                            <div class="flex items-center space-x-4">
                                <i class="fas fa-graduation-cap text-2xl text-indigo-600"></i>
                                <h1 class="text-xl font-bold text-gray-800">Finance Course LMS</h1>
                            </div>
                            <div class="flex items-center space-x-6">
                                <span id="user-name" class="text-gray-700"></span>
                                <button id="logout-btn" class="text-red-600 hover:text-red-800">
                                    <i class="fas fa-sign-out-alt mr-1"></i>Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </nav>
                
                <div class="max-w-7xl mx-auto px-4 py-8">
                    <div id="dashboard-content">
                        <div class="text-center py-12">
                            <i class="fas fa-spinner fa-spin text-4xl text-indigo-600"></i>
                            <p class="mt-4 text-gray-600">Loading dashboard...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"><\/script>
        <script src="/static/app.js"><\/script>
    </body>
    </html>
  `));const Ze=new Y,Ps=Object.assign({"/src/index.tsx":A});let Ot=!1;for(const[,e]of Object.entries(Ps))e&&(Ze.all("*",t=>{let s;try{s=t.executionCtx}catch{}return e.fetch(t.req.raw,t.env,s)}),Ze.notFound(t=>{let s;try{s=t.executionCtx}catch{}return e.fetch(t.req.raw,t.env,s)}),Ot=!0);if(!Ot)throw new Error("Can't import modules from ['/src/index.ts','/src/index.tsx','/app/server.ts']");export{Ze as default};
