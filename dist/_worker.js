var Ct=Object.defineProperty;var Xe=e=>{throw TypeError(e)};var Lt=(e,t,s)=>t in e?Ct(e,t,{enumerable:!0,configurable:!0,writable:!0,value:s}):e[t]=s;var m=(e,t,s)=>Lt(e,typeof t!="symbol"?t+"":t,s),We=(e,t,s)=>t.has(e)||Xe("Cannot "+s);var c=(e,t,s)=>(We(e,t,"read from private field"),s?s.call(e):t.get(e)),g=(e,t,s)=>t.has(e)?Xe("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,s),p=(e,t,s,r)=>(We(e,t,"write to private field"),r?r.call(e,s):t.set(e,s),s),_=(e,t,s)=>(We(e,t,"access private method"),s);var Qe=(e,t,s,r)=>({set _(n){p(e,t,n,s)},get _(){return c(e,t,r)}});var Ze=(e,t,s)=>(r,n)=>{let a=-1;return o(0);async function o(i){if(i<=a)throw new Error("next() called multiple times");a=i;let d,l=!1,u;if(e[i]?(u=e[i][0][0],r.req.routeIndex=i):u=i===e.length&&n||void 0,u)try{d=await u(r,()=>o(i+1))}catch(f){if(f instanceof Error&&t)r.error=f,d=await t(f,r),l=!0;else throw f}else r.finalized===!1&&s&&(d=await s(r));return d&&(r.finalized===!1||l)&&(r.res=d),r}},Ft=Symbol(),Bt=async(e,t=Object.create(null))=>{const{all:s=!1,dot:r=!1}=t,a=(e instanceof mt?e.raw.headers:e.headers).get("Content-Type");return a!=null&&a.startsWith("multipart/form-data")||a!=null&&a.startsWith("application/x-www-form-urlencoded")?Ht(e,{all:s,dot:r}):{}};async function Ht(e,t){const s=await e.formData();return s?Mt(s,t):{}}function Mt(e,t){const s=Object.create(null);return e.forEach((r,n)=>{t.all||n.endsWith("[]")?kt(s,n,r):s[n]=r}),t.dot&&Object.entries(s).forEach(([r,n])=>{r.includes(".")&&(Pt(s,r,n),delete s[r])}),s}var kt=(e,t,s)=>{e[t]!==void 0?Array.isArray(e[t])?e[t].push(s):e[t]=[e[t],s]:t.endsWith("[]")?e[t]=[s]:e[t]=s},Pt=(e,t,s)=>{let r=e;const n=t.split(".");n.forEach((a,o)=>{o===n.length-1?r[a]=s:((!r[a]||typeof r[a]!="object"||Array.isArray(r[a])||r[a]instanceof File)&&(r[a]=Object.create(null)),r=r[a])})},ct=e=>{const t=e.split("/");return t[0]===""&&t.shift(),t},qt=e=>{const{groups:t,path:s}=Ut(e),r=ct(s);return Wt(r,t)},Ut=e=>{const t=[];return e=e.replace(/\{[^}]+\}/g,(s,r)=>{const n=`@${r}`;return t.push([n,s]),n}),{groups:t,path:e}},Wt=(e,t)=>{for(let s=t.length-1;s>=0;s--){const[r]=t[s];for(let n=e.length-1;n>=0;n--)if(e[n].includes(r)){e[n]=e[n].replace(r,t[s][1]);break}}return e},Ae={},$t=(e,t)=>{if(e==="*")return"*";const s=e.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);if(s){const r=`${e}#${t}`;return Ae[r]||(s[2]?Ae[r]=t&&t[0]!==":"&&t[0]!=="*"?[r,s[1],new RegExp(`^${s[2]}(?=/${t})`)]:[e,s[1],new RegExp(`^${s[2]}$`)]:Ae[r]=[e,s[1],!0]),Ae[r]}return null},Ve=(e,t)=>{try{return t(e)}catch{return e.replace(/(?:%[0-9A-Fa-f]{2})+/g,s=>{try{return t(s)}catch{return s}})}},Jt=e=>Ve(e,decodeURI),ut=e=>{const t=e.url,s=t.indexOf("/",t.indexOf(":")+4);let r=s;for(;r<t.length;r++){const n=t.charCodeAt(r);if(n===37){const a=t.indexOf("?",r),o=t.slice(s,a===-1?void 0:a);return Jt(o.includes("%25")?o.replace(/%25/g,"%2525"):o)}else if(n===63)break}return t.slice(s,r)},Yt=e=>{const t=ut(e);return t.length>1&&t.at(-1)==="/"?t.slice(0,-1):t},ce=(e,t,...s)=>(s.length&&(t=ce(t,...s)),`${(e==null?void 0:e[0])==="/"?"":"/"}${e}${t==="/"?"":`${(e==null?void 0:e.at(-1))==="/"?"":"/"}${(t==null?void 0:t[0])==="/"?t.slice(1):t}`}`),ft=e=>{if(e.charCodeAt(e.length-1)!==63||!e.includes(":"))return null;const t=e.split("/"),s=[];let r="";return t.forEach(n=>{if(n!==""&&!/\:/.test(n))r+="/"+n;else if(/\:/.test(n))if(/\?/.test(n)){s.length===0&&r===""?s.push("/"):s.push(r);const a=n.replace("?","");r+="/"+a,s.push(r)}else r+="/"+n}),s.filter((n,a,o)=>o.indexOf(n)===a)},$e=e=>/[%+]/.test(e)?(e.indexOf("+")!==-1&&(e=e.replace(/\+/g," ")),e.indexOf("%")!==-1?Ve(e,pt):e):e,ht=(e,t,s)=>{let r;if(!s&&t&&!/[%+]/.test(t)){let o=e.indexOf("?",8);if(o===-1)return;for(e.startsWith(t,o+1)||(o=e.indexOf(`&${t}`,o+1));o!==-1;){const i=e.charCodeAt(o+t.length+1);if(i===61){const d=o+t.length+2,l=e.indexOf("&",d);return $e(e.slice(d,l===-1?void 0:l))}else if(i==38||isNaN(i))return"";o=e.indexOf(`&${t}`,o+1)}if(r=/[%+]/.test(e),!r)return}const n={};r??(r=/[%+]/.test(e));let a=e.indexOf("?",8);for(;a!==-1;){const o=e.indexOf("&",a+1);let i=e.indexOf("=",a);i>o&&o!==-1&&(i=-1);let d=e.slice(a+1,i===-1?o===-1?void 0:o:i);if(r&&(d=$e(d)),a=o,d==="")continue;let l;i===-1?l="":(l=e.slice(i+1,o===-1?void 0:o),r&&(l=$e(l))),s?(n[d]&&Array.isArray(n[d])||(n[d]=[]),n[d].push(l)):n[d]??(n[d]=l)}return t?n[t]:n},Vt=ht,zt=(e,t)=>ht(e,t,!0),pt=decodeURIComponent,et=e=>Ve(e,pt),he,C,J,gt,Et,Ye,z,nt,mt=(nt=class{constructor(e,t="/",s=[[]]){g(this,J);m(this,"raw");g(this,he);g(this,C);m(this,"routeIndex",0);m(this,"path");m(this,"bodyCache",{});g(this,z,e=>{const{bodyCache:t,raw:s}=this,r=t[e];if(r)return r;const n=Object.keys(t)[0];return n?t[n].then(a=>(n==="json"&&(a=JSON.stringify(a)),new Response(a)[e]())):t[e]=s[e]()});this.raw=e,this.path=t,p(this,C,s),p(this,he,{})}param(e){return e?_(this,J,gt).call(this,e):_(this,J,Et).call(this)}query(e){return Vt(this.url,e)}queries(e){return zt(this.url,e)}header(e){if(e)return this.raw.headers.get(e)??void 0;const t={};return this.raw.headers.forEach((s,r)=>{t[r]=s}),t}async parseBody(e){var t;return(t=this.bodyCache).parsedBody??(t.parsedBody=await Bt(this,e))}json(){return c(this,z).call(this,"text").then(e=>JSON.parse(e))}text(){return c(this,z).call(this,"text")}arrayBuffer(){return c(this,z).call(this,"arrayBuffer")}blob(){return c(this,z).call(this,"blob")}formData(){return c(this,z).call(this,"formData")}addValidatedData(e,t){c(this,he)[e]=t}valid(e){return c(this,he)[e]}get url(){return this.raw.url}get method(){return this.raw.method}get[Ft](){return c(this,C)}get matchedRoutes(){return c(this,C)[0].map(([[,e]])=>e)}get routePath(){return c(this,C)[0].map(([[,e]])=>e)[this.routeIndex].path}},he=new WeakMap,C=new WeakMap,J=new WeakSet,gt=function(e){const t=c(this,C)[0][this.routeIndex][1][e],s=_(this,J,Ye).call(this,t);return s&&/\%/.test(s)?et(s):s},Et=function(){const e={},t=Object.keys(c(this,C)[0][this.routeIndex][1]);for(const s of t){const r=_(this,J,Ye).call(this,c(this,C)[0][this.routeIndex][1][s]);r!==void 0&&(e[s]=/\%/.test(r)?et(r):r)}return e},Ye=function(e){return c(this,C)[1]?c(this,C)[1][e]:e},z=new WeakMap,nt),Gt={Stringify:1},bt=async(e,t,s,r,n)=>{typeof e=="object"&&!(e instanceof String)&&(e instanceof Promise||(e=e.toString()),e instanceof Promise&&(e=await e));const a=e.callbacks;return a!=null&&a.length?(n?n[0]+=e:n=[e],Promise.all(a.map(i=>i({phase:t,buffer:n,context:r}))).then(i=>Promise.all(i.filter(Boolean).map(d=>bt(d,t,!1,r,n))).then(()=>n[0]))):Promise.resolve(e)},Kt="text/plain; charset=UTF-8",Je=(e,t)=>({"Content-Type":e,...t}),Re,Oe,q,pe,U,I,Te,me,ge,re,De,je,G,ue,at,Xt=(at=class{constructor(e,t){g(this,G);g(this,Re);g(this,Oe);m(this,"env",{});g(this,q);m(this,"finalized",!1);m(this,"error");g(this,pe);g(this,U);g(this,I);g(this,Te);g(this,me);g(this,ge);g(this,re);g(this,De);g(this,je);m(this,"render",(...e)=>(c(this,me)??p(this,me,t=>this.html(t)),c(this,me).call(this,...e)));m(this,"setLayout",e=>p(this,Te,e));m(this,"getLayout",()=>c(this,Te));m(this,"setRenderer",e=>{p(this,me,e)});m(this,"header",(e,t,s)=>{this.finalized&&p(this,I,new Response(c(this,I).body,c(this,I)));const r=c(this,I)?c(this,I).headers:c(this,re)??p(this,re,new Headers);t===void 0?r.delete(e):s!=null&&s.append?r.append(e,t):r.set(e,t)});m(this,"status",e=>{p(this,pe,e)});m(this,"set",(e,t)=>{c(this,q)??p(this,q,new Map),c(this,q).set(e,t)});m(this,"get",e=>c(this,q)?c(this,q).get(e):void 0);m(this,"newResponse",(...e)=>_(this,G,ue).call(this,...e));m(this,"body",(e,t,s)=>_(this,G,ue).call(this,e,t,s));m(this,"text",(e,t,s)=>!c(this,re)&&!c(this,pe)&&!t&&!s&&!this.finalized?new Response(e):_(this,G,ue).call(this,e,t,Je(Kt,s)));m(this,"json",(e,t,s)=>_(this,G,ue).call(this,JSON.stringify(e),t,Je("application/json",s)));m(this,"html",(e,t,s)=>{const r=n=>_(this,G,ue).call(this,n,t,Je("text/html; charset=UTF-8",s));return typeof e=="object"?bt(e,Gt.Stringify,!1,{}).then(r):r(e)});m(this,"redirect",(e,t)=>{const s=String(e);return this.header("Location",/[^\x00-\xFF]/.test(s)?encodeURI(s):s),this.newResponse(null,t??302)});m(this,"notFound",()=>(c(this,ge)??p(this,ge,()=>new Response),c(this,ge).call(this,this)));p(this,Re,e),t&&(p(this,U,t.executionCtx),this.env=t.env,p(this,ge,t.notFoundHandler),p(this,je,t.path),p(this,De,t.matchResult))}get req(){return c(this,Oe)??p(this,Oe,new mt(c(this,Re),c(this,je),c(this,De))),c(this,Oe)}get event(){if(c(this,U)&&"respondWith"in c(this,U))return c(this,U);throw Error("This context has no FetchEvent")}get executionCtx(){if(c(this,U))return c(this,U);throw Error("This context has no ExecutionContext")}get res(){return c(this,I)||p(this,I,new Response(null,{headers:c(this,re)??p(this,re,new Headers)}))}set res(e){if(c(this,I)&&e){e=new Response(e.body,e);for(const[t,s]of c(this,I).headers.entries())if(t!=="content-type")if(t==="set-cookie"){const r=c(this,I).headers.getSetCookie();e.headers.delete("set-cookie");for(const n of r)e.headers.append("set-cookie",n)}else e.headers.set(t,s)}p(this,I,e),this.finalized=!0}get var(){return c(this,q)?Object.fromEntries(c(this,q)):{}}},Re=new WeakMap,Oe=new WeakMap,q=new WeakMap,pe=new WeakMap,U=new WeakMap,I=new WeakMap,Te=new WeakMap,me=new WeakMap,ge=new WeakMap,re=new WeakMap,De=new WeakMap,je=new WeakMap,G=new WeakSet,ue=function(e,t,s){const r=c(this,I)?new Headers(c(this,I).headers):c(this,re)??new Headers;if(typeof t=="object"&&"headers"in t){const a=t.headers instanceof Headers?t.headers:new Headers(t.headers);for(const[o,i]of a)o.toLowerCase()==="set-cookie"?r.append(o,i):r.set(o,i)}if(s)for(const[a,o]of Object.entries(s))if(typeof o=="string")r.set(a,o);else{r.delete(a);for(const i of o)r.append(a,i)}const n=typeof t=="number"?t:(t==null?void 0:t.status)??c(this,pe);return new Response(e,{status:n,headers:r})},at),v="ALL",Qt="all",Zt=["get","post","put","delete","options","patch"],_t="Can not add a route since the matcher is already built.",yt=class extends Error{},es="__COMPOSED_HANDLER",ts=e=>e.text("404 Not Found",404),tt=(e,t)=>{if("getResponse"in e){const s=e.getResponse();return t.newResponse(s.body,s)}return console.error(e),t.text("Internal Server Error",500)},F,x,wt,B,te,Ce,Le,Ee,ss=(Ee=class{constructor(t={}){g(this,x);m(this,"get");m(this,"post");m(this,"put");m(this,"delete");m(this,"options");m(this,"patch");m(this,"all");m(this,"on");m(this,"use");m(this,"router");m(this,"getPath");m(this,"_basePath","/");g(this,F,"/");m(this,"routes",[]);g(this,B,ts);m(this,"errorHandler",tt);m(this,"onError",t=>(this.errorHandler=t,this));m(this,"notFound",t=>(p(this,B,t),this));m(this,"fetch",(t,...s)=>_(this,x,Le).call(this,t,s[1],s[0],t.method));m(this,"request",(t,s,r,n)=>t instanceof Request?this.fetch(s?new Request(t,s):t,r,n):(t=t.toString(),this.fetch(new Request(/^https?:\/\//.test(t)?t:`http://localhost${ce("/",t)}`,s),r,n)));m(this,"fire",()=>{addEventListener("fetch",t=>{t.respondWith(_(this,x,Le).call(this,t.request,t,void 0,t.request.method))})});[...Zt,Qt].forEach(a=>{this[a]=(o,...i)=>(typeof o=="string"?p(this,F,o):_(this,x,te).call(this,a,c(this,F),o),i.forEach(d=>{_(this,x,te).call(this,a,c(this,F),d)}),this)}),this.on=(a,o,...i)=>{for(const d of[o].flat()){p(this,F,d);for(const l of[a].flat())i.map(u=>{_(this,x,te).call(this,l.toUpperCase(),c(this,F),u)})}return this},this.use=(a,...o)=>(typeof a=="string"?p(this,F,a):(p(this,F,"*"),o.unshift(a)),o.forEach(i=>{_(this,x,te).call(this,v,c(this,F),i)}),this);const{strict:r,...n}=t;Object.assign(this,n),this.getPath=r??!0?t.getPath??ut:Yt}route(t,s){const r=this.basePath(t);return s.routes.map(n=>{var o;let a;s.errorHandler===tt?a=n.handler:(a=async(i,d)=>(await Ze([],s.errorHandler)(i,()=>n.handler(i,d))).res,a[es]=n.handler),_(o=r,x,te).call(o,n.method,n.path,a)}),this}basePath(t){const s=_(this,x,wt).call(this);return s._basePath=ce(this._basePath,t),s}mount(t,s,r){let n,a;r&&(typeof r=="function"?a=r:(a=r.optionHandler,r.replaceRequest===!1?n=d=>d:n=r.replaceRequest));const o=a?d=>{const l=a(d);return Array.isArray(l)?l:[l]}:d=>{let l;try{l=d.executionCtx}catch{}return[d.env,l]};n||(n=(()=>{const d=ce(this._basePath,t),l=d==="/"?0:d.length;return u=>{const f=new URL(u.url);return f.pathname=f.pathname.slice(l)||"/",new Request(f,u)}})());const i=async(d,l)=>{const u=await s(n(d.req.raw),...o(d));if(u)return u;await l()};return _(this,x,te).call(this,v,ce(t,"*"),i),this}},F=new WeakMap,x=new WeakSet,wt=function(){const t=new Ee({router:this.router,getPath:this.getPath});return t.errorHandler=this.errorHandler,p(t,B,c(this,B)),t.routes=this.routes,t},B=new WeakMap,te=function(t,s,r){t=t.toUpperCase(),s=ce(this._basePath,s);const n={basePath:this._basePath,path:s,method:t,handler:r};this.router.add(t,s,[r,n]),this.routes.push(n)},Ce=function(t,s){if(t instanceof Error)return this.errorHandler(t,s);throw t},Le=function(t,s,r,n){if(n==="HEAD")return(async()=>new Response(null,await _(this,x,Le).call(this,t,s,r,"GET")))();const a=this.getPath(t,{env:r}),o=this.router.match(n,a),i=new Xt(t,{path:a,matchResult:o,env:r,executionCtx:s,notFoundHandler:c(this,B)});if(o[0].length===1){let l;try{l=o[0][0][0][0](i,async()=>{i.res=await c(this,B).call(this,i)})}catch(u){return _(this,x,Ce).call(this,u,i)}return l instanceof Promise?l.then(u=>u||(i.finalized?i.res:c(this,B).call(this,i))).catch(u=>_(this,x,Ce).call(this,u,i)):l??c(this,B).call(this,i)}const d=Ze(o[0],this.errorHandler,c(this,B));return(async()=>{try{const l=await d(i);if(!l.finalized)throw new Error("Context is not finalized. Did you forget to return a Response object or `await next()`?");return l.res}catch(l){return _(this,x,Ce).call(this,l,i)}})()},Ee),vt=[];function rs(e,t){const s=this.buildAllMatchers(),r=((n,a)=>{const o=s[n]||s[v],i=o[2][a];if(i)return i;const d=a.match(o[0]);if(!d)return[[],vt];const l=d.indexOf("",1);return[o[1][l],d]});return this.match=r,r(e,t)}var Be="[^/]+",ve=".*",xe="(?:|/.*)",fe=Symbol(),ns=new Set(".\\+*[^]$()");function as(e,t){return e.length===1?t.length===1?e<t?-1:1:-1:t.length===1||e===ve||e===xe?1:t===ve||t===xe?-1:e===Be?1:t===Be?-1:e.length===t.length?e<t?-1:1:t.length-e.length}var ne,ae,H,de,os=(de=class{constructor(){g(this,ne);g(this,ae);g(this,H,Object.create(null))}insert(t,s,r,n,a){if(t.length===0){if(c(this,ne)!==void 0)throw fe;if(a)return;p(this,ne,s);return}const[o,...i]=t,d=o==="*"?i.length===0?["","",ve]:["","",Be]:o==="/*"?["","",xe]:o.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);let l;if(d){const u=d[1];let f=d[2]||Be;if(u&&d[2]&&(f===".*"||(f=f.replace(/^\((?!\?:)(?=[^)]+\)$)/,"(?:"),/\((?!\?:)/.test(f))))throw fe;if(l=c(this,H)[f],!l){if(Object.keys(c(this,H)).some(h=>h!==ve&&h!==xe))throw fe;if(a)return;l=c(this,H)[f]=new de,u!==""&&p(l,ae,n.varIndex++)}!a&&u!==""&&r.push([u,c(l,ae)])}else if(l=c(this,H)[o],!l){if(Object.keys(c(this,H)).some(u=>u.length>1&&u!==ve&&u!==xe))throw fe;if(a)return;l=c(this,H)[o]=new de}l.insert(i,s,r,n,a)}buildRegExpStr(){const s=Object.keys(c(this,H)).sort(as).map(r=>{const n=c(this,H)[r];return(typeof c(n,ae)=="number"?`(${r})@${c(n,ae)}`:ns.has(r)?`\\${r}`:r)+n.buildRegExpStr()});return typeof c(this,ne)=="number"&&s.unshift(`#${c(this,ne)}`),s.length===0?"":s.length===1?s[0]:"(?:"+s.join("|")+")"}},ne=new WeakMap,ae=new WeakMap,H=new WeakMap,de),He,Ie,ot,is=(ot=class{constructor(){g(this,He,{varIndex:0});g(this,Ie,new os)}insert(e,t,s){const r=[],n=[];for(let o=0;;){let i=!1;if(e=e.replace(/\{[^}]+\}/g,d=>{const l=`@\\${o}`;return n[o]=[l,d],o++,i=!0,l}),!i)break}const a=e.match(/(?::[^\/]+)|(?:\/\*$)|./g)||[];for(let o=n.length-1;o>=0;o--){const[i]=n[o];for(let d=a.length-1;d>=0;d--)if(a[d].indexOf(i)!==-1){a[d]=a[d].replace(i,n[o][1]);break}}return c(this,Ie).insert(a,t,r,c(this,He),s),r}buildRegExp(){let e=c(this,Ie).buildRegExpStr();if(e==="")return[/^$/,[],[]];let t=0;const s=[],r=[];return e=e.replace(/#(\d+)|@(\d+)|\.\*\$/g,(n,a,o)=>a!==void 0?(s[++t]=Number(a),"$()"):(o!==void 0&&(r[Number(o)]=++t),"")),[new RegExp(`^${e}`),s,r]}},He=new WeakMap,Ie=new WeakMap,ot),ds=[/^$/,[],Object.create(null)],Fe=Object.create(null);function xt(e){return Fe[e]??(Fe[e]=new RegExp(e==="*"?"":`^${e.replace(/\/\*$|([.\\+*[^\]$()])/g,(t,s)=>s?`\\${s}`:"(?:|/.*)")}$`))}function ls(){Fe=Object.create(null)}function cs(e){var l;const t=new is,s=[];if(e.length===0)return ds;const r=e.map(u=>[!/\*|\/:/.test(u[0]),...u]).sort(([u,f],[h,E])=>u?1:h?-1:f.length-E.length),n=Object.create(null);for(let u=0,f=-1,h=r.length;u<h;u++){const[E,w,N]=r[u];E?n[w]=[N.map(([O])=>[O,Object.create(null)]),vt]:f++;let b;try{b=t.insert(w,f,E)}catch(O){throw O===fe?new yt(w):O}E||(s[f]=N.map(([O,Y])=>{const Se=Object.create(null);for(Y-=1;Y>=0;Y--){const[Ne,M]=b[Y];Se[Ne]=M}return[O,Se]}))}const[a,o,i]=t.buildRegExp();for(let u=0,f=s.length;u<f;u++)for(let h=0,E=s[u].length;h<E;h++){const w=(l=s[u][h])==null?void 0:l[1];if(!w)continue;const N=Object.keys(w);for(let b=0,O=N.length;b<O;b++)w[N[b]]=i[w[N[b]]]}const d=[];for(const u in o)d[u]=s[o[u]];return[a,d,n]}function le(e,t){if(e){for(const s of Object.keys(e).sort((r,n)=>n.length-r.length))if(xt(s).test(t))return[...e[s]]}}var K,X,Me,Rt,it,us=(it=class{constructor(){g(this,Me);m(this,"name","RegExpRouter");g(this,K);g(this,X);m(this,"match",rs);p(this,K,{[v]:Object.create(null)}),p(this,X,{[v]:Object.create(null)})}add(e,t,s){var i;const r=c(this,K),n=c(this,X);if(!r||!n)throw new Error(_t);r[e]||[r,n].forEach(d=>{d[e]=Object.create(null),Object.keys(d[v]).forEach(l=>{d[e][l]=[...d[v][l]]})}),t==="/*"&&(t="*");const a=(t.match(/\/:/g)||[]).length;if(/\*$/.test(t)){const d=xt(t);e===v?Object.keys(r).forEach(l=>{var u;(u=r[l])[t]||(u[t]=le(r[l],t)||le(r[v],t)||[])}):(i=r[e])[t]||(i[t]=le(r[e],t)||le(r[v],t)||[]),Object.keys(r).forEach(l=>{(e===v||e===l)&&Object.keys(r[l]).forEach(u=>{d.test(u)&&r[l][u].push([s,a])})}),Object.keys(n).forEach(l=>{(e===v||e===l)&&Object.keys(n[l]).forEach(u=>d.test(u)&&n[l][u].push([s,a]))});return}const o=ft(t)||[t];for(let d=0,l=o.length;d<l;d++){const u=o[d];Object.keys(n).forEach(f=>{var h;(e===v||e===f)&&((h=n[f])[u]||(h[u]=[...le(r[f],u)||le(r[v],u)||[]]),n[f][u].push([s,a-l+d+1]))})}}buildAllMatchers(){const e=Object.create(null);return Object.keys(c(this,X)).concat(Object.keys(c(this,K))).forEach(t=>{e[t]||(e[t]=_(this,Me,Rt).call(this,t))}),p(this,K,p(this,X,void 0)),ls(),e}},K=new WeakMap,X=new WeakMap,Me=new WeakSet,Rt=function(e){const t=[];let s=e===v;return[c(this,K),c(this,X)].forEach(r=>{const n=r[e]?Object.keys(r[e]).map(a=>[a,r[e][a]]):[];n.length!==0?(s||(s=!0),t.push(...n)):e!==v&&t.push(...Object.keys(r[v]).map(a=>[a,r[v][a]]))}),s?cs(t):null},it),Q,W,dt,fs=(dt=class{constructor(e){m(this,"name","SmartRouter");g(this,Q,[]);g(this,W,[]);p(this,Q,e.routers)}add(e,t,s){if(!c(this,W))throw new Error(_t);c(this,W).push([e,t,s])}match(e,t){if(!c(this,W))throw new Error("Fatal error");const s=c(this,Q),r=c(this,W),n=s.length;let a=0,o;for(;a<n;a++){const i=s[a];try{for(let d=0,l=r.length;d<l;d++)i.add(...r[d]);o=i.match(e,t)}catch(d){if(d instanceof yt)continue;throw d}this.match=i.match.bind(i),p(this,Q,[i]),p(this,W,void 0);break}if(a===n)throw new Error("Fatal error");return this.name=`SmartRouter + ${this.activeRouter.name}`,o}get activeRouter(){if(c(this,W)||c(this,Q).length!==1)throw new Error("No active router has been determined yet.");return c(this,Q)[0]}},Q=new WeakMap,W=new WeakMap,dt),we=Object.create(null),Z,j,oe,be,D,$,se,_e,hs=(_e=class{constructor(t,s,r){g(this,$);g(this,Z);g(this,j);g(this,oe);g(this,be,0);g(this,D,we);if(p(this,j,r||Object.create(null)),p(this,Z,[]),t&&s){const n=Object.create(null);n[t]={handler:s,possibleKeys:[],score:0},p(this,Z,[n])}p(this,oe,[])}insert(t,s,r){p(this,be,++Qe(this,be)._);let n=this;const a=qt(s),o=[];for(let i=0,d=a.length;i<d;i++){const l=a[i],u=a[i+1],f=$t(l,u),h=Array.isArray(f)?f[0]:l;if(h in c(n,j)){n=c(n,j)[h],f&&o.push(f[1]);continue}c(n,j)[h]=new _e,f&&(c(n,oe).push(f),o.push(f[1])),n=c(n,j)[h]}return c(n,Z).push({[t]:{handler:r,possibleKeys:o.filter((i,d,l)=>l.indexOf(i)===d),score:c(this,be)}}),n}search(t,s){var d;const r=[];p(this,D,we);let a=[this];const o=ct(s),i=[];for(let l=0,u=o.length;l<u;l++){const f=o[l],h=l===u-1,E=[];for(let w=0,N=a.length;w<N;w++){const b=a[w],O=c(b,j)[f];O&&(p(O,D,c(b,D)),h?(c(O,j)["*"]&&r.push(..._(this,$,se).call(this,c(O,j)["*"],t,c(b,D))),r.push(..._(this,$,se).call(this,O,t,c(b,D)))):E.push(O));for(let Y=0,Se=c(b,oe).length;Y<Se;Y++){const Ne=c(b,oe)[Y],M=c(b,D)===we?{}:{...c(b,D)};if(Ne==="*"){const V=c(b,j)["*"];V&&(r.push(..._(this,$,se).call(this,V,t,c(b,D))),p(V,D,M),E.push(V));continue}const[Nt,Ke,ye]=Ne;if(!f&&!(ye instanceof RegExp))continue;const P=c(b,j)[Nt],At=o.slice(l).join("/");if(ye instanceof RegExp){const V=ye.exec(At);if(V){if(M[Ke]=V[0],r.push(..._(this,$,se).call(this,P,t,c(b,D),M)),Object.keys(c(P,j)).length){p(P,D,M);const Ue=((d=V[0].match(/\//))==null?void 0:d.length)??0;(i[Ue]||(i[Ue]=[])).push(P)}continue}}(ye===!0||ye.test(f))&&(M[Ke]=f,h?(r.push(..._(this,$,se).call(this,P,t,M,c(b,D))),c(P,j)["*"]&&r.push(..._(this,$,se).call(this,c(P,j)["*"],t,M,c(b,D)))):(p(P,D,M),E.push(P)))}}a=E.concat(i.shift()??[])}return r.length>1&&r.sort((l,u)=>l.score-u.score),[r.map(({handler:l,params:u})=>[l,u])]}},Z=new WeakMap,j=new WeakMap,oe=new WeakMap,be=new WeakMap,D=new WeakMap,$=new WeakSet,se=function(t,s,r,n){const a=[];for(let o=0,i=c(t,Z).length;o<i;o++){const d=c(t,Z)[o],l=d[s]||d[v],u={};if(l!==void 0&&(l.params=Object.create(null),a.push(l),r!==we||n&&n!==we))for(let f=0,h=l.possibleKeys.length;f<h;f++){const E=l.possibleKeys[f],w=u[l.score];l.params[E]=n!=null&&n[E]&&!w?n[E]:r[E]??(n==null?void 0:n[E]),u[l.score]=!0}}return a},_e),ie,lt,ps=(lt=class{constructor(){m(this,"name","TrieRouter");g(this,ie);p(this,ie,new hs)}add(e,t,s){const r=ft(t);if(r){for(let n=0,a=r.length;n<a;n++)c(this,ie).insert(e,r[n],s);return}c(this,ie).insert(e,t,s)}match(e,t){return c(this,ie).search(e,t)}},ie=new WeakMap,lt),k=class extends ss{constructor(e={}){super(e),this.router=e.router??new fs({routers:[new us,new ps]})}},ms=e=>{const s={...{origin:"*",allowMethods:["GET","HEAD","PUT","POST","DELETE","PATCH"],allowHeaders:[],exposeHeaders:[]},...e},r=(a=>typeof a=="string"?a==="*"?()=>a:o=>a===o?o:null:typeof a=="function"?a:o=>a.includes(o)?o:null)(s.origin),n=(a=>typeof a=="function"?a:Array.isArray(a)?()=>a:()=>[])(s.allowMethods);return async function(o,i){var u;function d(f,h){o.res.headers.set(f,h)}const l=await r(o.req.header("origin")||"",o);if(l&&d("Access-Control-Allow-Origin",l),s.credentials&&d("Access-Control-Allow-Credentials","true"),(u=s.exposeHeaders)!=null&&u.length&&d("Access-Control-Expose-Headers",s.exposeHeaders.join(",")),o.req.method==="OPTIONS"){s.origin!=="*"&&d("Vary","Origin"),s.maxAge!=null&&d("Access-Control-Max-Age",s.maxAge.toString());const f=await n(o.req.header("origin")||"",o);f.length&&d("Access-Control-Allow-Methods",f.join(","));let h=s.allowHeaders;if(!(h!=null&&h.length)){const E=o.req.header("Access-Control-Request-Headers");E&&(h=E.split(/\s*,\s*/))}return h!=null&&h.length&&(d("Access-Control-Allow-Headers",h.join(",")),o.res.headers.append("Vary","Access-Control-Request-Headers")),o.res.headers.delete("Content-Length"),o.res.headers.delete("Content-Type"),new Response(null,{headers:o.res.headers,status:204,statusText:"No Content"})}await i(),s.origin!=="*"&&o.header("Vary","Origin",{append:!0})}},gs=/^\s*(?:text\/(?!event-stream(?:[;\s]|$))[^;\s]+|application\/(?:javascript|json|xml|xml-dtd|ecmascript|dart|postscript|rtf|tar|toml|vnd\.dart|vnd\.ms-fontobject|vnd\.ms-opentype|wasm|x-httpd-php|x-javascript|x-ns-proxy-autoconfig|x-sh|x-tar|x-virtualbox-hdd|x-virtualbox-ova|x-virtualbox-ovf|x-virtualbox-vbox|x-virtualbox-vdi|x-virtualbox-vhd|x-virtualbox-vmdk|x-www-form-urlencoded)|font\/(?:otf|ttf)|image\/(?:bmp|vnd\.adobe\.photoshop|vnd\.microsoft\.icon|vnd\.ms-dds|x-icon|x-ms-bmp)|message\/rfc822|model\/gltf-binary|x-shader\/x-fragment|x-shader\/x-vertex|[^;\s]+?\+(?:json|text|xml|yaml))(?:[;\s]|$)/i,st=(e,t=bs)=>{const s=/\.([a-zA-Z0-9]+?)$/,r=e.match(s);if(!r)return;let n=t[r[1]];return n&&n.startsWith("text")&&(n+="; charset=utf-8"),n},Es={aac:"audio/aac",avi:"video/x-msvideo",avif:"image/avif",av1:"video/av1",bin:"application/octet-stream",bmp:"image/bmp",css:"text/css",csv:"text/csv",eot:"application/vnd.ms-fontobject",epub:"application/epub+zip",gif:"image/gif",gz:"application/gzip",htm:"text/html",html:"text/html",ico:"image/x-icon",ics:"text/calendar",jpeg:"image/jpeg",jpg:"image/jpeg",js:"text/javascript",json:"application/json",jsonld:"application/ld+json",map:"application/json",mid:"audio/x-midi",midi:"audio/x-midi",mjs:"text/javascript",mp3:"audio/mpeg",mp4:"video/mp4",mpeg:"video/mpeg",oga:"audio/ogg",ogv:"video/ogg",ogx:"application/ogg",opus:"audio/opus",otf:"font/otf",pdf:"application/pdf",png:"image/png",rtf:"application/rtf",svg:"image/svg+xml",tif:"image/tiff",tiff:"image/tiff",ts:"video/mp2t",ttf:"font/ttf",txt:"text/plain",wasm:"application/wasm",webm:"video/webm",weba:"audio/webm",webmanifest:"application/manifest+json",webp:"image/webp",woff:"font/woff",woff2:"font/woff2",xhtml:"application/xhtml+xml",xml:"application/xml",zip:"application/zip","3gp":"video/3gpp","3g2":"video/3gpp2",gltf:"model/gltf+json",glb:"model/gltf-binary"},bs=Es,_s=(...e)=>{let t=e.filter(n=>n!=="").join("/");t=t.replace(new RegExp("(?<=\\/)\\/+","g"),"");const s=t.split("/"),r=[];for(const n of s)n===".."&&r.length>0&&r.at(-1)!==".."?r.pop():n!=="."&&r.push(n);return r.join("/")||"."},Ot={br:".br",zstd:".zst",gzip:".gz"},ys=Object.keys(Ot),ws="index.html",vs=e=>{const t=e.root??"./",s=e.path,r=e.join??_s;return async(n,a)=>{var u,f,h,E;if(n.finalized)return a();let o;if(e.path)o=e.path;else try{if(o=decodeURIComponent(n.req.path),/(?:^|[\/\\])\.\.(?:$|[\/\\])/.test(o))throw new Error}catch{return await((u=e.onNotFound)==null?void 0:u.call(e,n.req.path,n)),a()}let i=r(t,!s&&e.rewriteRequestPath?e.rewriteRequestPath(o):o);e.isDir&&await e.isDir(i)&&(i=r(i,ws));const d=e.getContent;let l=await d(i,n);if(l instanceof Response)return n.newResponse(l.body,l);if(l){const w=e.mimes&&st(i,e.mimes)||st(i);if(n.header("Content-Type",w||"application/octet-stream"),e.precompressed&&(!w||gs.test(w))){const N=new Set((f=n.req.header("Accept-Encoding"))==null?void 0:f.split(",").map(b=>b.trim()));for(const b of ys){if(!N.has(b))continue;const O=await d(i+Ot[b],n);if(O){l=O,n.header("Content-Encoding",b),n.header("Vary","Accept-Encoding",{append:!0});break}}}return await((h=e.onFound)==null?void 0:h.call(e,i,n)),n.body(l)}await((E=e.onNotFound)==null?void 0:E.call(e,i,n)),await a()}},xs=async(e,t)=>{let s;t&&t.manifest?typeof t.manifest=="string"?s=JSON.parse(t.manifest):s=t.manifest:typeof __STATIC_CONTENT_MANIFEST=="string"?s=JSON.parse(__STATIC_CONTENT_MANIFEST):s=__STATIC_CONTENT_MANIFEST;let r;t&&t.namespace?r=t.namespace:r=__STATIC_CONTENT;const n=s[e]||e;if(!n)return null;const a=await r.get(n,{type:"stream"});return a||null},Rs=e=>async function(s,r){return vs({...e,getContent:async a=>xs(a,{manifest:e.manifest,namespace:e.namespace?e.namespace:s.env?s.env.__STATIC_CONTENT:void 0})})(s,r)},Os=e=>Rs(e);async function Ts(e){const t=new TextEncoder,s=crypto.randomUUID(),r=t.encode(e+s),n=await crypto.subtle.digest("SHA-256",r),o=Array.from(new Uint8Array(n)).map(i=>i.toString(16).padStart(2,"0")).join("");return`${s}:${o}`}async function Ds(e,t){const[s,r]=t.split(":");if(!s||!r)return!1;const a=new TextEncoder().encode(e+s),o=await crypto.subtle.digest("SHA-256",a);return Array.from(new Uint8Array(o)).map(l=>l.toString(16).padStart(2,"0")).join("")===r}async function Tt(e,t="demo-secret-key"){const s={alg:"HS256",typ:"JWT"},r=Math.floor(Date.now()/1e3)+1440*60,n={...e,exp:r},a=btoa(JSON.stringify(s)),o=btoa(JSON.stringify(n)),i=`${a}.${o}`,d=new TextEncoder,l=d.encode(t),u=await crypto.subtle.importKey("raw",l,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),f=await crypto.subtle.sign("HMAC",u,d.encode(i)),h=Array.from(new Uint8Array(f)),E=btoa(String.fromCharCode(...h)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"");return`${a}.${o}.${E}`}async function js(e,t="demo-secret-key"){try{const[s,r,n]=e.split(".");if(!s||!r||!n)return null;const a=`${s}.${r}`,o=new TextEncoder,i=o.encode(t),d=await crypto.subtle.importKey("raw",i,{name:"HMAC",hash:"SHA-256"},!1,["verify"]),l=Uint8Array.from(atob(n.replace(/-/g,"+").replace(/_/g,"/")),h=>h.charCodeAt(0));if(!await crypto.subtle.verify("HMAC",d,l,o.encode(a)))return null;const f=JSON.parse(atob(r));return f.exp<Math.floor(Date.now()/1e3)?null:f}catch{return null}}function Is(e){return!e||!e.startsWith("Bearer ")?null:e.substring(7)}async function Dt(e,t){return await e.prepare("SELECT * FROM users WHERE email = ? AND is_active = 1").bind(t).first()||null}async function jt(e,t){return await e.prepare("SELECT * FROM users WHERE id = ? AND is_active = 1").bind(t).first()||null}async function Ss(e,t,s,r,n,a=null){return(await e.prepare("INSERT INTO users (email, password_hash, role, full_name, student_id) VALUES (?, ?, ?, ?, ?)").bind(t,s,r,n,a).run()).meta.last_row_id}async function It(e){return(await e.prepare("SELECT * FROM cohorts WHERE is_active = 1 ORDER BY year DESC").all()).results||[]}async function Ns(e,t){return await e.prepare("SELECT * FROM cohorts WHERE id = ?").bind(t).first()||null}async function As(e,t){return await e.prepare(`
    SELECT e.*, c.name as cohort_name, c.year
    FROM enrollments e
    JOIN cohorts c ON e.cohort_id = c.id
    WHERE e.student_id = ? AND e.status = 'active' AND c.is_active = 1
    LIMIT 1
  `).bind(t).first()||null}async function Cs(e,t,s){await e.prepare("INSERT INTO enrollments (student_id, cohort_id, status) VALUES (?, ?, ?)").bind(t,s,"active").run()}async function ze(e){return(await e.prepare("SELECT * FROM lessons WHERE is_published = 1 ORDER BY order_index, lesson_number").all()).results||[]}async function Ls(e,t){return await e.prepare("SELECT * FROM lessons WHERE id = ?").bind(t).first()||null}async function Fs(e,t){return(await e.prepare(`
    SELECT a.*, l.title as lesson_title, l.lesson_number
    FROM assignments a
    LEFT JOIN lessons l ON a.lesson_id = l.id
    WHERE a.cohort_id = ?
    ORDER BY a.due_date ASC
  `).bind(t).all()).results||[]}async function Bs(e,t,s){const r=await e.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present
    FROM attendance
    WHERE student_id = ? AND cohort_id = ?
  `).bind(t,s).first();return!r||r.total===0?0:Math.round(r.present/r.total*100)}async function Hs(e,t){return await e.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM progress
    WHERE student_id = ?
  `).bind(t).first()||{total:0,completed:0}}async function Ms(e,t){const s=await e.prepare('SELECT COUNT(*) as count FROM enrollments WHERE cohort_id = ? AND status = "active"').bind(t).first(),r=await e.prepare(`
    SELECT AVG(rate) as avg_rate FROM (
      SELECT 
        student_id,
        (SUM(CASE WHEN status = 'present' THEN 1.0 ELSE 0 END) / COUNT(*)) * 100 as rate
      FROM attendance
      WHERE cohort_id = ?
      GROUP BY student_id
    )
  `).bind(t).first();return{totalStudents:(s==null?void 0:s.count)||0,averageAttendance:Math.round((r==null?void 0:r.avg_rate)||0)}}const ke=new k;ke.post("/login",async e=>{try{const{email:t,password:s}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Email and password are required"},400);const r=await Dt(e.env.DB,t);if(!r)return e.json({success:!1,error:"Invalid email or password"},401);if(!await Ds(s,r.password_hash))return e.json({success:!1,error:"Invalid email or password"},401);await e.env.DB.prepare('UPDATE users SET last_login = DATETIME("now") WHERE id = ?').bind(r.id).run();const a=await Tt({userId:r.id,email:r.email,role:r.role});return e.json({success:!0,data:{token:a,user:{id:r.id,email:r.email,role:r.role,fullName:r.full_name,studentId:r.student_id}}})}catch(t){return console.error("Login error:",t),e.json({success:!1,error:"Login failed"},500)}});ke.post("/register",async e=>{try{const{email:t,password:s,fullName:r,studentId:n}=await e.req.json();if(!t||!s||!r)return e.json({success:!1,error:"Email, password, and full name are required"},400);if(await Dt(e.env.DB,t))return e.json({success:!1,error:"Email already registered"},409);const o=await Ts(s),i=await Ss(e.env.DB,t,o,"student",r,n||null),d=await It(e.env.DB);d.length>0&&await Cs(e.env.DB,i,d[0].id);const l=await Tt({userId:i,email:t,role:"student"});return e.json({success:!0,data:{token:l,user:{id:i,email:t,role:"student",fullName:r,studentId:n}},message:"Registration successful"})}catch(t){return console.error("Registration error:",t),e.json({success:!1,error:"Registration failed"},500)}});ke.get("/me",async e=>{try{return e.req.header("Authorization")?e.json({success:!0,data:{message:"Auth middleware will handle this"}}):e.json({success:!1,error:"Not authenticated"},401)}catch{return e.json({success:!1,error:"Failed to get user info"},500)}});const Pe=new k;Pe.get("/",async e=>{try{const t=await ze(e.env.DB),s=t.reduce((r,n)=>{const a=n.module||"Other";return r[a]||(r[a]=[]),r[a].push(n),r},{});return e.json({success:!0,data:{lessons:t,groupedByModule:s,totalLessons:t.length}})}catch(t){return console.error("Get lessons error:",t),e.json({success:!1,error:"Failed to fetch lessons"},500)}});Pe.get("/:id",async e=>{try{const t=parseInt(e.req.param("id"));if(isNaN(t))return e.json({success:!1,error:"Invalid lesson ID"},400);const s=await Ls(e.env.DB,t);if(!s)return e.json({success:!1,error:"Lesson not found"},404);const r=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE lesson_id = ?").bind(t).all();return e.json({success:!0,data:{lesson:s,materials:r.results||[]}})}catch(t){return console.error("Get lesson error:",t),e.json({success:!1,error:"Failed to fetch lesson"},500)}});Pe.post("/:id/progress",async e=>{try{const t=parseInt(e.req.param("id")),{status:s}=await e.req.json();return e.json({success:!0,message:"Progress updated"})}catch(t){return console.error("Update progress error:",t),e.json({success:!1,error:"Failed to update progress"},500)}});const Ge=new k;Ge.get("/student/:userId",async e=>{try{const t=parseInt(e.req.param("userId")),s=await jt(e.env.DB,t);if(!s||s.role!=="student")return e.json({success:!1,error:"Student not found"},404);const r=await As(e.env.DB,t),n=r?await Ns(e.env.DB,r.cohort_id):null,a=await ze(e.env.DB),o=await Hs(e.env.DB,t),i=n?await Bs(e.env.DB,t,n.id):0,l=(n?await Fs(e.env.DB,n.id):[]).filter(h=>h.due_date&&new Date(h.due_date)>new Date).slice(0,5),u=await e.env.DB.prepare(`
      SELECT f.*, u.full_name as from_user_name
      FROM feedback f
      JOIN users u ON f.from_user_id = u.id
      WHERE f.to_user_id = ?
      ORDER BY f.created_at DESC
      LIMIT 5
    `).bind(t).all(),f={user:{id:s.id,email:s.email,role:s.role,full_name:s.full_name,student_id:s.student_id,profile_picture:s.profile_picture,created_at:s.created_at,last_login:s.last_login,is_active:s.is_active,password_hash:""},cohort:n,totalLessons:a.length,completedLessons:o.completed,attendanceRate:i,upcomingAssignments:l,recentFeedback:u.results||[]};return e.json({success:!0,data:f})}catch(t){return console.error("Student dashboard error:",t),e.json({success:!1,error:"Failed to load student dashboard"},500)}});Ge.get("/professor/:userId",async e=>{try{const t=parseInt(e.req.param("userId")),s=await jt(e.env.DB,t);if(!s||s.role!=="professor"&&s.role!=="admin")return e.json({success:!1,error:"Professor not found"},404);const n=(await It(e.env.DB))[0]||null,a=n?await Ms(e.env.DB,n.id):{totalStudents:0,averageAttendance:0},o=await ze(e.env.DB),i=n?await e.env.DB.prepare(`
      SELECT COUNT(*) as count
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = ? AND s.status = 'submitted' AND s.grade IS NULL
    `).bind(n.id).first():null,d=n?await e.env.DB.prepare(`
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
    `).bind(n.id).all():null,l={user:{id:s.id,email:s.email,role:s.role,full_name:s.full_name,student_id:s.student_id,profile_picture:s.profile_picture,created_at:s.created_at,last_login:s.last_login,is_active:s.is_active,password_hash:""},activeCohort:n,totalStudents:a.totalStudents,averageAttendance:a.averageAttendance,lessonsCompleted:0,totalLessons:o.length,pendingSubmissions:(i==null?void 0:i.count)||0,recentActivity:(d==null?void 0:d.results)||[]};return e.json({success:!0,data:l})}catch(t){return console.error("Professor dashboard error:",t),e.json({success:!1,error:"Failed to load professor dashboard"},500)}});async function y(e,t){const s=e.req.header("Authorization"),r=Is(s);if(!r)return e.json({success:!1,error:"No authentication token provided"},401);const n=await js(r);if(!n)return e.json({success:!1,error:"Invalid or expired token"},401);e.set("user",n),await t()}function ks(...e){return async(t,s)=>{const r=t.get("user");if(!r||!e.includes(r.role))return t.json({success:!1,error:`Access denied. Required role: ${e.join(" or ")}`},403);await s()}}const T=ks("professor","admin"),R=new k;R.use("/*",y);R.use("/*",T);R.get("/lessons",async e=>{try{const t=await e.env.DB.prepare("SELECT * FROM lessons ORDER BY order_index, lesson_number").all();return e.json({success:!0,data:{lessons:t.results||[]}})}catch(t){return console.error("Get lessons error:",t),e.json({success:!1,error:"Failed to fetch lessons"},500)}});R.post("/lessons",async e=>{try{const{lesson_number:t,title:s,description:r,content_html:n,module:a,order_index:o,is_published:i}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Lesson number and title are required"},400);const d=await e.env.DB.prepare(`
      INSERT INTO lessons (lesson_number, title, description, content_html, module, order_index, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(t,s,r||null,n||null,a||null,o||null,i?1:0).run();return e.json({success:!0,data:{id:d.meta.last_row_id},message:"Lesson created successfully"})}catch(t){return console.error("Create lesson error:",t),e.json({success:!1,error:"Failed to create lesson"},500)}});R.put("/lessons/:id",async e=>{try{const t=parseInt(e.req.param("id")),{lesson_number:s,title:r,description:n,content_html:a,module:o,order_index:i,is_published:d}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE lessons 
      SET lesson_number = ?, title = ?, description = ?, content_html = ?, 
          module = ?, order_index = ?, is_published = ?, updated_at = DATETIME('now')
      WHERE id = ?
    `).bind(s,r,n,a,o,i,d?1:0,t).run(),e.json({success:!0,message:"Lesson updated successfully"})}catch(t){return console.error("Update lesson error:",t),e.json({success:!1,error:"Failed to update lesson"},500)}});R.delete("/lessons/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare("DELETE FROM lessons WHERE id = ?").bind(t).run(),e.json({success:!0,message:"Lesson deleted successfully"})}catch(t){return console.error("Delete lesson error:",t),e.json({success:!1,error:"Failed to delete lesson"},500)}});R.get("/assignments",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT a.*, l.title as lesson_title, c.name as cohort_name
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      ORDER BY a.created_at DESC
    `).all();return e.json({success:!0,data:{assignments:t.results||[]}})}catch(t){return console.error("Get assignments error:",t),e.json({success:!1,error:"Failed to fetch assignments"},500)}});R.post("/assignments",async e=>{try{const{cohort_id:t,lesson_id:s,title:r,description:n,type:a,due_date:o,total_points:i}=await e.req.json(),d=e.get("user");if(!t||!r||!a)return e.json({success:!1,error:"Cohort, title, and type are required"},400);const l=await e.env.DB.prepare(`
      INSERT INTO assignments (cohort_id, lesson_id, title, description, type, due_date, total_points, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(t,s||null,r,n||null,a,o||null,i||100,d.userId).run();return e.json({success:!0,data:{id:l.meta.last_row_id},message:"Assignment created successfully"})}catch(t){return console.error("Create assignment error:",t),e.json({success:!1,error:"Failed to create assignment"},500)}});R.put("/assignments/:id",async e=>{try{const t=parseInt(e.req.param("id")),{cohort_id:s,lesson_id:r,title:n,description:a,type:o,due_date:i,total_points:d}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE assignments 
      SET cohort_id = ?, lesson_id = ?, title = ?, description = ?, type = ?, 
          due_date = ?, total_points = ?, updated_at = DATETIME('now')
      WHERE id = ?
    `).bind(s,r,n,a,o,i,d,t).run(),e.json({success:!0,message:"Assignment updated successfully"})}catch(t){return console.error("Update assignment error:",t),e.json({success:!1,error:"Failed to update assignment"},500)}});R.delete("/assignments/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare("DELETE FROM assignments WHERE id = ?").bind(t).run(),e.json({success:!0,message:"Assignment deleted successfully"})}catch(t){return console.error("Delete assignment error:",t),e.json({success:!1,error:"Failed to delete assignment"},500)}});R.get("/students",async e=>{try{const t=await e.env.DB.prepare(`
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
    `).all();return e.json({success:!0,data:{students:t.results||[]}})}catch(t){return console.error("Get students error:",t),e.json({success:!1,error:"Failed to fetch students"},500)}});R.post("/students",async e=>{try{const{email:t,full_name:s,student_id:r,cohort_id:n,password:a}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Email and full name are required"},400);if(await e.env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(t).first())return e.json({success:!1,error:"Email already exists"},409);const i=a||"changeme123",l=new TextEncoder().encode(i+"default-salt"),u=await crypto.subtle.digest("SHA-256",l),E=`default-salt:${Array.from(new Uint8Array(u)).map(b=>b.toString(16).padStart(2,"0")).join("")}`,N=(await e.env.DB.prepare(`
      INSERT INTO users (email, password_hash, role, full_name, student_id)
      VALUES (?, ?, 'student', ?, ?)
    `).bind(t,E,s,r||null).run()).meta.last_row_id;return n&&await e.env.DB.prepare(`
        INSERT INTO enrollments (student_id, cohort_id, status)
        VALUES (?, ?, 'active')
      `).bind(N,n).run(),e.json({success:!0,data:{id:N},message:`Student added successfully. Default password: ${i}`})}catch(t){return console.error("Add student error:",t),e.json({success:!1,error:"Failed to add student"},500)}});R.put("/students/:id",async e=>{try{const t=parseInt(e.req.param("id")),{full_name:s,student_id:r,email:n,is_active:a}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE users 
      SET full_name = ?, student_id = ?, email = ?, is_active = ?
      WHERE id = ? AND role = 'student'
    `).bind(s,r,n,a?1:0,t).run(),e.json({success:!0,message:"Student updated successfully"})}catch(t){return console.error("Update student error:",t),e.json({success:!1,error:"Failed to update student"},500)}});R.delete("/students/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare(`
      UPDATE users SET is_active = 0 WHERE id = ? AND role = 'student'
    `).bind(t).run(),await e.env.DB.prepare(`
      UPDATE enrollments SET status = 'withdrawn' WHERE student_id = ?
    `).bind(t).run(),e.json({success:!0,message:"Student deactivated successfully"})}catch(t){return console.error("Delete student error:",t),e.json({success:!1,error:"Failed to deactivate student"},500)}});R.post("/students/:id/enroll",async e=>{try{const t=parseInt(e.req.param("id")),{cohort_id:s}=await e.req.json();return s?(await e.env.DB.prepare("SELECT id FROM enrollments WHERE student_id = ? AND cohort_id = ?").bind(t,s).first()?await e.env.DB.prepare("UPDATE enrollments SET status = ? WHERE student_id = ? AND cohort_id = ?").bind("active",t,s).run():await e.env.DB.prepare("INSERT INTO enrollments (student_id, cohort_id, status) VALUES (?, ?, ?)").bind(t,s,"active").run(),e.json({success:!0,message:"Student enrolled successfully"})):e.json({success:!1,error:"Cohort ID is required"},400)}catch(t){return console.error("Enroll student error:",t),e.json({success:!1,error:"Failed to enroll student"},500)}});R.get("/cohorts",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT 
        c.*,
        COUNT(DISTINCT e.student_id) as student_count
      FROM cohorts c
      LEFT JOIN enrollments e ON c.id = e.cohort_id AND e.status = 'active'
      GROUP BY c.id
      ORDER BY c.year DESC
    `).all();return e.json({success:!0,data:{cohorts:t.results||[]}})}catch(t){return console.error("Get cohorts error:",t),e.json({success:!1,error:"Failed to fetch cohorts"},500)}});R.post("/cohorts",async e=>{try{const{name:t,year:s,start_date:r,end_date:n,is_active:a}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Name and year are required"},400);const o=await e.env.DB.prepare(`
      INSERT INTO cohorts (name, year, start_date, end_date, is_active)
      VALUES (?, ?, ?, ?, ?)
    `).bind(t,s,r||null,n||null,a?1:0).run();return e.json({success:!0,data:{id:o.meta.last_row_id},message:"Cohort created successfully"})}catch(t){return console.error("Create cohort error:",t),e.json({success:!1,error:"Failed to create cohort"},500)}});R.put("/cohorts/:id",async e=>{try{const t=parseInt(e.req.param("id")),{name:s,year:r,start_date:n,end_date:a,is_active:o}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE cohorts 
      SET name = ?, year = ?, start_date = ?, end_date = ?, is_active = ?
      WHERE id = ?
    `).bind(s,r,n,a,o?1:0,t).run(),e.json({success:!0,message:"Cohort updated successfully"})}catch(t){return console.error("Update cohort error:",t),e.json({success:!1,error:"Failed to update cohort"},500)}});const ee=new k;ee.use("/*",y);ee.use("/*",T);ee.post("/upload",async e=>{try{const t=await e.req.formData(),s=t.get("file"),r=t.get("lesson_id"),n=t.get("is_downloadable")==="true";if(!s)return e.json({success:!1,error:"No file provided"},400);const a=Date.now(),o=Math.random().toString(36).substring(7),i=s.name.split(".").pop(),d=`lessons/${r||"general"}/${a}-${o}.${i}`,l=await s.arrayBuffer();await e.env.R2.put(d,l,{httpMetadata:{contentType:s.type||"application/octet-stream"},customMetadata:{originalName:s.name,uploadedAt:new Date().toISOString()}});const u=await e.env.DB.prepare(`
      INSERT INTO lesson_materials (lesson_id, file_name, file_type, file_size, r2_key, is_downloadable)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(r?parseInt(r):null,s.name,s.type,s.size,d,n?1:0).run();return e.json({success:!0,data:{id:u.meta.last_row_id,file_name:s.name,r2_key:d,file_size:s.size},message:"File uploaded successfully"})}catch(t){return console.error("Upload error:",t),e.json({success:!1,error:"Failed to upload file"},500)}});ee.get("/lesson/:lessonId",async e=>{try{const t=parseInt(e.req.param("lessonId")),s=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE lesson_id = ? ORDER BY uploaded_at DESC").bind(t).all();return e.json({success:!0,data:{files:s.results||[]}})}catch(t){return console.error("Get files error:",t),e.json({success:!1,error:"Failed to fetch files"},500)}});ee.get("/all",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT lm.*, l.title as lesson_title, l.lesson_number
      FROM lesson_materials lm
      LEFT JOIN lessons l ON lm.lesson_id = l.id
      ORDER BY lm.uploaded_at DESC
    `).all();return e.json({success:!0,data:{files:t.results||[]}})}catch(t){return console.error("Get all files error:",t),e.json({success:!1,error:"Failed to fetch files"},500)}});ee.delete("/:id",async e=>{try{const t=parseInt(e.req.param("id")),s=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE id = ?").bind(t).first();return s?(await e.env.R2.delete(s.r2_key),await e.env.DB.prepare("DELETE FROM lesson_materials WHERE id = ?").bind(t).run(),e.json({success:!0,message:"File deleted successfully"})):e.json({success:!1,error:"File not found"},404)}catch(t){return console.error("Delete file error:",t),e.json({success:!1,error:"Failed to delete file"},500)}});ee.put("/:id",async e=>{try{const t=parseInt(e.req.param("id")),{is_downloadable:s,file_name:r}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE lesson_materials 
      SET is_downloadable = ?, file_name = ?
      WHERE id = ?
    `).bind(s?1:0,r,t).run(),e.json({success:!0,message:"File updated successfully"})}catch(t){return console.error("Update file error:",t),e.json({success:!1,error:"Failed to update file"},500)}});const qe=new k;qe.get("/download/:id",async e=>{var t;try{const s=parseInt(e.req.param("id")),r=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE id = ?").bind(s).first();if(!r)return e.json({success:!1,error:"File not found"},404);if(!r.is_downloadable)return e.json({success:!1,error:"File is not downloadable"},403);const n=await e.env.R2.get(r.r2_key);if(!n)return e.json({success:!1,error:"File not found in storage"},404);const a=new Headers;return a.set("Content-Type",r.file_type||"application/octet-stream"),a.set("Content-Disposition",`attachment; filename="${r.file_name}"`),a.set("Content-Length",((t=r.file_size)==null?void 0:t.toString())||"0"),new Response(n.body,{headers:a})}catch(s){return console.error("Download error:",s),e.json({success:!1,error:"Failed to download file"},500)}});qe.get("/view/:id",async e=>{try{const t=parseInt(e.req.param("id")),s=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE id = ?").bind(t).first();if(!s)return e.json({success:!1,error:"File not found"},404);const r=await e.env.R2.get(s.r2_key);if(!r)return e.json({success:!1,error:"File not found in storage"},404);const n=new Headers;return n.set("Content-Type",s.file_type||"application/octet-stream"),n.set("Content-Disposition",`inline; filename="${s.file_name}"`),new Response(r.body,{headers:n})}catch(t){return console.error("View error:",t),e.json({success:!1,error:"Failed to view file"},500)}});qe.get("/lesson/:lessonId",async e=>{try{const t=parseInt(e.req.param("lessonId")),s=await e.env.DB.prepare(`
      SELECT id, lesson_id, file_name, file_type, file_size, is_downloadable, uploaded_at
      FROM lesson_materials 
      WHERE lesson_id = ? AND is_downloadable = 1
      ORDER BY uploaded_at DESC
    `).bind(t).all();return e.json({success:!0,data:{files:s.results||[]}})}catch(t){return console.error("Get lesson files error:",t),e.json({success:!1,error:"Failed to fetch files"},500)}});const A=new k;A.post("/checkin",y,async e=>{try{const{lessonId:t,sessionCode:s}=await e.req.json(),r=e.get("user");if(r.role!=="student")return e.json({success:!1,error:"Only students can check in"},403);const{env:n}=e,a=await n.DB.prepare(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = ? AND status = 'active'
      LIMIT 1
    `).bind(r.userId).first();if(!a)return e.json({success:!1,error:"You are not enrolled in any cohort"},400);let o=t;if(s){const l=await n.DB.prepare(`
        SELECT * FROM attendance_sessions 
        WHERE session_code = ? AND expires_at > datetime('now')
      `).bind(s).first();if(!l)return e.json({success:!1,error:"Invalid or expired session code"},400);o=o||l.lesson_id}if(!o)return e.json({success:!1,error:"Lesson ID is required"},400);if(await n.DB.prepare(`
      SELECT id FROM attendance 
      WHERE student_id = ? AND lesson_id = ? AND attendance_date = date('now')
    `).bind(r.userId,o).first())return e.json({success:!1,error:"You have already checked in for this lesson today"},400);const d=await n.DB.prepare(`
      INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, check_in_time)
      VALUES (?, ?, ?, date('now'), 'present', time('now'))
    `).bind(r.userId,a.cohort_id,o).run();return e.json({success:!0,message:"Check-in successful!",data:{attendanceId:d.meta.last_row_id}})}catch(t){return e.json({success:!1,error:t.message||"Check-in failed"},500)}});A.get("/student/:studentId",y,async e=>{try{const t=parseInt(e.req.param("studentId")),s=e.get("user");if(s.role==="student"&&s.userId!==t)return e.json({success:!1,error:"Access denied"},403);const{env:r}=e,n=await r.DB.prepare(`
      SELECT 
        a.*,
        l.title as lesson_title,
        l.lesson_number,
        c.name as cohort_name
      FROM attendance a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      WHERE a.student_id = ?
      ORDER BY a.attendance_date DESC, a.lesson_id
    `).bind(t).all();return e.json({success:!0,data:n.results})}catch(t){return e.json({success:!1,error:t.message},500)}});A.post("/session",y,T,async e=>{try{const{lessonId:t,duration:s}=await e.req.json(),r=e.get("user"),{env:n}=e,a=Math.floor(1e5+Math.random()*9e5).toString(),o=s||30,i=await n.DB.prepare(`
      INSERT INTO attendance_sessions (lesson_id, session_code, created_by, expires_at)
      VALUES (?, ?, ?, datetime('now', '+' || ? || ' minutes'))
    `).bind(t,a,r.userId,o).run();return e.json({success:!0,data:{sessionId:i.meta.last_row_id,sessionCode:a,lessonId:t,expiresIn:o}})}catch(t){return e.json({success:!1,error:t.message},500)}});A.get("/sessions",y,T,async e=>{try{const{env:t}=e,s=await t.DB.prepare(`
      SELECT 
        s.*,
        l.title as lesson_title,
        l.lesson_number,
        u.full_name as created_by_name
      FROM attendance_sessions s
      LEFT JOIN lessons l ON s.lesson_id = l.id
      LEFT JOIN users u ON s.created_by = u.id
      WHERE s.expires_at > datetime('now')
      ORDER BY s.created_at DESC
    `).all();return e.json({success:!0,data:s.results})}catch(t){return e.json({success:!1,error:t.message},500)}});A.post("/record",y,T,async e=>{try{const{studentId:t,lessonId:s,cohortId:r,status:n,notes:a}=await e.req.json(),o=e.get("user"),{env:i}=e,d=await i.DB.prepare(`
      SELECT id FROM attendance 
      WHERE student_id = ? AND lesson_id = ? AND attendance_date = date('now')
    `).bind(t,s).first();if(d)return await i.DB.prepare(`
        UPDATE attendance 
        SET status = ?, notes = ?, recorded_by = ?
        WHERE id = ?
      `).bind(n,a||null,o.userId,d.id).run(),e.json({success:!0,message:"Attendance updated",data:{attendanceId:d.id}});const l=await i.DB.prepare(`
      INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, notes, recorded_by)
      VALUES (?, ?, ?, date('now'), ?, ?, ?)
    `).bind(t,r,s,n,a||null,o.userId).run();return e.json({success:!0,message:"Attendance recorded",data:{attendanceId:l.meta.last_row_id}})}catch(t){return e.json({success:!1,error:t.message},500)}});A.post("/record-bulk",y,T,async e=>{try{const{lessonId:t,cohortId:s,attendanceRecords:r}=await e.req.json(),n=e.get("user"),{env:a}=e,o=[];for(const i of r){const d=await a.DB.prepare(`
        SELECT id FROM attendance 
        WHERE student_id = ? AND lesson_id = ? AND attendance_date = date('now')
      `).bind(i.studentId,t).first();if(d)await a.DB.prepare(`
          UPDATE attendance 
          SET status = ?, notes = ?, recorded_by = ?
          WHERE id = ?
        `).bind(i.status,i.notes||null,n.userId,d.id).run(),o.push({studentId:i.studentId,attendanceId:d.id,action:"updated"});else{const l=await a.DB.prepare(`
          INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, notes, recorded_by)
          VALUES (?, ?, ?, date('now'), ?, ?, ?)
        `).bind(i.studentId,s,t,i.status,i.notes||null,n.userId).run();o.push({studentId:i.studentId,attendanceId:l.meta.last_row_id,action:"created"})}}return e.json({success:!0,message:`${o.length} attendance records processed`,data:o})}catch(t){return e.json({success:!1,error:t.message},500)}});A.get("/lesson/:lessonId",y,T,async e=>{try{const t=parseInt(e.req.param("lessonId")),s=e.req.query("cohortId"),{env:r}=e;let n=`
      SELECT 
        a.*,
        u.full_name,
        u.student_id,
        u.email
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      WHERE a.lesson_id = ?
    `;const a=[t];s&&(n+=" AND a.cohort_id = ?",a.push(parseInt(s))),n+=" ORDER BY u.full_name";const o=await r.DB.prepare(n).bind(...a).all();return e.json({success:!0,data:o.results})}catch(t){return e.json({success:!1,error:t.message},500)}});A.get("/cohort/:cohortId",y,T,async e=>{try{const t=parseInt(e.req.param("cohortId")),{env:s}=e,r=await s.DB.prepare(`
      SELECT 
        a.*,
        u.full_name,
        u.student_id,
        u.email,
        l.title as lesson_title,
        l.lesson_number
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.cohort_id = ?
      ORDER BY a.attendance_date DESC, l.lesson_number, u.full_name
    `).bind(t).all();return e.json({success:!0,data:r.results})}catch(t){return e.json({success:!1,error:t.message},500)}});A.get("/summary/:cohortId",y,T,async e=>{try{const t=parseInt(e.req.param("cohortId")),{env:s}=e,r=await s.DB.prepare(`
      SELECT 
        u.id as student_id,
        u.full_name,
        u.student_id,
        u.email,
        COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present_count,
        COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent_count,
        COUNT(CASE WHEN a.status = 'late' THEN 1 END) as late_count,
        COUNT(CASE WHEN a.status = 'excused' THEN 1 END) as excused_count,
        COUNT(a.id) as total_records,
        ROUND(
          CAST(COUNT(CASE WHEN a.status = 'present' THEN 1 END) AS FLOAT) / 
          NULLIF(COUNT(a.id), 0) * 100, 
          2
        ) as attendance_rate
      FROM users u
      INNER JOIN enrollments e ON u.id = e.student_id
      LEFT JOIN attendance a ON u.id = a.student_id AND a.cohort_id = ?
      WHERE e.cohort_id = ? AND e.status = 'active' AND u.role = 'student'
      GROUP BY u.id, u.full_name, u.student_id, u.email
      ORDER BY u.full_name
    `).bind(t,t).all();return e.json({success:!0,data:r.results})}catch(t){return e.json({success:!1,error:t.message},500)}});A.put("/:id",y,T,async e=>{try{const t=parseInt(e.req.param("id")),{status:s,notes:r}=await e.req.json(),n=e.get("user"),{env:a}=e;return await a.DB.prepare(`
      UPDATE attendance 
      SET status = ?, notes = ?, recorded_by = ?
      WHERE id = ?
    `).bind(s,r||null,n.userId,t).run(),e.json({success:!0,message:"Attendance updated"})}catch(t){return e.json({success:!1,error:t.message},500)}});A.delete("/:id",y,T,async e=>{try{const t=parseInt(e.req.param("id")),{env:s}=e;return await s.DB.prepare("DELETE FROM attendance WHERE id = ?").bind(t).run(),e.json({success:!0,message:"Attendance record deleted"})}catch(t){return e.json({success:!1,error:t.message},500)}});A.get("/export/:cohortId",y,T,async e=>{try{const t=parseInt(e.req.param("cohortId")),{env:s}=e,r=await s.DB.prepare(`
      SELECT 
        u.student_id,
        u.full_name,
        u.email,
        l.lesson_number,
        l.title as lesson_title,
        a.attendance_date,
        a.status,
        a.check_in_time,
        a.notes
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.cohort_id = ?
      ORDER BY u.full_name, l.lesson_number, a.attendance_date
    `).bind(t).all();return e.json({success:!0,data:r.results})}catch(t){return e.json({success:!1,error:t.message},500)}});const L=new k;L.get("/admin",y,T,async e=>{var t;try{const{env:s}=e,r=await s.DB.prepare(`
      SELECT id FROM cohorts WHERE is_active = 1 LIMIT 1
    `).first();if(!r)return e.json({success:!1,error:"No active cohort found"},400);const a=(t=(await s.DB.prepare(`
      SELECT a.*, 
             u.full_name as created_by_name,
             l.title as lesson_title,
             COUNT(DISTINCT s.id) as submission_count,
             COUNT(DISTINCT CASE WHEN s.status = 'graded' THEN s.id END) as graded_count
      FROM assignments a
      LEFT JOIN users u ON a.created_by = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id
      WHERE a.cohort_id = ?
      GROUP BY a.id
      ORDER BY a.due_date DESC
    `).bind(r.id).all()).results)==null?void 0:t.map(o=>({...o,use_ai_grading:o.ai_grading_enabled,auto_grade:o.ai_grading_mode==="auto",ai_rubric:o.ai_grading_prompt}));return e.json({success:!0,data:a})}catch(s){return console.error("Get assignments error:",s),e.json({success:!1,error:"Failed to fetch assignments"},500)}});L.get("/cohort/:cohortId",y,T,async e=>{try{const{cohortId:t}=e.req.param(),{env:s}=e,r=await s.DB.prepare(`
      SELECT a.*, 
             u.full_name as created_by_name,
             l.title as lesson_title,
             COUNT(DISTINCT s.id) as submission_count,
             COUNT(DISTINCT CASE WHEN s.status = 'graded' THEN s.id END) as graded_count
      FROM assignments a
      LEFT JOIN users u ON a.created_by = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id
      WHERE a.cohort_id = ?
      GROUP BY a.id
      ORDER BY a.due_date DESC
    `).bind(t).all();return e.json({success:!0,data:r.results})}catch(t){return console.error("Get assignments error:",t),e.json({success:!1,error:"Failed to fetch assignments"},500)}});L.post("/",y,T,async e=>{try{const t=e.get("user"),{env:s}=e,r=await e.req.json(),n=await s.DB.prepare(`
      SELECT id FROM cohorts WHERE is_active = 1 LIMIT 1
    `).first();if(!n)return e.json({success:!1,error:"No active cohort found"},400);const a=await s.DB.prepare(`
      INSERT INTO assignments (
        cohort_id, lesson_id, title, description, type, due_date, total_points,
        ai_grading_enabled, ai_grading_mode, ai_grading_prompt, rubric_json,
        require_professor_review, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(n.id,r.lesson_id||null,r.title,r.description||null,r.type,r.due_date,r.total_points||100,r.use_ai_grading?1:0,r.auto_grade?"auto":"assisted",r.ai_rubric||null,null,r.auto_grade?0:1,t.userId).run();return e.json({success:!0,data:{assignmentId:a.meta.last_row_id}})}catch(t){return console.error("Create assignment error:",t),e.json({success:!1,error:"Failed to create assignment"},500)}});L.put("/:id",y,T,async e=>{try{const{id:t}=e.req.param(),{env:s}=e,r=await e.req.json();return await s.DB.prepare(`
      UPDATE assignments 
      SET title = ?, description = ?, type = ?, due_date = ?, total_points = ?,
          ai_grading_enabled = ?, ai_grading_mode = ?, ai_grading_prompt = ?,
          rubric_json = ?, require_professor_review = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).bind(r.title,r.description,r.type,r.dueDate,r.totalPoints,r.aiGradingEnabled?1:0,r.aiGradingMode,r.aiGradingPrompt,r.rubric?JSON.stringify(r.rubric):null,r.requireProfessorReview?1:0,t).run(),e.json({success:!0})}catch(t){return console.error("Update assignment error:",t),e.json({success:!1,error:"Failed to update assignment"},500)}});L.delete("/:id",y,T,async e=>{try{const{id:t}=e.req.param(),{env:s}=e;return await s.DB.prepare("DELETE FROM assignments WHERE id = ?").bind(t).run(),e.json({success:!0})}catch(t){return console.error("Delete assignment error:",t),e.json({success:!1,error:"Failed to delete assignment"},500)}});L.get("/:id/submissions",y,T,async e=>{try{const{id:t}=e.req.param(),{env:s}=e,r=await s.DB.prepare(`
      SELECT s.*,
             u.student_id, u.full_name, u.email,
             grader.full_name as graded_by_name
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      LEFT JOIN users grader ON s.graded_by = grader.id
      WHERE s.assignment_id = ?
      ORDER BY s.submitted_at DESC
    `).bind(t).all();for(const n of r.results){const a=await s.DB.prepare(`
        SELECT * FROM submission_files WHERE submission_id = ?
      `).bind(n.id).all();n.files=a.results}return e.json({success:!0,data:r.results})}catch(t){return console.error("Get submissions error:",t),e.json({success:!1,error:"Failed to fetch submissions"},500)}});L.get("/student",y,async e=>{try{const t=e.get("user"),{env:s}=e;if(t.role!=="student")return e.json({success:!1,error:"Only students can access this"},403);const r=await s.DB.prepare(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = ? AND status = 'active'
      LIMIT 1
    `).bind(t.userId).first();if(!r)return e.json({success:!0,data:[]});const n=await s.DB.prepare(`
      SELECT a.*,
             l.title as lesson_title,
             s.id as submission_id,
             s.status as submission_status,
             s.submitted_at,
             s.final_grade as grade,
             s.ai_grade,
             s.feedback,
             s.professor_comments
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = ?
      WHERE a.cohort_id = ?
      ORDER BY a.due_date ASC
    `).bind(t.userId,r.cohort_id).all();return e.json({success:!0,data:n.results})}catch(t){return console.error("Get student assignments error:",t),e.json({success:!1,error:"Failed to fetch assignments"},500)}});L.get("/my-assignments",y,async e=>{try{const t=e.get("user"),{env:s}=e;if(t.role!=="student")return e.json({success:!1,error:"Only students can access this"},403);const r=await s.DB.prepare(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = ? AND status = 'active'
      LIMIT 1
    `).bind(t.userId).first();if(!r)return e.json({success:!0,data:[]});const n=await s.DB.prepare(`
      SELECT a.*,
             l.title as lesson_title,
             s.id as submission_id,
             s.status as submission_status,
             s.submitted_at,
             s.final_grade,
             s.ai_grade,
             s.feedback,
             s.professor_comments
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = ?
      WHERE a.cohort_id = ?
      ORDER BY a.due_date ASC
    `).bind(t.userId,r.cohort_id).all();return e.json({success:!0,data:n.results})}catch(t){return console.error("Get my assignments error:",t),e.json({success:!1,error:"Failed to fetch assignments"},500)}});L.post("/:id/submit",y,async e=>{try{const t=e.get("user"),{id:s}=e.req.param(),{env:r}=e;if(t.role!=="student")return e.json({success:!1,error:"Only students can submit"},403);const n=await e.req.json(),a=await r.DB.prepare(`
      SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?
    `).bind(s,t.userId).first();let o;if(a?(await r.DB.prepare(`
        UPDATE submissions
        SET submission_text = ?, status = 'submitted', submitted_at = datetime('now')
        WHERE id = ?
      `).bind(n.submissionText||null,a.id).run(),o=a.id):o=(await r.DB.prepare(`
        INSERT INTO submissions (assignment_id, student_id, submission_text, status, submitted_at)
        VALUES (?, ?, ?, 'submitted', datetime('now'))
      `).bind(s,t.userId,n.submissionText||null).run()).meta.last_row_id,n.files&&n.files.length>0)for(const i of n.files)await r.DB.prepare(`
          INSERT INTO submission_files (submission_id, file_name, file_type, file_size, r2_key)
          VALUES (?, ?, ?, ?, ?)
        `).bind(o,i.fileName,i.fileType,i.fileSize,i.r2Key).run();return e.json({success:!0,data:{submissionId:o}})}catch(t){return console.error("Submit assignment error:",t),e.json({success:!1,error:"Failed to submit assignment"},500)}});L.get("/:id/my-submission",y,async e=>{try{const t=e.get("user"),{id:s}=e.req.param(),{env:r}=e;if(t.role!=="student")return e.json({success:!1,error:"Only students can access this"},403);const n=await r.DB.prepare(`
      SELECT s.*, a.title as assignment_title, a.total_points
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE s.assignment_id = ? AND s.student_id = ?
    `).bind(s,t.userId).first();if(!n)return e.json({success:!0,data:null});const a=await r.DB.prepare(`
      SELECT * FROM submission_files WHERE submission_id = ?
    `).bind(n.id).all();if(n.files=a.results,n.ai_feedback)try{n.ai_feedback=JSON.parse(n.ai_feedback)}catch{}return e.json({success:!0,data:n})}catch(t){return console.error("Get my submission error:",t),e.json({success:!1,error:"Failed to fetch submission"},500)}});L.post("/submit",y,async e=>{try{const t=e.get("user"),{env:s}=e;if(t.role!=="student")return e.json({success:!1,error:"Only students can submit"},403);const r=await e.req.formData(),n=r.get("assignment_id"),a=r.get("submission_text")||null,o=r.getAll("files");if(!n)return e.json({success:!1,error:"Assignment ID is required"},400);if(!o||o.length===0)return e.json({success:!1,error:"At least one file is required"},400);if(!await s.DB.prepare(`
      SELECT id FROM assignments WHERE id = ?
    `).bind(n).first())return e.json({success:!1,error:"Assignment not found"},404);const d=await s.DB.prepare(`
      SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?
    `).bind(n,t.userId).first();let l;d?(await s.DB.prepare(`
        UPDATE submissions
        SET submission_text = ?, status = 'submitted', submitted_at = datetime('now')
        WHERE id = ?
      `).bind(a,d.id).run(),l=d.id,await s.DB.prepare(`
        DELETE FROM submission_files WHERE submission_id = ?
      `).bind(l).run()):l=(await s.DB.prepare(`
        INSERT INTO submissions (assignment_id, student_id, submission_text, status, submitted_at)
        VALUES (?, ?, ?, 'submitted', datetime('now'))
      `).bind(n,t.userId,a).run()).meta.last_row_id;for(const u of o){if(!(u instanceof File))continue;const f=Date.now(),h=Math.random().toString(36).substring(7),E=u.name.split(".").pop(),w=`submissions/${l}/${f}-${h}.${E}`;await s.R2.put(w,u.stream(),{httpMetadata:{contentType:u.type}}),await s.DB.prepare(`
        INSERT INTO submission_files (submission_id, file_name, file_type, file_size, r2_key)
        VALUES (?, ?, ?, ?, ?)
      `).bind(l,u.name,u.type,u.size,w).run()}return e.json({success:!0,data:{submissionId:l,filesUploaded:o.length}})}catch(t){return console.error("Submit assignment error:",t),e.json({success:!1,error:"Failed to submit assignment"},500)}});const S=new k;S.use("/api/*",ms());S.use("/static/*",Os({root:"./public"}));S.route("/api/auth",ke);S.route("/api/lessons",Pe);S.route("/api/dashboard",Ge);S.route("/api/admin",R);S.route("/api/admin/files",ee);S.route("/api/files",qe);S.route("/api/attendance",A);S.route("/api/assignments",L);S.get("/api/health",e=>e.json({success:!0,message:"Finance Course LMS API is running",timestamp:new Date().toISOString()}));S.get("/admin",e=>e.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin Panel - Finance Course LMS</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <link href="/static/lesson-viewer.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"><\/script>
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
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="attendance">
                        <i class="fas fa-clipboard-check mr-2"></i>Attendance
                    </button>
                </div>
            </div>
            
            <!-- Content Panels -->
            <div id="lessons-panel" class="tab-content"></div>
            <div id="assignments-panel" class="tab-content hidden"></div>
            <div id="students-panel" class="tab-content hidden"></div>
            <div id="cohorts-panel" class="tab-content hidden"></div>
            <div id="attendance-panel" class="tab-content hidden"></div>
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
  `));S.get("/",e=>e.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Finance Course LMS - Advanced Derivatives & AI</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <link href="/static/lesson-viewer.css" rel="stylesheet">
        <script src="https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js"><\/script>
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
  `));S.get("/checkin",e=>{const t=e.req.query("code");return e.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Check-in - Finance Course LMS</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    </head>
    <body class="bg-gradient-to-br from-indigo-500 to-purple-600 min-h-screen flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
            <div class="text-center mb-8">
                <i class="fas fa-qrcode text-6xl text-indigo-600 mb-4"></i>
                <h1 class="text-3xl font-bold text-gray-800 mb-2">Attendance Check-in</h1>
                <p class="text-gray-600">Finance Course LMS</p>
            </div>
            
            <div id="checkin-form">
                ${t?`
                <div class="mb-6 p-4 bg-indigo-50 rounded-lg text-center">
                    <p class="text-sm text-gray-600 mb-2">Session Code:</p>
                    <p class="text-2xl font-bold text-indigo-600">${t}</p>
                </div>
                `:""}
                
                <div id="message" class="hidden mb-4 p-4 rounded-lg"></div>
                
                <form id="login-checkin-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input type="email" id="checkin-email" required 
                               class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                               placeholder="your.email@cityu.edu.hk">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
                        <input type="password" id="checkin-password" required 
                               class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                               placeholder="Your password">
                    </div>
                    <button type="submit" class="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700">
                        <i class="fas fa-check-circle mr-2"></i>Check In
                    </button>
                </form>
                
                <div class="mt-6 text-center">
                    <a href="/" class="text-sm text-indigo-600 hover:text-indigo-800">
                        <i class="fas fa-arrow-left mr-1"></i>Back to Dashboard
                    </a>
                </div>
            </div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"><\/script>
        <script>
          const code = '${t||""}';
          
          document.getElementById('login-checkin-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('checkin-email').value;
            const password = document.getElementById('checkin-password').value;
            const messageDiv = document.getElementById('message');
            
            try {
              // Login first
              const loginResponse = await axios.post('/api/auth/login', { email, password });
              
              if (!loginResponse.data.success) {
                throw new Error(loginResponse.data.error || 'Login failed');
              }
              
              const token = loginResponse.data.data.token;
              
              // Check in
              const checkinResponse = await axios.post('/api/attendance/checkin',
                { code: code },
                { headers: { Authorization: \`Bearer \${token}\` }}
              );
              
              if (checkinResponse.data.success) {
                messageDiv.className = 'block mb-4 p-4 rounded-lg bg-green-50 border border-green-200';
                messageDiv.innerHTML = \`
                  <div class="flex items-center text-green-700">
                    <i class="fas fa-check-circle text-2xl mr-3"></i>
                    <div>
                      <p class="font-semibold">Check-in Successful!</p>
                      <p class="text-sm">Your attendance has been recorded.</p>
                    </div>
                  </div>
                \`;
                document.getElementById('login-checkin-form').style.display = 'none';
                
                // Redirect after 3 seconds
                setTimeout(() => { window.location.href = '/'; }, 3000);
              } else {
                throw new Error(checkinResponse.data.error || 'Check-in failed');
              }
            } catch (error) {
              console.error('Check-in error:', error);
              messageDiv.className = 'block mb-4 p-4 rounded-lg bg-red-50 border border-red-200';
              messageDiv.innerHTML = \`
                <div class="flex items-center text-red-700">
                  <i class="fas fa-exclamation-circle text-2xl mr-3"></i>
                  <div>
                    <p class="font-semibold">Check-in Failed</p>
                    <p class="text-sm">\${error.response?.data?.error || error.message}</p>
                  </div>
                </div>
              \`;
            }
          });
        <\/script>
    </body>
    </html>
  `)});const rt=new k,Ps=Object.assign({"/src/index.tsx":S});let St=!1;for(const[,e]of Object.entries(Ps))e&&(rt.all("*",t=>{let s;try{s=t.executionCtx}catch{}return e.fetch(t.req.raw,t.env,s)}),rt.notFound(t=>{let s;try{s=t.executionCtx}catch{}return e.fetch(t.req.raw,t.env,s)}),St=!0);if(!St)throw new Error("Can't import modules from ['/src/index.ts','/src/index.tsx','/app/server.ts']");export{rt as default};
