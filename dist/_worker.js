var At=Object.defineProperty;var Ve=e=>{throw TypeError(e)};var Ot=(e,t,s)=>t in e?At(e,t,{enumerable:!0,configurable:!0,writable:!0,value:s}):e[t]=s;var p=(e,t,s)=>Ot(e,typeof t!="symbol"?t+"":t,s),Fe=(e,t,s)=>t.has(e)||Ve("Cannot "+s);var c=(e,t,s)=>(Fe(e,t,"read from private field"),s?s.call(e):t.get(e)),g=(e,t,s)=>t.has(e)?Ve("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,s),f=(e,t,s,r)=>(Fe(e,t,"write to private field"),r?r.call(e,s):t.set(e,s),s),y=(e,t,s)=>(Fe(e,t,"access private method"),s);var ze=(e,t,s,r)=>({set _(n){f(e,t,n,s)},get _(){return c(e,t,r)}});var Je=(e,t,s)=>(r,n)=>{let a=-1;return o(0);async function o(i){if(i<=a)throw new Error("next() called multiple times");a=i;let l,d=!1,u;if(e[i]?(u=e[i][0][0],r.req.routeIndex=i):u=i===e.length&&n||void 0,u)try{l=await u(r,()=>o(i+1))}catch(h){if(h instanceof Error&&t)r.error=h,l=await t(h,r),d=!0;else throw h}else r.finalized===!1&&s&&(l=await s(r));return l&&(r.finalized===!1||d)&&(r.res=l),r}},Tt=Symbol(),Dt=async(e,t=Object.create(null))=>{const{all:s=!1,dot:r=!1}=t,a=(e instanceof ct?e.raw.headers:e.headers).get("Content-Type");return a!=null&&a.startsWith("multipart/form-data")||a!=null&&a.startsWith("application/x-www-form-urlencoded")?Ct(e,{all:s,dot:r}):{}};async function Ct(e,t){const s=await e.formData();return s?Nt(s,t):{}}function Nt(e,t){const s=Object.create(null);return e.forEach((r,n)=>{t.all||n.endsWith("[]")?It(s,n,r):s[n]=r}),t.dot&&Object.entries(s).forEach(([r,n])=>{r.includes(".")&&(Lt(s,r,n),delete s[r])}),s}var It=(e,t,s)=>{e[t]!==void 0?Array.isArray(e[t])?e[t].push(s):e[t]=[e[t],s]:t.endsWith("[]")?e[t]=[s]:e[t]=s},Lt=(e,t,s)=>{let r=e;const n=t.split(".");n.forEach((a,o)=>{o===n.length-1?r[a]=s:((!r[a]||typeof r[a]!="object"||Array.isArray(r[a])||r[a]instanceof File)&&(r[a]=Object.create(null)),r=r[a])})},nt=e=>{const t=e.split("/");return t[0]===""&&t.shift(),t},Ht=e=>{const{groups:t,path:s}=Pt(e),r=nt(s);return Ft(r,t)},Pt=e=>{const t=[];return e=e.replace(/\{[^}]+\}/g,(s,r)=>{const n=`@${r}`;return t.push([n,s]),n}),{groups:t,path:e}},Ft=(e,t)=>{for(let s=t.length-1;s>=0;s--){const[r]=t[s];for(let n=e.length-1;n>=0;n--)if(e[n].includes(r)){e[n]=e[n].replace(r,t[s][1]);break}}return e},Ae={},Mt=(e,t)=>{if(e==="*")return"*";const s=e.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);if(s){const r=`${e}#${t}`;return Ae[r]||(s[2]?Ae[r]=t&&t[0]!==":"&&t[0]!=="*"?[r,s[1],new RegExp(`^${s[2]}(?=/${t})`)]:[e,s[1],new RegExp(`^${s[2]}$`)]:Ae[r]=[e,s[1],!0]),Ae[r]}return null},qe=(e,t)=>{try{return t(e)}catch{return e.replace(/(?:%[0-9A-Fa-f]{2})+/g,s=>{try{return t(s)}catch{return s}})}},Bt=e=>qe(e,decodeURI),at=e=>{const t=e.url,s=t.indexOf("/",t.indexOf(":")+4);let r=s;for(;r<t.length;r++){const n=t.charCodeAt(r);if(n===37){const a=t.indexOf("?",r),o=t.slice(s,a===-1?void 0:a);return Bt(o.includes("%25")?o.replace(/%25/g,"%2525"):o)}else if(n===63)break}return t.slice(s,r)},Ut=e=>{const t=at(e);return t.length>1&&t.at(-1)==="/"?t.slice(0,-1):t},ne=(e,t,...s)=>(s.length&&(t=ne(t,...s)),`${(e==null?void 0:e[0])==="/"?"":"/"}${e}${t==="/"?"":`${(e==null?void 0:e.at(-1))==="/"?"":"/"}${(t==null?void 0:t[0])==="/"?t.slice(1):t}`}`),ot=e=>{if(e.charCodeAt(e.length-1)!==63||!e.includes(":"))return null;const t=e.split("/"),s=[];let r="";return t.forEach(n=>{if(n!==""&&!/\:/.test(n))r+="/"+n;else if(/\:/.test(n))if(/\?/.test(n)){s.length===0&&r===""?s.push("/"):s.push(r);const a=n.replace("?","");r+="/"+a,s.push(r)}else r+="/"+n}),s.filter((n,a,o)=>o.indexOf(n)===a)},Me=e=>/[%+]/.test(e)?(e.indexOf("+")!==-1&&(e=e.replace(/\+/g," ")),e.indexOf("%")!==-1?qe(e,lt):e):e,it=(e,t,s)=>{let r;if(!s&&t&&!/[%+]/.test(t)){let o=e.indexOf("?",8);if(o===-1)return;for(e.startsWith(t,o+1)||(o=e.indexOf(`&${t}`,o+1));o!==-1;){const i=e.charCodeAt(o+t.length+1);if(i===61){const l=o+t.length+2,d=e.indexOf("&",l);return Me(e.slice(l,d===-1?void 0:d))}else if(i==38||isNaN(i))return"";o=e.indexOf(`&${t}`,o+1)}if(r=/[%+]/.test(e),!r)return}const n={};r??(r=/[%+]/.test(e));let a=e.indexOf("?",8);for(;a!==-1;){const o=e.indexOf("&",a+1);let i=e.indexOf("=",a);i>o&&o!==-1&&(i=-1);let l=e.slice(a+1,i===-1?o===-1?void 0:o:i);if(r&&(l=Me(l)),a=o,l==="")continue;let d;i===-1?d="":(d=e.slice(i+1,o===-1?void 0:o),r&&(d=Me(d))),s?(n[l]&&Array.isArray(n[l])||(n[l]=[]),n[l].push(d)):n[l]??(n[l]=d)}return t?n[t]:n},qt=it,kt=(e,t)=>it(e,t,!0),lt=decodeURIComponent,Ge=e=>qe(e,lt),ie,T,U,dt,ut,Ue,$,Qe,ct=(Qe=class{constructor(e,t="/",s=[[]]){g(this,U);p(this,"raw");g(this,ie);g(this,T);p(this,"routeIndex",0);p(this,"path");p(this,"bodyCache",{});g(this,$,e=>{const{bodyCache:t,raw:s}=this,r=t[e];if(r)return r;const n=Object.keys(t)[0];return n?t[n].then(a=>(n==="json"&&(a=JSON.stringify(a)),new Response(a)[e]())):t[e]=s[e]()});this.raw=e,this.path=t,f(this,T,s),f(this,ie,{})}param(e){return e?y(this,U,dt).call(this,e):y(this,U,ut).call(this)}query(e){return qt(this.url,e)}queries(e){return kt(this.url,e)}header(e){if(e)return this.raw.headers.get(e)??void 0;const t={};return this.raw.headers.forEach((s,r)=>{t[r]=s}),t}async parseBody(e){var t;return(t=this.bodyCache).parsedBody??(t.parsedBody=await Dt(this,e))}json(){return c(this,$).call(this,"text").then(e=>JSON.parse(e))}text(){return c(this,$).call(this,"text")}arrayBuffer(){return c(this,$).call(this,"arrayBuffer")}blob(){return c(this,$).call(this,"blob")}formData(){return c(this,$).call(this,"formData")}addValidatedData(e,t){c(this,ie)[e]=t}valid(e){return c(this,ie)[e]}get url(){return this.raw.url}get method(){return this.raw.method}get[Tt](){return c(this,T)}get matchedRoutes(){return c(this,T)[0].map(([[,e]])=>e)}get routePath(){return c(this,T)[0].map(([[,e]])=>e)[this.routeIndex].path}},ie=new WeakMap,T=new WeakMap,U=new WeakSet,dt=function(e){const t=c(this,T)[0][this.routeIndex][1][e],s=y(this,U,Ue).call(this,t);return s&&/\%/.test(s)?Ge(s):s},ut=function(){const e={},t=Object.keys(c(this,T)[0][this.routeIndex][1]);for(const s of t){const r=y(this,U,Ue).call(this,c(this,T)[0][this.routeIndex][1][s]);r!==void 0&&(e[s]=/\%/.test(r)?Ge(r):r)}return e},Ue=function(e){return c(this,T)[1]?c(this,T)[1][e]:e},$=new WeakMap,Qe),$t={Stringify:1},ht=async(e,t,s,r,n)=>{typeof e=="object"&&!(e instanceof String)&&(e instanceof Promise||(e=e.toString()),e instanceof Promise&&(e=await e));const a=e.callbacks;return a!=null&&a.length?(n?n[0]+=e:n=[e],Promise.all(a.map(i=>i({phase:t,buffer:n,context:r}))).then(i=>Promise.all(i.filter(Boolean).map(l=>ht(l,t,!1,r,n))).then(()=>n[0]))):Promise.resolve(e)},Wt="text/plain; charset=UTF-8",Be=(e,t)=>({"Content-Type":e,...t}),be,we,P,le,F,A,xe,ce,de,X,Ee,_e,W,ae,Ze,Vt=(Ze=class{constructor(e,t){g(this,W);g(this,be);g(this,we);p(this,"env",{});g(this,P);p(this,"finalized",!1);p(this,"error");g(this,le);g(this,F);g(this,A);g(this,xe);g(this,ce);g(this,de);g(this,X);g(this,Ee);g(this,_e);p(this,"render",(...e)=>(c(this,ce)??f(this,ce,t=>this.html(t)),c(this,ce).call(this,...e)));p(this,"setLayout",e=>f(this,xe,e));p(this,"getLayout",()=>c(this,xe));p(this,"setRenderer",e=>{f(this,ce,e)});p(this,"header",(e,t,s)=>{this.finalized&&f(this,A,new Response(c(this,A).body,c(this,A)));const r=c(this,A)?c(this,A).headers:c(this,X)??f(this,X,new Headers);t===void 0?r.delete(e):s!=null&&s.append?r.append(e,t):r.set(e,t)});p(this,"status",e=>{f(this,le,e)});p(this,"set",(e,t)=>{c(this,P)??f(this,P,new Map),c(this,P).set(e,t)});p(this,"get",e=>c(this,P)?c(this,P).get(e):void 0);p(this,"newResponse",(...e)=>y(this,W,ae).call(this,...e));p(this,"body",(e,t,s)=>y(this,W,ae).call(this,e,t,s));p(this,"text",(e,t,s)=>!c(this,X)&&!c(this,le)&&!t&&!s&&!this.finalized?new Response(e):y(this,W,ae).call(this,e,t,Be(Wt,s)));p(this,"json",(e,t,s)=>y(this,W,ae).call(this,JSON.stringify(e),t,Be("application/json",s)));p(this,"html",(e,t,s)=>{const r=n=>y(this,W,ae).call(this,n,t,Be("text/html; charset=UTF-8",s));return typeof e=="object"?ht(e,$t.Stringify,!1,{}).then(r):r(e)});p(this,"redirect",(e,t)=>{const s=String(e);return this.header("Location",/[^\x00-\xFF]/.test(s)?encodeURI(s):s),this.newResponse(null,t??302)});p(this,"notFound",()=>(c(this,de)??f(this,de,()=>new Response),c(this,de).call(this,this)));f(this,be,e),t&&(f(this,F,t.executionCtx),this.env=t.env,f(this,de,t.notFoundHandler),f(this,_e,t.path),f(this,Ee,t.matchResult))}get req(){return c(this,we)??f(this,we,new ct(c(this,be),c(this,_e),c(this,Ee))),c(this,we)}get event(){if(c(this,F)&&"respondWith"in c(this,F))return c(this,F);throw Error("This context has no FetchEvent")}get executionCtx(){if(c(this,F))return c(this,F);throw Error("This context has no ExecutionContext")}get res(){return c(this,A)||f(this,A,new Response(null,{headers:c(this,X)??f(this,X,new Headers)}))}set res(e){if(c(this,A)&&e){e=new Response(e.body,e);for(const[t,s]of c(this,A).headers.entries())if(t!=="content-type")if(t==="set-cookie"){const r=c(this,A).headers.getSetCookie();e.headers.delete("set-cookie");for(const n of r)e.headers.append("set-cookie",n)}else e.headers.set(t,s)}f(this,A,e),this.finalized=!0}get var(){return c(this,P)?Object.fromEntries(c(this,P)):{}}},be=new WeakMap,we=new WeakMap,P=new WeakMap,le=new WeakMap,F=new WeakMap,A=new WeakMap,xe=new WeakMap,ce=new WeakMap,de=new WeakMap,X=new WeakMap,Ee=new WeakMap,_e=new WeakMap,W=new WeakSet,ae=function(e,t,s){const r=c(this,A)?new Headers(c(this,A).headers):c(this,X)??new Headers;if(typeof t=="object"&&"headers"in t){const a=t.headers instanceof Headers?t.headers:new Headers(t.headers);for(const[o,i]of a)o.toLowerCase()==="set-cookie"?r.append(o,i):r.set(o,i)}if(s)for(const[a,o]of Object.entries(s))if(typeof o=="string")r.set(a,o);else{r.delete(a);for(const i of o)r.append(a,i)}const n=typeof t=="number"?t:(t==null?void 0:t.status)??c(this,le);return new Response(e,{status:n,headers:r})},Ze),x="ALL",zt="all",Jt=["get","post","put","delete","options","patch"],ft="Can not add a route since the matcher is already built.",pt=class extends Error{},Gt="__COMPOSED_HANDLER",Yt=e=>e.text("404 Not Found",404),Ye=(e,t)=>{if("getResponse"in e){const s=e.getResponse();return t.newResponse(s.body,s)}return console.error(e),t.text("Internal Server Error",500)},D,E,mt,C,Y,Oe,Te,ue,Kt=(ue=class{constructor(t={}){g(this,E);p(this,"get");p(this,"post");p(this,"put");p(this,"delete");p(this,"options");p(this,"patch");p(this,"all");p(this,"on");p(this,"use");p(this,"router");p(this,"getPath");p(this,"_basePath","/");g(this,D,"/");p(this,"routes",[]);g(this,C,Yt);p(this,"errorHandler",Ye);p(this,"onError",t=>(this.errorHandler=t,this));p(this,"notFound",t=>(f(this,C,t),this));p(this,"fetch",(t,...s)=>y(this,E,Te).call(this,t,s[1],s[0],t.method));p(this,"request",(t,s,r,n)=>t instanceof Request?this.fetch(s?new Request(t,s):t,r,n):(t=t.toString(),this.fetch(new Request(/^https?:\/\//.test(t)?t:`http://localhost${ne("/",t)}`,s),r,n)));p(this,"fire",()=>{addEventListener("fetch",t=>{t.respondWith(y(this,E,Te).call(this,t.request,t,void 0,t.request.method))})});[...Jt,zt].forEach(a=>{this[a]=(o,...i)=>(typeof o=="string"?f(this,D,o):y(this,E,Y).call(this,a,c(this,D),o),i.forEach(l=>{y(this,E,Y).call(this,a,c(this,D),l)}),this)}),this.on=(a,o,...i)=>{for(const l of[o].flat()){f(this,D,l);for(const d of[a].flat())i.map(u=>{y(this,E,Y).call(this,d.toUpperCase(),c(this,D),u)})}return this},this.use=(a,...o)=>(typeof a=="string"?f(this,D,a):(f(this,D,"*"),o.unshift(a)),o.forEach(i=>{y(this,E,Y).call(this,x,c(this,D),i)}),this);const{strict:r,...n}=t;Object.assign(this,n),this.getPath=r??!0?t.getPath??at:Ut}route(t,s){const r=this.basePath(t);return s.routes.map(n=>{var o;let a;s.errorHandler===Ye?a=n.handler:(a=async(i,l)=>(await Je([],s.errorHandler)(i,()=>n.handler(i,l))).res,a[Gt]=n.handler),y(o=r,E,Y).call(o,n.method,n.path,a)}),this}basePath(t){const s=y(this,E,mt).call(this);return s._basePath=ne(this._basePath,t),s}mount(t,s,r){let n,a;r&&(typeof r=="function"?a=r:(a=r.optionHandler,r.replaceRequest===!1?n=l=>l:n=r.replaceRequest));const o=a?l=>{const d=a(l);return Array.isArray(d)?d:[d]}:l=>{let d;try{d=l.executionCtx}catch{}return[l.env,d]};n||(n=(()=>{const l=ne(this._basePath,t),d=l==="/"?0:l.length;return u=>{const h=new URL(u.url);return h.pathname=h.pathname.slice(d)||"/",new Request(h,u)}})());const i=async(l,d)=>{const u=await s(n(l.req.raw),...o(l));if(u)return u;await d()};return y(this,E,Y).call(this,x,ne(t,"*"),i),this}},D=new WeakMap,E=new WeakSet,mt=function(){const t=new ue({router:this.router,getPath:this.getPath});return t.errorHandler=this.errorHandler,f(t,C,c(this,C)),t.routes=this.routes,t},C=new WeakMap,Y=function(t,s,r){t=t.toUpperCase(),s=ne(this._basePath,s);const n={basePath:this._basePath,path:s,method:t,handler:r};this.router.add(t,s,[r,n]),this.routes.push(n)},Oe=function(t,s){if(t instanceof Error)return this.errorHandler(t,s);throw t},Te=function(t,s,r,n){if(n==="HEAD")return(async()=>new Response(null,await y(this,E,Te).call(this,t,s,r,"GET")))();const a=this.getPath(t,{env:r}),o=this.router.match(n,a),i=new Vt(t,{path:a,matchResult:o,env:r,executionCtx:s,notFoundHandler:c(this,C)});if(o[0].length===1){let d;try{d=o[0][0][0][0](i,async()=>{i.res=await c(this,C).call(this,i)})}catch(u){return y(this,E,Oe).call(this,u,i)}return d instanceof Promise?d.then(u=>u||(i.finalized?i.res:c(this,C).call(this,i))).catch(u=>y(this,E,Oe).call(this,u,i)):d??c(this,C).call(this,i)}const l=Je(o[0],this.errorHandler,c(this,C));return(async()=>{try{const d=await l(i);if(!d.finalized)throw new Error("Context is not finalized. Did you forget to return a Response object or `await next()`?");return d.res}catch(d){return y(this,E,Oe).call(this,d,i)}})()},ue),gt=[];function Xt(e,t){const s=this.buildAllMatchers(),r=((n,a)=>{const o=s[n]||s[x],i=o[2][a];if(i)return i;const l=a.match(o[0]);if(!l)return[[],gt];const d=l.indexOf("",1);return[o[1][d],l]});return this.match=r,r(e,t)}var Ce="[^/]+",ve=".*",ye="(?:|/.*)",oe=Symbol(),Qt=new Set(".\\+*[^]$()");function Zt(e,t){return e.length===1?t.length===1?e<t?-1:1:-1:t.length===1||e===ve||e===ye?1:t===ve||t===ye?-1:e===Ce?1:t===Ce?-1:e.length===t.length?e<t?-1:1:t.length-e.length}var Q,Z,N,se,es=(se=class{constructor(){g(this,Q);g(this,Z);g(this,N,Object.create(null))}insert(t,s,r,n,a){if(t.length===0){if(c(this,Q)!==void 0)throw oe;if(a)return;f(this,Q,s);return}const[o,...i]=t,l=o==="*"?i.length===0?["","",ve]:["","",Ce]:o==="/*"?["","",ye]:o.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);let d;if(l){const u=l[1];let h=l[2]||Ce;if(u&&l[2]&&(h===".*"||(h=h.replace(/^\((?!\?:)(?=[^)]+\)$)/,"(?:"),/\((?!\?:)/.test(h))))throw oe;if(d=c(this,N)[h],!d){if(Object.keys(c(this,N)).some(m=>m!==ve&&m!==ye))throw oe;if(a)return;d=c(this,N)[h]=new se,u!==""&&f(d,Z,n.varIndex++)}!a&&u!==""&&r.push([u,c(d,Z)])}else if(d=c(this,N)[o],!d){if(Object.keys(c(this,N)).some(u=>u.length>1&&u!==ve&&u!==ye))throw oe;if(a)return;d=c(this,N)[o]=new se}d.insert(i,s,r,n,a)}buildRegExpStr(){const s=Object.keys(c(this,N)).sort(Zt).map(r=>{const n=c(this,N)[r];return(typeof c(n,Z)=="number"?`(${r})@${c(n,Z)}`:Qt.has(r)?`\\${r}`:r)+n.buildRegExpStr()});return typeof c(this,Q)=="number"&&s.unshift(`#${c(this,Q)}`),s.length===0?"":s.length===1?s[0]:"(?:"+s.join("|")+")"}},Q=new WeakMap,Z=new WeakMap,N=new WeakMap,se),Ne,Re,et,ts=(et=class{constructor(){g(this,Ne,{varIndex:0});g(this,Re,new es)}insert(e,t,s){const r=[],n=[];for(let o=0;;){let i=!1;if(e=e.replace(/\{[^}]+\}/g,l=>{const d=`@\\${o}`;return n[o]=[d,l],o++,i=!0,d}),!i)break}const a=e.match(/(?::[^\/]+)|(?:\/\*$)|./g)||[];for(let o=n.length-1;o>=0;o--){const[i]=n[o];for(let l=a.length-1;l>=0;l--)if(a[l].indexOf(i)!==-1){a[l]=a[l].replace(i,n[o][1]);break}}return c(this,Re).insert(a,t,r,c(this,Ne),s),r}buildRegExp(){let e=c(this,Re).buildRegExpStr();if(e==="")return[/^$/,[],[]];let t=0;const s=[],r=[];return e=e.replace(/#(\d+)|@(\d+)|\.\*\$/g,(n,a,o)=>a!==void 0?(s[++t]=Number(a),"$()"):(o!==void 0&&(r[Number(o)]=++t),"")),[new RegExp(`^${e}`),s,r]}},Ne=new WeakMap,Re=new WeakMap,et),ss=[/^$/,[],Object.create(null)],De=Object.create(null);function vt(e){return De[e]??(De[e]=new RegExp(e==="*"?"":`^${e.replace(/\/\*$|([.\\+*[^\]$()])/g,(t,s)=>s?`\\${s}`:"(?:|/.*)")}$`))}function rs(){De=Object.create(null)}function ns(e){var d;const t=new ts,s=[];if(e.length===0)return ss;const r=e.map(u=>[!/\*|\/:/.test(u[0]),...u]).sort(([u,h],[m,b])=>u?1:m?-1:h.length-b.length),n=Object.create(null);for(let u=0,h=-1,m=r.length;u<m;u++){const[b,w,O]=r[u];b?n[w]=[O.map(([R])=>[R,Object.create(null)]),gt]:h++;let v;try{v=t.insert(w,h,b)}catch(R){throw R===oe?new pt(w):R}b||(s[h]=O.map(([R,q])=>{const je=Object.create(null);for(q-=1;q>=0;q--){const[Se,I]=v[q];je[Se]=I}return[R,je]}))}const[a,o,i]=t.buildRegExp();for(let u=0,h=s.length;u<h;u++)for(let m=0,b=s[u].length;m<b;m++){const w=(d=s[u][m])==null?void 0:d[1];if(!w)continue;const O=Object.keys(w);for(let v=0,R=O.length;v<R;v++)w[O[v]]=i[w[O[v]]]}const l=[];for(const u in o)l[u]=s[o[u]];return[a,l,n]}function re(e,t){if(e){for(const s of Object.keys(e).sort((r,n)=>n.length-r.length))if(vt(s).test(t))return[...e[s]]}}var V,z,Ie,yt,tt,as=(tt=class{constructor(){g(this,Ie);p(this,"name","RegExpRouter");g(this,V);g(this,z);p(this,"match",Xt);f(this,V,{[x]:Object.create(null)}),f(this,z,{[x]:Object.create(null)})}add(e,t,s){var i;const r=c(this,V),n=c(this,z);if(!r||!n)throw new Error(ft);r[e]||[r,n].forEach(l=>{l[e]=Object.create(null),Object.keys(l[x]).forEach(d=>{l[e][d]=[...l[x][d]]})}),t==="/*"&&(t="*");const a=(t.match(/\/:/g)||[]).length;if(/\*$/.test(t)){const l=vt(t);e===x?Object.keys(r).forEach(d=>{var u;(u=r[d])[t]||(u[t]=re(r[d],t)||re(r[x],t)||[])}):(i=r[e])[t]||(i[t]=re(r[e],t)||re(r[x],t)||[]),Object.keys(r).forEach(d=>{(e===x||e===d)&&Object.keys(r[d]).forEach(u=>{l.test(u)&&r[d][u].push([s,a])})}),Object.keys(n).forEach(d=>{(e===x||e===d)&&Object.keys(n[d]).forEach(u=>l.test(u)&&n[d][u].push([s,a]))});return}const o=ot(t)||[t];for(let l=0,d=o.length;l<d;l++){const u=o[l];Object.keys(n).forEach(h=>{var m;(e===x||e===h)&&((m=n[h])[u]||(m[u]=[...re(r[h],u)||re(r[x],u)||[]]),n[h][u].push([s,a-d+l+1]))})}}buildAllMatchers(){const e=Object.create(null);return Object.keys(c(this,z)).concat(Object.keys(c(this,V))).forEach(t=>{e[t]||(e[t]=y(this,Ie,yt).call(this,t))}),f(this,V,f(this,z,void 0)),rs(),e}},V=new WeakMap,z=new WeakMap,Ie=new WeakSet,yt=function(e){const t=[];let s=e===x;return[c(this,V),c(this,z)].forEach(r=>{const n=r[e]?Object.keys(r[e]).map(a=>[a,r[e][a]]):[];n.length!==0?(s||(s=!0),t.push(...n)):e!==x&&t.push(...Object.keys(r[x]).map(a=>[a,r[x][a]]))}),s?ns(t):null},tt),J,M,st,os=(st=class{constructor(e){p(this,"name","SmartRouter");g(this,J,[]);g(this,M,[]);f(this,J,e.routers)}add(e,t,s){if(!c(this,M))throw new Error(ft);c(this,M).push([e,t,s])}match(e,t){if(!c(this,M))throw new Error("Fatal error");const s=c(this,J),r=c(this,M),n=s.length;let a=0,o;for(;a<n;a++){const i=s[a];try{for(let l=0,d=r.length;l<d;l++)i.add(...r[l]);o=i.match(e,t)}catch(l){if(l instanceof pt)continue;throw l}this.match=i.match.bind(i),f(this,J,[i]),f(this,M,void 0);break}if(a===n)throw new Error("Fatal error");return this.name=`SmartRouter + ${this.activeRouter.name}`,o}get activeRouter(){if(c(this,M)||c(this,J).length!==1)throw new Error("No active router has been determined yet.");return c(this,J)[0]}},J=new WeakMap,M=new WeakMap,st),ge=Object.create(null),G,S,ee,he,j,B,K,fe,is=(fe=class{constructor(t,s,r){g(this,B);g(this,G);g(this,S);g(this,ee);g(this,he,0);g(this,j,ge);if(f(this,S,r||Object.create(null)),f(this,G,[]),t&&s){const n=Object.create(null);n[t]={handler:s,possibleKeys:[],score:0},f(this,G,[n])}f(this,ee,[])}insert(t,s,r){f(this,he,++ze(this,he)._);let n=this;const a=Ht(s),o=[];for(let i=0,l=a.length;i<l;i++){const d=a[i],u=a[i+1],h=Mt(d,u),m=Array.isArray(h)?h[0]:d;if(m in c(n,S)){n=c(n,S)[m],h&&o.push(h[1]);continue}c(n,S)[m]=new fe,h&&(c(n,ee).push(h),o.push(h[1])),n=c(n,S)[m]}return c(n,G).push({[t]:{handler:r,possibleKeys:o.filter((i,l,d)=>d.indexOf(i)===l),score:c(this,he)}}),n}search(t,s){var l;const r=[];f(this,j,ge);let a=[this];const o=nt(s),i=[];for(let d=0,u=o.length;d<u;d++){const h=o[d],m=d===u-1,b=[];for(let w=0,O=a.length;w<O;w++){const v=a[w],R=c(v,S)[h];R&&(f(R,j,c(v,j)),m?(c(R,S)["*"]&&r.push(...y(this,B,K).call(this,c(R,S)["*"],t,c(v,j))),r.push(...y(this,B,K).call(this,R,t,c(v,j)))):b.push(R));for(let q=0,je=c(v,ee).length;q<je;q++){const Se=c(v,ee)[q],I=c(v,j)===ge?{}:{...c(v,j)};if(Se==="*"){const k=c(v,S)["*"];k&&(r.push(...y(this,B,K).call(this,k,t,c(v,j))),f(k,j,I),b.push(k));continue}const[jt,We,me]=Se;if(!h&&!(me instanceof RegExp))continue;const H=c(v,S)[jt],St=o.slice(d).join("/");if(me instanceof RegExp){const k=me.exec(St);if(k){if(I[We]=k[0],r.push(...y(this,B,K).call(this,H,t,c(v,j),I)),Object.keys(c(H,S)).length){f(H,j,I);const Pe=((l=k[0].match(/\//))==null?void 0:l.length)??0;(i[Pe]||(i[Pe]=[])).push(H)}continue}}(me===!0||me.test(h))&&(I[We]=h,m?(r.push(...y(this,B,K).call(this,H,t,I,c(v,j))),c(H,S)["*"]&&r.push(...y(this,B,K).call(this,c(H,S)["*"],t,I,c(v,j)))):(f(H,j,I),b.push(H)))}}a=b.concat(i.shift()??[])}return r.length>1&&r.sort((d,u)=>d.score-u.score),[r.map(({handler:d,params:u})=>[d,u])]}},G=new WeakMap,S=new WeakMap,ee=new WeakMap,he=new WeakMap,j=new WeakMap,B=new WeakSet,K=function(t,s,r,n){const a=[];for(let o=0,i=c(t,G).length;o<i;o++){const l=c(t,G)[o],d=l[s]||l[x],u={};if(d!==void 0&&(d.params=Object.create(null),a.push(d),r!==ge||n&&n!==ge))for(let h=0,m=d.possibleKeys.length;h<m;h++){const b=d.possibleKeys[h],w=u[d.score];d.params[b]=n!=null&&n[b]&&!w?n[b]:r[b]??(n==null?void 0:n[b]),u[d.score]=!0}}return a},fe),te,rt,ls=(rt=class{constructor(){p(this,"name","TrieRouter");g(this,te);f(this,te,new is)}add(e,t,s){const r=ot(t);if(r){for(let n=0,a=r.length;n<a;n++)c(this,te).insert(e,r[n],s);return}c(this,te).insert(e,t,s)}match(e,t){return c(this,te).search(e,t)}},te=new WeakMap,rt),pe=class extends Kt{constructor(e={}){super(e),this.router=e.router??new os({routers:[new as,new ls]})}},cs=e=>{const s={...{origin:"*",allowMethods:["GET","HEAD","PUT","POST","DELETE","PATCH"],allowHeaders:[],exposeHeaders:[]},...e},r=(a=>typeof a=="string"?a==="*"?()=>a:o=>a===o?o:null:typeof a=="function"?a:o=>a.includes(o)?o:null)(s.origin),n=(a=>typeof a=="function"?a:Array.isArray(a)?()=>a:()=>[])(s.allowMethods);return async function(o,i){var u;function l(h,m){o.res.headers.set(h,m)}const d=await r(o.req.header("origin")||"",o);if(d&&l("Access-Control-Allow-Origin",d),s.credentials&&l("Access-Control-Allow-Credentials","true"),(u=s.exposeHeaders)!=null&&u.length&&l("Access-Control-Expose-Headers",s.exposeHeaders.join(",")),o.req.method==="OPTIONS"){s.origin!=="*"&&l("Vary","Origin"),s.maxAge!=null&&l("Access-Control-Max-Age",s.maxAge.toString());const h=await n(o.req.header("origin")||"",o);h.length&&l("Access-Control-Allow-Methods",h.join(","));let m=s.allowHeaders;if(!(m!=null&&m.length)){const b=o.req.header("Access-Control-Request-Headers");b&&(m=b.split(/\s*,\s*/))}return m!=null&&m.length&&(l("Access-Control-Allow-Headers",m.join(",")),o.res.headers.append("Vary","Access-Control-Request-Headers")),o.res.headers.delete("Content-Length"),o.res.headers.delete("Content-Type"),new Response(null,{headers:o.res.headers,status:204,statusText:"No Content"})}await i(),s.origin!=="*"&&o.header("Vary","Origin",{append:!0})}},ds=/^\s*(?:text\/(?!event-stream(?:[;\s]|$))[^;\s]+|application\/(?:javascript|json|xml|xml-dtd|ecmascript|dart|postscript|rtf|tar|toml|vnd\.dart|vnd\.ms-fontobject|vnd\.ms-opentype|wasm|x-httpd-php|x-javascript|x-ns-proxy-autoconfig|x-sh|x-tar|x-virtualbox-hdd|x-virtualbox-ova|x-virtualbox-ovf|x-virtualbox-vbox|x-virtualbox-vdi|x-virtualbox-vhd|x-virtualbox-vmdk|x-www-form-urlencoded)|font\/(?:otf|ttf)|image\/(?:bmp|vnd\.adobe\.photoshop|vnd\.microsoft\.icon|vnd\.ms-dds|x-icon|x-ms-bmp)|message\/rfc822|model\/gltf-binary|x-shader\/x-fragment|x-shader\/x-vertex|[^;\s]+?\+(?:json|text|xml|yaml))(?:[;\s]|$)/i,Ke=(e,t=hs)=>{const s=/\.([a-zA-Z0-9]+?)$/,r=e.match(s);if(!r)return;let n=t[r[1]];return n&&n.startsWith("text")&&(n+="; charset=utf-8"),n},us={aac:"audio/aac",avi:"video/x-msvideo",avif:"image/avif",av1:"video/av1",bin:"application/octet-stream",bmp:"image/bmp",css:"text/css",csv:"text/csv",eot:"application/vnd.ms-fontobject",epub:"application/epub+zip",gif:"image/gif",gz:"application/gzip",htm:"text/html",html:"text/html",ico:"image/x-icon",ics:"text/calendar",jpeg:"image/jpeg",jpg:"image/jpeg",js:"text/javascript",json:"application/json",jsonld:"application/ld+json",map:"application/json",mid:"audio/x-midi",midi:"audio/x-midi",mjs:"text/javascript",mp3:"audio/mpeg",mp4:"video/mp4",mpeg:"video/mpeg",oga:"audio/ogg",ogv:"video/ogg",ogx:"application/ogg",opus:"audio/opus",otf:"font/otf",pdf:"application/pdf",png:"image/png",rtf:"application/rtf",svg:"image/svg+xml",tif:"image/tiff",tiff:"image/tiff",ts:"video/mp2t",ttf:"font/ttf",txt:"text/plain",wasm:"application/wasm",webm:"video/webm",weba:"audio/webm",webmanifest:"application/manifest+json",webp:"image/webp",woff:"font/woff",woff2:"font/woff2",xhtml:"application/xhtml+xml",xml:"application/xml",zip:"application/zip","3gp":"video/3gpp","3g2":"video/3gpp2",gltf:"model/gltf+json",glb:"model/gltf-binary"},hs=us,fs=(...e)=>{let t=e.filter(n=>n!=="").join("/");t=t.replace(new RegExp("(?<=\\/)\\/+","g"),"");const s=t.split("/"),r=[];for(const n of s)n===".."&&r.length>0&&r.at(-1)!==".."?r.pop():n!=="."&&r.push(n);return r.join("/")||"."},bt={br:".br",zstd:".zst",gzip:".gz"},ps=Object.keys(bt),ms="index.html",gs=e=>{const t=e.root??"./",s=e.path,r=e.join??fs;return async(n,a)=>{var u,h,m,b;if(n.finalized)return a();let o;if(e.path)o=e.path;else try{if(o=decodeURIComponent(n.req.path),/(?:^|[\/\\])\.\.(?:$|[\/\\])/.test(o))throw new Error}catch{return await((u=e.onNotFound)==null?void 0:u.call(e,n.req.path,n)),a()}let i=r(t,!s&&e.rewriteRequestPath?e.rewriteRequestPath(o):o);e.isDir&&await e.isDir(i)&&(i=r(i,ms));const l=e.getContent;let d=await l(i,n);if(d instanceof Response)return n.newResponse(d.body,d);if(d){const w=e.mimes&&Ke(i,e.mimes)||Ke(i);if(n.header("Content-Type",w||"application/octet-stream"),e.precompressed&&(!w||ds.test(w))){const O=new Set((h=n.req.header("Accept-Encoding"))==null?void 0:h.split(",").map(v=>v.trim()));for(const v of ps){if(!O.has(v))continue;const R=await l(i+bt[v],n);if(R){d=R,n.header("Content-Encoding",v),n.header("Vary","Accept-Encoding",{append:!0});break}}}return await((m=e.onFound)==null?void 0:m.call(e,i,n)),n.body(d)}await((b=e.onNotFound)==null?void 0:b.call(e,i,n)),await a()}},vs=async(e,t)=>{let s;t&&t.manifest?typeof t.manifest=="string"?s=JSON.parse(t.manifest):s=t.manifest:typeof __STATIC_CONTENT_MANIFEST=="string"?s=JSON.parse(__STATIC_CONTENT_MANIFEST):s=__STATIC_CONTENT_MANIFEST;let r;t&&t.namespace?r=t.namespace:r=__STATIC_CONTENT;const n=s[e]||e;if(!n)return null;const a=await r.get(n,{type:"stream"});return a||null},ys=e=>async function(s,r){return gs({...e,getContent:async a=>vs(a,{manifest:e.manifest,namespace:e.namespace?e.namespace:s.env?s.env.__STATIC_CONTENT:void 0})})(s,r)},bs=e=>ys(e);async function ws(e){const t=new TextEncoder,s=crypto.randomUUID(),r=t.encode(e+s),n=await crypto.subtle.digest("SHA-256",r),o=Array.from(new Uint8Array(n)).map(i=>i.toString(16).padStart(2,"0")).join("");return`${s}:${o}`}async function xs(e,t){const[s,r]=t.split(":");if(!s||!r)return!1;const a=new TextEncoder().encode(e+s),o=await crypto.subtle.digest("SHA-256",a);return Array.from(new Uint8Array(o)).map(d=>d.toString(16).padStart(2,"0")).join("")===r}async function wt(e,t="demo-secret-key"){const s={alg:"HS256",typ:"JWT"},r=Math.floor(Date.now()/1e3)+1440*60,n={...e,exp:r},a=btoa(JSON.stringify(s)),o=btoa(JSON.stringify(n)),i=`${a}.${o}`,l=new TextEncoder,d=l.encode(t),u=await crypto.subtle.importKey("raw",d,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),h=await crypto.subtle.sign("HMAC",u,l.encode(i)),m=Array.from(new Uint8Array(h)),b=btoa(String.fromCharCode(...m)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"");return`${a}.${o}.${b}`}async function Es(e,t="demo-secret-key"){try{const[s,r,n]=e.split(".");if(!s||!r||!n)return null;const a=`${s}.${r}`,o=new TextEncoder,i=o.encode(t),l=await crypto.subtle.importKey("raw",i,{name:"HMAC",hash:"SHA-256"},!1,["verify"]),d=Uint8Array.from(atob(n.replace(/-/g,"+").replace(/_/g,"/")),m=>m.charCodeAt(0));if(!await crypto.subtle.verify("HMAC",l,d,o.encode(a)))return null;const h=JSON.parse(atob(r));return h.exp<Math.floor(Date.now()/1e3)?null:h}catch{return null}}function _s(e){return!e||!e.startsWith("Bearer ")?null:e.substring(7)}async function xt(e,t){return await e.prepare("SELECT * FROM users WHERE email = ? AND is_active = 1").bind(t).first()||null}async function Et(e,t){return await e.prepare("SELECT * FROM users WHERE id = ? AND is_active = 1").bind(t).first()||null}async function Rs(e,t,s,r,n,a=null){return(await e.prepare("INSERT INTO users (email, password_hash, role, full_name, student_id) VALUES (?, ?, ?, ?, ?)").bind(t,s,r,n,a).run()).meta.last_row_id}async function _t(e){return(await e.prepare("SELECT * FROM cohorts WHERE is_active = 1 ORDER BY year DESC").all()).results||[]}async function js(e,t){return await e.prepare("SELECT * FROM cohorts WHERE id = ?").bind(t).first()||null}async function Ss(e,t){return await e.prepare(`
    SELECT e.*, c.name as cohort_name, c.year
    FROM enrollments e
    JOIN cohorts c ON e.cohort_id = c.id
    WHERE e.student_id = ? AND e.status = 'active' AND c.is_active = 1
    LIMIT 1
  `).bind(t).first()||null}async function As(e,t,s){await e.prepare("INSERT INTO enrollments (student_id, cohort_id, status) VALUES (?, ?, ?)").bind(t,s,"active").run()}async function ke(e){return(await e.prepare("SELECT * FROM lessons WHERE is_published = 1 ORDER BY order_index, lesson_number").all()).results||[]}async function Os(e,t){return await e.prepare("SELECT * FROM lessons WHERE id = ?").bind(t).first()||null}async function Ts(e,t){return(await e.prepare(`
    SELECT a.*, l.title as lesson_title, l.lesson_number
    FROM assignments a
    LEFT JOIN lessons l ON a.lesson_id = l.id
    WHERE a.cohort_id = ?
    ORDER BY a.due_date ASC
  `).bind(t).all()).results||[]}async function Ds(e,t,s){const r=await e.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present
    FROM attendance
    WHERE student_id = ? AND cohort_id = ?
  `).bind(t,s).first();return!r||r.total===0?0:Math.round(r.present/r.total*100)}async function Cs(e,t){return await e.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM progress
    WHERE student_id = ?
  `).bind(t).first()||{total:0,completed:0}}async function Ns(e,t){const s=await e.prepare('SELECT COUNT(*) as count FROM enrollments WHERE cohort_id = ? AND status = "active"').bind(t).first(),r=await e.prepare(`
    SELECT AVG(rate) as avg_rate FROM (
      SELECT 
        student_id,
        (SUM(CASE WHEN status = 'present' THEN 1.0 ELSE 0 END) / COUNT(*)) * 100 as rate
      FROM attendance
      WHERE cohort_id = ?
      GROUP BY student_id
    )
  `).bind(t).first();return{totalStudents:(s==null?void 0:s.count)||0,averageAttendance:Math.round((r==null?void 0:r.avg_rate)||0)}}const Le=new pe;Le.post("/login",async e=>{try{const{email:t,password:s}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Email and password are required"},400);const r=await xt(e.env.DB,t);if(!r)return e.json({success:!1,error:"Invalid email or password"},401);if(!await xs(s,r.password_hash))return e.json({success:!1,error:"Invalid email or password"},401);await e.env.DB.prepare('UPDATE users SET last_login = DATETIME("now") WHERE id = ?').bind(r.id).run();const a=await wt({userId:r.id,email:r.email,role:r.role});return e.json({success:!0,data:{token:a,user:{id:r.id,email:r.email,role:r.role,fullName:r.full_name,studentId:r.student_id}}})}catch(t){return console.error("Login error:",t),e.json({success:!1,error:"Login failed"},500)}});Le.post("/register",async e=>{try{const{email:t,password:s,fullName:r,studentId:n}=await e.req.json();if(!t||!s||!r)return e.json({success:!1,error:"Email, password, and full name are required"},400);if(await xt(e.env.DB,t))return e.json({success:!1,error:"Email already registered"},409);const o=await ws(s),i=await Rs(e.env.DB,t,o,"student",r,n||null),l=await _t(e.env.DB);l.length>0&&await As(e.env.DB,i,l[0].id);const d=await wt({userId:i,email:t,role:"student"});return e.json({success:!0,data:{token:d,user:{id:i,email:t,role:"student",fullName:r,studentId:n}},message:"Registration successful"})}catch(t){return console.error("Registration error:",t),e.json({success:!1,error:"Registration failed"},500)}});Le.get("/me",async e=>{try{return e.req.header("Authorization")?e.json({success:!0,data:{message:"Auth middleware will handle this"}}):e.json({success:!1,error:"Not authenticated"},401)}catch{return e.json({success:!1,error:"Failed to get user info"},500)}});const He=new pe;He.get("/",async e=>{try{const t=await ke(e.env.DB),s=t.reduce((r,n)=>{const a=n.module||"Other";return r[a]||(r[a]=[]),r[a].push(n),r},{});return e.json({success:!0,data:{lessons:t,groupedByModule:s,totalLessons:t.length}})}catch(t){return console.error("Get lessons error:",t),e.json({success:!1,error:"Failed to fetch lessons"},500)}});He.get("/:id",async e=>{try{const t=parseInt(e.req.param("id"));if(isNaN(t))return e.json({success:!1,error:"Invalid lesson ID"},400);const s=await Os(e.env.DB,t);if(!s)return e.json({success:!1,error:"Lesson not found"},404);const r=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE lesson_id = ?").bind(t).all();return e.json({success:!0,data:{lesson:s,materials:r.results||[]}})}catch(t){return console.error("Get lesson error:",t),e.json({success:!1,error:"Failed to fetch lesson"},500)}});He.post("/:id/progress",async e=>{try{const t=parseInt(e.req.param("id")),{status:s}=await e.req.json();return e.json({success:!0,message:"Progress updated"})}catch(t){return console.error("Update progress error:",t),e.json({success:!1,error:"Failed to update progress"},500)}});const $e=new pe;$e.get("/student/:userId",async e=>{try{const t=parseInt(e.req.param("userId")),s=await Et(e.env.DB,t);if(!s||s.role!=="student")return e.json({success:!1,error:"Student not found"},404);const r=await Ss(e.env.DB,t),n=r?await js(e.env.DB,r.cohort_id):null,a=await ke(e.env.DB),o=await Cs(e.env.DB,t),i=n?await Ds(e.env.DB,t,n.id):0,d=(n?await Ts(e.env.DB,n.id):[]).filter(m=>m.due_date&&new Date(m.due_date)>new Date).slice(0,5),u=await e.env.DB.prepare(`
      SELECT f.*, u.full_name as from_user_name
      FROM feedback f
      JOIN users u ON f.from_user_id = u.id
      WHERE f.to_user_id = ?
      ORDER BY f.created_at DESC
      LIMIT 5
    `).bind(t).all(),h={user:{id:s.id,email:s.email,role:s.role,full_name:s.full_name,student_id:s.student_id,profile_picture:s.profile_picture,created_at:s.created_at,last_login:s.last_login,is_active:s.is_active,password_hash:""},cohort:n,totalLessons:a.length,completedLessons:o.completed,attendanceRate:i,upcomingAssignments:d,recentFeedback:u.results||[]};return e.json({success:!0,data:h})}catch(t){return console.error("Student dashboard error:",t),e.json({success:!1,error:"Failed to load student dashboard"},500)}});$e.get("/professor/:userId",async e=>{try{const t=parseInt(e.req.param("userId")),s=await Et(e.env.DB,t);if(!s||s.role!=="professor"&&s.role!=="admin")return e.json({success:!1,error:"Professor not found"},404);const n=(await _t(e.env.DB))[0]||null,a=n?await Ns(e.env.DB,n.id):{totalStudents:0,averageAttendance:0},o=await ke(e.env.DB),i=n?await e.env.DB.prepare(`
      SELECT COUNT(*) as count
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = ? AND s.status = 'submitted' AND s.grade IS NULL
    `).bind(n.id).first():null,l=n?await e.env.DB.prepare(`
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
    `).bind(n.id).all():null,d={user:{id:s.id,email:s.email,role:s.role,full_name:s.full_name,student_id:s.student_id,profile_picture:s.profile_picture,created_at:s.created_at,last_login:s.last_login,is_active:s.is_active,password_hash:""},activeCohort:n,totalStudents:a.totalStudents,averageAttendance:a.averageAttendance,lessonsCompleted:0,totalLessons:o.length,pendingSubmissions:(i==null?void 0:i.count)||0,recentActivity:(l==null?void 0:l.results)||[]};return e.json({success:!0,data:d})}catch(t){return console.error("Professor dashboard error:",t),e.json({success:!1,error:"Failed to load professor dashboard"},500)}});async function Is(e,t){const s=e.req.header("Authorization"),r=_s(s);if(!r)return e.json({success:!1,error:"No authentication token provided"},401);const n=await Es(r);if(!n)return e.json({success:!1,error:"Invalid or expired token"},401);e.set("user",n),await t()}function Ls(...e){return async(t,s)=>{const r=t.get("user");if(!r||!e.includes(r.role))return t.json({success:!1,error:`Access denied. Required role: ${e.join(" or ")}`},403);await s()}}const Hs=Ls("professor","admin"),_=new pe;_.use("/*",Is);_.use("/*",Hs);_.get("/lessons",async e=>{try{const t=await e.env.DB.prepare("SELECT * FROM lessons ORDER BY order_index, lesson_number").all();return e.json({success:!0,data:{lessons:t.results||[]}})}catch(t){return console.error("Get lessons error:",t),e.json({success:!1,error:"Failed to fetch lessons"},500)}});_.post("/lessons",async e=>{try{const{lesson_number:t,title:s,description:r,content_html:n,module:a,order_index:o,is_published:i}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Lesson number and title are required"},400);const l=await e.env.DB.prepare(`
      INSERT INTO lessons (lesson_number, title, description, content_html, module, order_index, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(t,s,r||null,n||null,a||null,o||null,i?1:0).run();return e.json({success:!0,data:{id:l.meta.last_row_id},message:"Lesson created successfully"})}catch(t){return console.error("Create lesson error:",t),e.json({success:!1,error:"Failed to create lesson"},500)}});_.put("/lessons/:id",async e=>{try{const t=parseInt(e.req.param("id")),{lesson_number:s,title:r,description:n,content_html:a,module:o,order_index:i,is_published:l}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE lessons 
      SET lesson_number = ?, title = ?, description = ?, content_html = ?, 
          module = ?, order_index = ?, is_published = ?, updated_at = DATETIME('now')
      WHERE id = ?
    `).bind(s,r,n,a,o,i,l?1:0,t).run(),e.json({success:!0,message:"Lesson updated successfully"})}catch(t){return console.error("Update lesson error:",t),e.json({success:!1,error:"Failed to update lesson"},500)}});_.delete("/lessons/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare("DELETE FROM lessons WHERE id = ?").bind(t).run(),e.json({success:!0,message:"Lesson deleted successfully"})}catch(t){return console.error("Delete lesson error:",t),e.json({success:!1,error:"Failed to delete lesson"},500)}});_.get("/assignments",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT a.*, l.title as lesson_title, c.name as cohort_name
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      ORDER BY a.created_at DESC
    `).all();return e.json({success:!0,data:{assignments:t.results||[]}})}catch(t){return console.error("Get assignments error:",t),e.json({success:!1,error:"Failed to fetch assignments"},500)}});_.post("/assignments",async e=>{try{const{cohort_id:t,lesson_id:s,title:r,description:n,type:a,due_date:o,total_points:i}=await e.req.json(),l=e.get("user");if(!t||!r||!a)return e.json({success:!1,error:"Cohort, title, and type are required"},400);const d=await e.env.DB.prepare(`
      INSERT INTO assignments (cohort_id, lesson_id, title, description, type, due_date, total_points, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(t,s||null,r,n||null,a,o||null,i||100,l.userId).run();return e.json({success:!0,data:{id:d.meta.last_row_id},message:"Assignment created successfully"})}catch(t){return console.error("Create assignment error:",t),e.json({success:!1,error:"Failed to create assignment"},500)}});_.put("/assignments/:id",async e=>{try{const t=parseInt(e.req.param("id")),{cohort_id:s,lesson_id:r,title:n,description:a,type:o,due_date:i,total_points:l}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE assignments 
      SET cohort_id = ?, lesson_id = ?, title = ?, description = ?, type = ?, 
          due_date = ?, total_points = ?, updated_at = DATETIME('now')
      WHERE id = ?
    `).bind(s,r,n,a,o,i,l,t).run(),e.json({success:!0,message:"Assignment updated successfully"})}catch(t){return console.error("Update assignment error:",t),e.json({success:!1,error:"Failed to update assignment"},500)}});_.delete("/assignments/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare("DELETE FROM assignments WHERE id = ?").bind(t).run(),e.json({success:!0,message:"Assignment deleted successfully"})}catch(t){return console.error("Delete assignment error:",t),e.json({success:!1,error:"Failed to delete assignment"},500)}});_.get("/students",async e=>{try{const t=await e.env.DB.prepare(`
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
    `).all();return e.json({success:!0,data:{students:t.results||[]}})}catch(t){return console.error("Get students error:",t),e.json({success:!1,error:"Failed to fetch students"},500)}});_.post("/students",async e=>{try{const{email:t,full_name:s,student_id:r,cohort_id:n,password:a}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Email and full name are required"},400);if(await e.env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(t).first())return e.json({success:!1,error:"Email already exists"},409);const i=a||"changeme123",d=new TextEncoder().encode(i+"default-salt"),u=await crypto.subtle.digest("SHA-256",d),b=`default-salt:${Array.from(new Uint8Array(u)).map(v=>v.toString(16).padStart(2,"0")).join("")}`,O=(await e.env.DB.prepare(`
      INSERT INTO users (email, password_hash, role, full_name, student_id)
      VALUES (?, ?, 'student', ?, ?)
    `).bind(t,b,s,r||null).run()).meta.last_row_id;return n&&await e.env.DB.prepare(`
        INSERT INTO enrollments (student_id, cohort_id, status)
        VALUES (?, ?, 'active')
      `).bind(O,n).run(),e.json({success:!0,data:{id:O},message:`Student added successfully. Default password: ${i}`})}catch(t){return console.error("Add student error:",t),e.json({success:!1,error:"Failed to add student"},500)}});_.put("/students/:id",async e=>{try{const t=parseInt(e.req.param("id")),{full_name:s,student_id:r,email:n,is_active:a}=await e.req.json();return await e.env.DB.prepare(`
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
    `).bind(s,r,n,a,o?1:0,t).run(),e.json({success:!0,message:"Cohort updated successfully"})}catch(t){return console.error("Update cohort error:",t),e.json({success:!1,error:"Failed to update cohort"},500)}});const L=new pe;L.use("/api/*",cs());L.use("/static/*",bs({root:"./public"}));L.route("/api/auth",Le);L.route("/api/lessons",He);L.route("/api/dashboard",$e);L.route("/api/admin",_);L.get("/api/health",e=>e.json({success:!0,message:"Finance Course LMS API is running",timestamp:new Date().toISOString()}));L.get("/admin",e=>e.html(`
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
  `));L.get("/",e=>e.html(`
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
  `));const Xe=new pe,Ps=Object.assign({"/src/index.tsx":L});let Rt=!1;for(const[,e]of Object.entries(Ps))e&&(Xe.all("*",t=>{let s;try{s=t.executionCtx}catch{}return e.fetch(t.req.raw,t.env,s)}),Xe.notFound(t=>{let s;try{s=t.executionCtx}catch{}return e.fetch(t.req.raw,t.env,s)}),Rt=!0);if(!Rt)throw new Error("Can't import modules from ['/src/index.ts','/src/index.tsx','/app/server.ts']");export{Xe as default};
