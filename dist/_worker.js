var Nt=Object.defineProperty;var Ke=e=>{throw TypeError(e)};var Ct=(e,t,s)=>t in e?Nt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:s}):e[t]=s;var p=(e,t,s)=>Ct(e,typeof t!="symbol"?t+"":t,s),Ue=(e,t,s)=>t.has(e)||Ke("Cannot "+s);var c=(e,t,s)=>(Ue(e,t,"read from private field"),s?s.call(e):t.get(e)),g=(e,t,s)=>t.has(e)?Ke("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,s),h=(e,t,s,r)=>(Ue(e,t,"write to private field"),r?r.call(e,s):t.set(e,s),s),y=(e,t,s)=>(Ue(e,t,"access private method"),s);var Xe=(e,t,s,r)=>({set _(n){h(e,t,n,s)},get _(){return c(e,t,r)}});var Qe=(e,t,s)=>(r,n)=>{let a=-1;return o(0);async function o(i){if(i<=a)throw new Error("next() called multiple times");a=i;let l,d=!1,u;if(e[i]?(u=e[i][0][0],r.req.routeIndex=i):u=i===e.length&&n||void 0,u)try{l=await u(r,()=>o(i+1))}catch(f){if(f instanceof Error&&t)r.error=f,l=await t(f,r),d=!0;else throw f}else r.finalized===!1&&s&&(l=await s(r));return l&&(r.finalized===!1||d)&&(r.res=l),r}},Lt=Symbol(),Ft=async(e,t=Object.create(null))=>{const{all:s=!1,dot:r=!1}=t,a=(e instanceof pt?e.raw.headers:e.headers).get("Content-Type");return a!=null&&a.startsWith("multipart/form-data")||a!=null&&a.startsWith("application/x-www-form-urlencoded")?Ht(e,{all:s,dot:r}):{}};async function Ht(e,t){const s=await e.formData();return s?Bt(s,t):{}}function Bt(e,t){const s=Object.create(null);return e.forEach((r,n)=>{t.all||n.endsWith("[]")?Mt(s,n,r):s[n]=r}),t.dot&&Object.entries(s).forEach(([r,n])=>{r.includes(".")&&(kt(s,r,n),delete s[r])}),s}var Mt=(e,t,s)=>{e[t]!==void 0?Array.isArray(e[t])?e[t].push(s):e[t]=[e[t],s]:t.endsWith("[]")?e[t]=[s]:e[t]=s},kt=(e,t,s)=>{let r=e;const n=t.split(".");n.forEach((a,o)=>{o===n.length-1?r[a]=s:((!r[a]||typeof r[a]!="object"||Array.isArray(r[a])||r[a]instanceof File)&&(r[a]=Object.create(null)),r=r[a])})},dt=e=>{const t=e.split("/");return t[0]===""&&t.shift(),t},Pt=e=>{const{groups:t,path:s}=qt(e),r=dt(s);return Ut(r,t)},qt=e=>{const t=[];return e=e.replace(/\{[^}]+\}/g,(s,r)=>{const n=`@${r}`;return t.push([n,s]),n}),{groups:t,path:e}},Ut=(e,t)=>{for(let s=t.length-1;s>=0;s--){const[r]=t[s];for(let n=e.length-1;n>=0;n--)if(e[n].includes(r)){e[n]=e[n].replace(r,t[s][1]);break}}return e},Ae={},Wt=(e,t)=>{if(e==="*")return"*";const s=e.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);if(s){const r=`${e}#${t}`;return Ae[r]||(s[2]?Ae[r]=t&&t[0]!==":"&&t[0]!=="*"?[r,s[1],new RegExp(`^${s[2]}(?=/${t})`)]:[e,s[1],new RegExp(`^${s[2]}$`)]:Ae[r]=[e,s[1],!0]),Ae[r]}return null},Ye=(e,t)=>{try{return t(e)}catch{return e.replace(/(?:%[0-9A-Fa-f]{2})+/g,s=>{try{return t(s)}catch{return s}})}},$t=e=>Ye(e,decodeURI),ct=e=>{const t=e.url,s=t.indexOf("/",t.indexOf(":")+4);let r=s;for(;r<t.length;r++){const n=t.charCodeAt(r);if(n===37){const a=t.indexOf("?",r),o=t.slice(s,a===-1?void 0:a);return $t(o.includes("%25")?o.replace(/%25/g,"%2525"):o)}else if(n===63)break}return t.slice(s,r)},Jt=e=>{const t=ct(e);return t.length>1&&t.at(-1)==="/"?t.slice(0,-1):t},de=(e,t,...s)=>(s.length&&(t=de(t,...s)),`${(e==null?void 0:e[0])==="/"?"":"/"}${e}${t==="/"?"":`${(e==null?void 0:e.at(-1))==="/"?"":"/"}${(t==null?void 0:t[0])==="/"?t.slice(1):t}`}`),ut=e=>{if(e.charCodeAt(e.length-1)!==63||!e.includes(":"))return null;const t=e.split("/"),s=[];let r="";return t.forEach(n=>{if(n!==""&&!/\:/.test(n))r+="/"+n;else if(/\:/.test(n))if(/\?/.test(n)){s.length===0&&r===""?s.push("/"):s.push(r);const a=n.replace("?","");r+="/"+a,s.push(r)}else r+="/"+n}),s.filter((n,a,o)=>o.indexOf(n)===a)},We=e=>/[%+]/.test(e)?(e.indexOf("+")!==-1&&(e=e.replace(/\+/g," ")),e.indexOf("%")!==-1?Ye(e,ht):e):e,ft=(e,t,s)=>{let r;if(!s&&t&&!/[%+]/.test(t)){let o=e.indexOf("?",8);if(o===-1)return;for(e.startsWith(t,o+1)||(o=e.indexOf(`&${t}`,o+1));o!==-1;){const i=e.charCodeAt(o+t.length+1);if(i===61){const l=o+t.length+2,d=e.indexOf("&",l);return We(e.slice(l,d===-1?void 0:d))}else if(i==38||isNaN(i))return"";o=e.indexOf(`&${t}`,o+1)}if(r=/[%+]/.test(e),!r)return}const n={};r??(r=/[%+]/.test(e));let a=e.indexOf("?",8);for(;a!==-1;){const o=e.indexOf("&",a+1);let i=e.indexOf("=",a);i>o&&o!==-1&&(i=-1);let l=e.slice(a+1,i===-1?o===-1?void 0:o:i);if(r&&(l=We(l)),a=o,l==="")continue;let d;i===-1?d="":(d=e.slice(i+1,o===-1?void 0:o),r&&(d=We(d))),s?(n[l]&&Array.isArray(n[l])||(n[l]=[]),n[l].push(d)):n[l]??(n[l]=d)}return t?n[t]:n},Yt=ft,zt=(e,t)=>ft(e,t,!0),ht=decodeURIComponent,Ze=e=>Ye(e,ht),fe,N,W,mt,gt,Je,z,rt,pt=(rt=class{constructor(e,t="/",s=[[]]){g(this,W);p(this,"raw");g(this,fe);g(this,N);p(this,"routeIndex",0);p(this,"path");p(this,"bodyCache",{});g(this,z,e=>{const{bodyCache:t,raw:s}=this,r=t[e];if(r)return r;const n=Object.keys(t)[0];return n?t[n].then(a=>(n==="json"&&(a=JSON.stringify(a)),new Response(a)[e]())):t[e]=s[e]()});this.raw=e,this.path=t,h(this,N,s),h(this,fe,{})}param(e){return e?y(this,W,mt).call(this,e):y(this,W,gt).call(this)}query(e){return Yt(this.url,e)}queries(e){return zt(this.url,e)}header(e){if(e)return this.raw.headers.get(e)??void 0;const t={};return this.raw.headers.forEach((s,r)=>{t[r]=s}),t}async parseBody(e){var t;return(t=this.bodyCache).parsedBody??(t.parsedBody=await Ft(this,e))}json(){return c(this,z).call(this,"text").then(e=>JSON.parse(e))}text(){return c(this,z).call(this,"text")}arrayBuffer(){return c(this,z).call(this,"arrayBuffer")}blob(){return c(this,z).call(this,"blob")}formData(){return c(this,z).call(this,"formData")}addValidatedData(e,t){c(this,fe)[e]=t}valid(e){return c(this,fe)[e]}get url(){return this.raw.url}get method(){return this.raw.method}get[Lt](){return c(this,N)}get matchedRoutes(){return c(this,N)[0].map(([[,e]])=>e)}get routePath(){return c(this,N)[0].map(([[,e]])=>e)[this.routeIndex].path}},fe=new WeakMap,N=new WeakMap,W=new WeakSet,mt=function(e){const t=c(this,N)[0][this.routeIndex][1][e],s=y(this,W,Je).call(this,t);return s&&/\%/.test(s)?Ze(s):s},gt=function(){const e={},t=Object.keys(c(this,N)[0][this.routeIndex][1]);for(const s of t){const r=y(this,W,Je).call(this,c(this,N)[0][this.routeIndex][1][s]);r!==void 0&&(e[s]=/\%/.test(r)?Ze(r):r)}return e},Je=function(e){return c(this,N)[1]?c(this,N)[1][e]:e},z=new WeakMap,rt),Vt={Stringify:1},Et=async(e,t,s,r,n)=>{typeof e=="object"&&!(e instanceof String)&&(e instanceof Promise||(e=e.toString()),e instanceof Promise&&(e=await e));const a=e.callbacks;return a!=null&&a.length?(n?n[0]+=e:n=[e],Promise.all(a.map(i=>i({phase:t,buffer:n,context:r}))).then(i=>Promise.all(i.filter(Boolean).map(l=>Et(l,t,!1,r,n))).then(()=>n[0]))):Promise.resolve(e)},Gt="text/plain; charset=UTF-8",$e=(e,t)=>({"Content-Type":e,...t}),xe,Re,k,he,P,O,je,pe,me,se,De,Oe,V,ce,nt,Kt=(nt=class{constructor(e,t){g(this,V);g(this,xe);g(this,Re);p(this,"env",{});g(this,k);p(this,"finalized",!1);p(this,"error");g(this,he);g(this,P);g(this,O);g(this,je);g(this,pe);g(this,me);g(this,se);g(this,De);g(this,Oe);p(this,"render",(...e)=>(c(this,pe)??h(this,pe,t=>this.html(t)),c(this,pe).call(this,...e)));p(this,"setLayout",e=>h(this,je,e));p(this,"getLayout",()=>c(this,je));p(this,"setRenderer",e=>{h(this,pe,e)});p(this,"header",(e,t,s)=>{this.finalized&&h(this,O,new Response(c(this,O).body,c(this,O)));const r=c(this,O)?c(this,O).headers:c(this,se)??h(this,se,new Headers);t===void 0?r.delete(e):s!=null&&s.append?r.append(e,t):r.set(e,t)});p(this,"status",e=>{h(this,he,e)});p(this,"set",(e,t)=>{c(this,k)??h(this,k,new Map),c(this,k).set(e,t)});p(this,"get",e=>c(this,k)?c(this,k).get(e):void 0);p(this,"newResponse",(...e)=>y(this,V,ce).call(this,...e));p(this,"body",(e,t,s)=>y(this,V,ce).call(this,e,t,s));p(this,"text",(e,t,s)=>!c(this,se)&&!c(this,he)&&!t&&!s&&!this.finalized?new Response(e):y(this,V,ce).call(this,e,t,$e(Gt,s)));p(this,"json",(e,t,s)=>y(this,V,ce).call(this,JSON.stringify(e),t,$e("application/json",s)));p(this,"html",(e,t,s)=>{const r=n=>y(this,V,ce).call(this,n,t,$e("text/html; charset=UTF-8",s));return typeof e=="object"?Et(e,Vt.Stringify,!1,{}).then(r):r(e)});p(this,"redirect",(e,t)=>{const s=String(e);return this.header("Location",/[^\x00-\xFF]/.test(s)?encodeURI(s):s),this.newResponse(null,t??302)});p(this,"notFound",()=>(c(this,me)??h(this,me,()=>new Response),c(this,me).call(this,this)));h(this,xe,e),t&&(h(this,P,t.executionCtx),this.env=t.env,h(this,me,t.notFoundHandler),h(this,Oe,t.path),h(this,De,t.matchResult))}get req(){return c(this,Re)??h(this,Re,new pt(c(this,xe),c(this,Oe),c(this,De))),c(this,Re)}get event(){if(c(this,P)&&"respondWith"in c(this,P))return c(this,P);throw Error("This context has no FetchEvent")}get executionCtx(){if(c(this,P))return c(this,P);throw Error("This context has no ExecutionContext")}get res(){return c(this,O)||h(this,O,new Response(null,{headers:c(this,se)??h(this,se,new Headers)}))}set res(e){if(c(this,O)&&e){e=new Response(e.body,e);for(const[t,s]of c(this,O).headers.entries())if(t!=="content-type")if(t==="set-cookie"){const r=c(this,O).headers.getSetCookie();e.headers.delete("set-cookie");for(const n of r)e.headers.append("set-cookie",n)}else e.headers.set(t,s)}h(this,O,e),this.finalized=!0}get var(){return c(this,k)?Object.fromEntries(c(this,k)):{}}},xe=new WeakMap,Re=new WeakMap,k=new WeakMap,he=new WeakMap,P=new WeakMap,O=new WeakMap,je=new WeakMap,pe=new WeakMap,me=new WeakMap,se=new WeakMap,De=new WeakMap,Oe=new WeakMap,V=new WeakSet,ce=function(e,t,s){const r=c(this,O)?new Headers(c(this,O).headers):c(this,se)??new Headers;if(typeof t=="object"&&"headers"in t){const a=t.headers instanceof Headers?t.headers:new Headers(t.headers);for(const[o,i]of a)o.toLowerCase()==="set-cookie"?r.append(o,i):r.set(o,i)}if(s)for(const[a,o]of Object.entries(s))if(typeof o=="string")r.set(a,o);else{r.delete(a);for(const i of o)r.append(a,i)}const n=typeof t=="number"?t:(t==null?void 0:t.status)??c(this,he);return new Response(e,{status:n,headers:r})},nt),v="ALL",Xt="all",Qt=["get","post","put","delete","options","patch"],yt="Can not add a route since the matcher is already built.",bt=class extends Error{},Zt="__COMPOSED_HANDLER",es=e=>e.text("404 Not Found",404),et=(e,t)=>{if("getResponse"in e){const s=e.getResponse();return t.newResponse(s.body,s)}return console.error(e),t.text("Internal Server Error",500)},L,_,wt,F,ee,Ne,Ce,ge,ts=(ge=class{constructor(t={}){g(this,_);p(this,"get");p(this,"post");p(this,"put");p(this,"delete");p(this,"options");p(this,"patch");p(this,"all");p(this,"on");p(this,"use");p(this,"router");p(this,"getPath");p(this,"_basePath","/");g(this,L,"/");p(this,"routes",[]);g(this,F,es);p(this,"errorHandler",et);p(this,"onError",t=>(this.errorHandler=t,this));p(this,"notFound",t=>(h(this,F,t),this));p(this,"fetch",(t,...s)=>y(this,_,Ce).call(this,t,s[1],s[0],t.method));p(this,"request",(t,s,r,n)=>t instanceof Request?this.fetch(s?new Request(t,s):t,r,n):(t=t.toString(),this.fetch(new Request(/^https?:\/\//.test(t)?t:`http://localhost${de("/",t)}`,s),r,n)));p(this,"fire",()=>{addEventListener("fetch",t=>{t.respondWith(y(this,_,Ce).call(this,t.request,t,void 0,t.request.method))})});[...Qt,Xt].forEach(a=>{this[a]=(o,...i)=>(typeof o=="string"?h(this,L,o):y(this,_,ee).call(this,a,c(this,L),o),i.forEach(l=>{y(this,_,ee).call(this,a,c(this,L),l)}),this)}),this.on=(a,o,...i)=>{for(const l of[o].flat()){h(this,L,l);for(const d of[a].flat())i.map(u=>{y(this,_,ee).call(this,d.toUpperCase(),c(this,L),u)})}return this},this.use=(a,...o)=>(typeof a=="string"?h(this,L,a):(h(this,L,"*"),o.unshift(a)),o.forEach(i=>{y(this,_,ee).call(this,v,c(this,L),i)}),this);const{strict:r,...n}=t;Object.assign(this,n),this.getPath=r??!0?t.getPath??ct:Jt}route(t,s){const r=this.basePath(t);return s.routes.map(n=>{var o;let a;s.errorHandler===et?a=n.handler:(a=async(i,l)=>(await Qe([],s.errorHandler)(i,()=>n.handler(i,l))).res,a[Zt]=n.handler),y(o=r,_,ee).call(o,n.method,n.path,a)}),this}basePath(t){const s=y(this,_,wt).call(this);return s._basePath=de(this._basePath,t),s}mount(t,s,r){let n,a;r&&(typeof r=="function"?a=r:(a=r.optionHandler,r.replaceRequest===!1?n=l=>l:n=r.replaceRequest));const o=a?l=>{const d=a(l);return Array.isArray(d)?d:[d]}:l=>{let d;try{d=l.executionCtx}catch{}return[l.env,d]};n||(n=(()=>{const l=de(this._basePath,t),d=l==="/"?0:l.length;return u=>{const f=new URL(u.url);return f.pathname=f.pathname.slice(d)||"/",new Request(f,u)}})());const i=async(l,d)=>{const u=await s(n(l.req.raw),...o(l));if(u)return u;await d()};return y(this,_,ee).call(this,v,de(t,"*"),i),this}},L=new WeakMap,_=new WeakSet,wt=function(){const t=new ge({router:this.router,getPath:this.getPath});return t.errorHandler=this.errorHandler,h(t,F,c(this,F)),t.routes=this.routes,t},F=new WeakMap,ee=function(t,s,r){t=t.toUpperCase(),s=de(this._basePath,s);const n={basePath:this._basePath,path:s,method:t,handler:r};this.router.add(t,s,[r,n]),this.routes.push(n)},Ne=function(t,s){if(t instanceof Error)return this.errorHandler(t,s);throw t},Ce=function(t,s,r,n){if(n==="HEAD")return(async()=>new Response(null,await y(this,_,Ce).call(this,t,s,r,"GET")))();const a=this.getPath(t,{env:r}),o=this.router.match(n,a),i=new Kt(t,{path:a,matchResult:o,env:r,executionCtx:s,notFoundHandler:c(this,F)});if(o[0].length===1){let d;try{d=o[0][0][0][0](i,async()=>{i.res=await c(this,F).call(this,i)})}catch(u){return y(this,_,Ne).call(this,u,i)}return d instanceof Promise?d.then(u=>u||(i.finalized?i.res:c(this,F).call(this,i))).catch(u=>y(this,_,Ne).call(this,u,i)):d??c(this,F).call(this,i)}const l=Qe(o[0],this.errorHandler,c(this,F));return(async()=>{try{const d=await l(i);if(!d.finalized)throw new Error("Context is not finalized. Did you forget to return a Response object or `await next()`?");return d.res}catch(d){return y(this,_,Ne).call(this,d,i)}})()},ge),vt=[];function ss(e,t){const s=this.buildAllMatchers(),r=((n,a)=>{const o=s[n]||s[v],i=o[2][a];if(i)return i;const l=a.match(o[0]);if(!l)return[[],vt];const d=l.indexOf("",1);return[o[1][d],l]});return this.match=r,r(e,t)}var Fe="[^/]+",ve=".*",_e="(?:|/.*)",ue=Symbol(),rs=new Set(".\\+*[^]$()");function ns(e,t){return e.length===1?t.length===1?e<t?-1:1:-1:t.length===1||e===ve||e===_e?1:t===ve||t===_e?-1:e===Fe?1:t===Fe?-1:e.length===t.length?e<t?-1:1:t.length-e.length}var re,ne,H,ie,as=(ie=class{constructor(){g(this,re);g(this,ne);g(this,H,Object.create(null))}insert(t,s,r,n,a){if(t.length===0){if(c(this,re)!==void 0)throw ue;if(a)return;h(this,re,s);return}const[o,...i]=t,l=o==="*"?i.length===0?["","",ve]:["","",Fe]:o==="/*"?["","",_e]:o.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);let d;if(l){const u=l[1];let f=l[2]||Fe;if(u&&l[2]&&(f===".*"||(f=f.replace(/^\((?!\?:)(?=[^)]+\)$)/,"(?:"),/\((?!\?:)/.test(f))))throw ue;if(d=c(this,H)[f],!d){if(Object.keys(c(this,H)).some(m=>m!==ve&&m!==_e))throw ue;if(a)return;d=c(this,H)[f]=new ie,u!==""&&h(d,ne,n.varIndex++)}!a&&u!==""&&r.push([u,c(d,ne)])}else if(d=c(this,H)[o],!d){if(Object.keys(c(this,H)).some(u=>u.length>1&&u!==ve&&u!==_e))throw ue;if(a)return;d=c(this,H)[o]=new ie}d.insert(i,s,r,n,a)}buildRegExpStr(){const s=Object.keys(c(this,H)).sort(ns).map(r=>{const n=c(this,H)[r];return(typeof c(n,ne)=="number"?`(${r})@${c(n,ne)}`:rs.has(r)?`\\${r}`:r)+n.buildRegExpStr()});return typeof c(this,re)=="number"&&s.unshift(`#${c(this,re)}`),s.length===0?"":s.length===1?s[0]:"(?:"+s.join("|")+")"}},re=new WeakMap,ne=new WeakMap,H=new WeakMap,ie),He,Te,at,os=(at=class{constructor(){g(this,He,{varIndex:0});g(this,Te,new as)}insert(e,t,s){const r=[],n=[];for(let o=0;;){let i=!1;if(e=e.replace(/\{[^}]+\}/g,l=>{const d=`@\\${o}`;return n[o]=[d,l],o++,i=!0,d}),!i)break}const a=e.match(/(?::[^\/]+)|(?:\/\*$)|./g)||[];for(let o=n.length-1;o>=0;o--){const[i]=n[o];for(let l=a.length-1;l>=0;l--)if(a[l].indexOf(i)!==-1){a[l]=a[l].replace(i,n[o][1]);break}}return c(this,Te).insert(a,t,r,c(this,He),s),r}buildRegExp(){let e=c(this,Te).buildRegExpStr();if(e==="")return[/^$/,[],[]];let t=0;const s=[],r=[];return e=e.replace(/#(\d+)|@(\d+)|\.\*\$/g,(n,a,o)=>a!==void 0?(s[++t]=Number(a),"$()"):(o!==void 0&&(r[Number(o)]=++t),"")),[new RegExp(`^${e}`),s,r]}},He=new WeakMap,Te=new WeakMap,at),is=[/^$/,[],Object.create(null)],Le=Object.create(null);function _t(e){return Le[e]??(Le[e]=new RegExp(e==="*"?"":`^${e.replace(/\/\*$|([.\\+*[^\]$()])/g,(t,s)=>s?`\\${s}`:"(?:|/.*)")}$`))}function ls(){Le=Object.create(null)}function ds(e){var d;const t=new os,s=[];if(e.length===0)return is;const r=e.map(u=>[!/\*|\/:/.test(u[0]),...u]).sort(([u,f],[m,b])=>u?1:m?-1:f.length-b.length),n=Object.create(null);for(let u=0,f=-1,m=r.length;u<m;u++){const[b,w,I]=r[u];b?n[w]=[I.map(([R])=>[R,Object.create(null)]),vt]:f++;let E;try{E=t.insert(w,f,b)}catch(R){throw R===ue?new bt(w):R}b||(s[f]=I.map(([R,J])=>{const Se=Object.create(null);for(J-=1;J>=0;J--){const[Ie,B]=E[J];Se[Ie]=B}return[R,Se]}))}const[a,o,i]=t.buildRegExp();for(let u=0,f=s.length;u<f;u++)for(let m=0,b=s[u].length;m<b;m++){const w=(d=s[u][m])==null?void 0:d[1];if(!w)continue;const I=Object.keys(w);for(let E=0,R=I.length;E<R;E++)w[I[E]]=i[w[I[E]]]}const l=[];for(const u in o)l[u]=s[o[u]];return[a,l,n]}function le(e,t){if(e){for(const s of Object.keys(e).sort((r,n)=>n.length-r.length))if(_t(s).test(t))return[...e[s]]}}var G,K,Be,xt,ot,cs=(ot=class{constructor(){g(this,Be);p(this,"name","RegExpRouter");g(this,G);g(this,K);p(this,"match",ss);h(this,G,{[v]:Object.create(null)}),h(this,K,{[v]:Object.create(null)})}add(e,t,s){var i;const r=c(this,G),n=c(this,K);if(!r||!n)throw new Error(yt);r[e]||[r,n].forEach(l=>{l[e]=Object.create(null),Object.keys(l[v]).forEach(d=>{l[e][d]=[...l[v][d]]})}),t==="/*"&&(t="*");const a=(t.match(/\/:/g)||[]).length;if(/\*$/.test(t)){const l=_t(t);e===v?Object.keys(r).forEach(d=>{var u;(u=r[d])[t]||(u[t]=le(r[d],t)||le(r[v],t)||[])}):(i=r[e])[t]||(i[t]=le(r[e],t)||le(r[v],t)||[]),Object.keys(r).forEach(d=>{(e===v||e===d)&&Object.keys(r[d]).forEach(u=>{l.test(u)&&r[d][u].push([s,a])})}),Object.keys(n).forEach(d=>{(e===v||e===d)&&Object.keys(n[d]).forEach(u=>l.test(u)&&n[d][u].push([s,a]))});return}const o=ut(t)||[t];for(let l=0,d=o.length;l<d;l++){const u=o[l];Object.keys(n).forEach(f=>{var m;(e===v||e===f)&&((m=n[f])[u]||(m[u]=[...le(r[f],u)||le(r[v],u)||[]]),n[f][u].push([s,a-d+l+1]))})}}buildAllMatchers(){const e=Object.create(null);return Object.keys(c(this,K)).concat(Object.keys(c(this,G))).forEach(t=>{e[t]||(e[t]=y(this,Be,xt).call(this,t))}),h(this,G,h(this,K,void 0)),ls(),e}},G=new WeakMap,K=new WeakMap,Be=new WeakSet,xt=function(e){const t=[];let s=e===v;return[c(this,G),c(this,K)].forEach(r=>{const n=r[e]?Object.keys(r[e]).map(a=>[a,r[e][a]]):[];n.length!==0?(s||(s=!0),t.push(...n)):e!==v&&t.push(...Object.keys(r[v]).map(a=>[a,r[v][a]]))}),s?ds(t):null},ot),X,q,it,us=(it=class{constructor(e){p(this,"name","SmartRouter");g(this,X,[]);g(this,q,[]);h(this,X,e.routers)}add(e,t,s){if(!c(this,q))throw new Error(yt);c(this,q).push([e,t,s])}match(e,t){if(!c(this,q))throw new Error("Fatal error");const s=c(this,X),r=c(this,q),n=s.length;let a=0,o;for(;a<n;a++){const i=s[a];try{for(let l=0,d=r.length;l<d;l++)i.add(...r[l]);o=i.match(e,t)}catch(l){if(l instanceof bt)continue;throw l}this.match=i.match.bind(i),h(this,X,[i]),h(this,q,void 0);break}if(a===n)throw new Error("Fatal error");return this.name=`SmartRouter + ${this.activeRouter.name}`,o}get activeRouter(){if(c(this,q)||c(this,X).length!==1)throw new Error("No active router has been determined yet.");return c(this,X)[0]}},X=new WeakMap,q=new WeakMap,it),we=Object.create(null),Q,D,ae,Ee,j,U,te,ye,fs=(ye=class{constructor(t,s,r){g(this,U);g(this,Q);g(this,D);g(this,ae);g(this,Ee,0);g(this,j,we);if(h(this,D,r||Object.create(null)),h(this,Q,[]),t&&s){const n=Object.create(null);n[t]={handler:s,possibleKeys:[],score:0},h(this,Q,[n])}h(this,ae,[])}insert(t,s,r){h(this,Ee,++Xe(this,Ee)._);let n=this;const a=Pt(s),o=[];for(let i=0,l=a.length;i<l;i++){const d=a[i],u=a[i+1],f=Wt(d,u),m=Array.isArray(f)?f[0]:d;if(m in c(n,D)){n=c(n,D)[m],f&&o.push(f[1]);continue}c(n,D)[m]=new ye,f&&(c(n,ae).push(f),o.push(f[1])),n=c(n,D)[m]}return c(n,Q).push({[t]:{handler:r,possibleKeys:o.filter((i,l,d)=>d.indexOf(i)===l),score:c(this,Ee)}}),n}search(t,s){var l;const r=[];h(this,j,we);let a=[this];const o=dt(s),i=[];for(let d=0,u=o.length;d<u;d++){const f=o[d],m=d===u-1,b=[];for(let w=0,I=a.length;w<I;w++){const E=a[w],R=c(E,D)[f];R&&(h(R,j,c(E,j)),m?(c(R,D)["*"]&&r.push(...y(this,U,te).call(this,c(R,D)["*"],t,c(E,j))),r.push(...y(this,U,te).call(this,R,t,c(E,j)))):b.push(R));for(let J=0,Se=c(E,ae).length;J<Se;J++){const Ie=c(E,ae)[J],B=c(E,j)===we?{}:{...c(E,j)};if(Ie==="*"){const Y=c(E,D)["*"];Y&&(r.push(...y(this,U,te).call(this,Y,t,c(E,j))),h(Y,j,B),b.push(Y));continue}const[It,Ge,be]=Ie;if(!f&&!(be instanceof RegExp))continue;const M=c(E,D)[It],At=o.slice(d).join("/");if(be instanceof RegExp){const Y=be.exec(At);if(Y){if(B[Ge]=Y[0],r.push(...y(this,U,te).call(this,M,t,c(E,j),B)),Object.keys(c(M,D)).length){h(M,j,B);const qe=((l=Y[0].match(/\//))==null?void 0:l.length)??0;(i[qe]||(i[qe]=[])).push(M)}continue}}(be===!0||be.test(f))&&(B[Ge]=f,m?(r.push(...y(this,U,te).call(this,M,t,B,c(E,j))),c(M,D)["*"]&&r.push(...y(this,U,te).call(this,c(M,D)["*"],t,B,c(E,j)))):(h(M,j,B),b.push(M)))}}a=b.concat(i.shift()??[])}return r.length>1&&r.sort((d,u)=>d.score-u.score),[r.map(({handler:d,params:u})=>[d,u])]}},Q=new WeakMap,D=new WeakMap,ae=new WeakMap,Ee=new WeakMap,j=new WeakMap,U=new WeakSet,te=function(t,s,r,n){const a=[];for(let o=0,i=c(t,Q).length;o<i;o++){const l=c(t,Q)[o],d=l[s]||l[v],u={};if(d!==void 0&&(d.params=Object.create(null),a.push(d),r!==we||n&&n!==we))for(let f=0,m=d.possibleKeys.length;f<m;f++){const b=d.possibleKeys[f],w=u[d.score];d.params[b]=n!=null&&n[b]&&!w?n[b]:r[b]??(n==null?void 0:n[b]),u[d.score]=!0}}return a},ye),oe,lt,hs=(lt=class{constructor(){p(this,"name","TrieRouter");g(this,oe);h(this,oe,new fs)}add(e,t,s){const r=ut(t);if(r){for(let n=0,a=r.length;n<a;n++)c(this,oe).insert(e,r[n],s);return}c(this,oe).insert(e,t,s)}match(e,t){return c(this,oe).search(e,t)}},oe=new WeakMap,lt),$=class extends ts{constructor(e={}){super(e),this.router=e.router??new us({routers:[new cs,new hs]})}},ps=e=>{const s={...{origin:"*",allowMethods:["GET","HEAD","PUT","POST","DELETE","PATCH"],allowHeaders:[],exposeHeaders:[]},...e},r=(a=>typeof a=="string"?a==="*"?()=>a:o=>a===o?o:null:typeof a=="function"?a:o=>a.includes(o)?o:null)(s.origin),n=(a=>typeof a=="function"?a:Array.isArray(a)?()=>a:()=>[])(s.allowMethods);return async function(o,i){var u;function l(f,m){o.res.headers.set(f,m)}const d=await r(o.req.header("origin")||"",o);if(d&&l("Access-Control-Allow-Origin",d),s.credentials&&l("Access-Control-Allow-Credentials","true"),(u=s.exposeHeaders)!=null&&u.length&&l("Access-Control-Expose-Headers",s.exposeHeaders.join(",")),o.req.method==="OPTIONS"){s.origin!=="*"&&l("Vary","Origin"),s.maxAge!=null&&l("Access-Control-Max-Age",s.maxAge.toString());const f=await n(o.req.header("origin")||"",o);f.length&&l("Access-Control-Allow-Methods",f.join(","));let m=s.allowHeaders;if(!(m!=null&&m.length)){const b=o.req.header("Access-Control-Request-Headers");b&&(m=b.split(/\s*,\s*/))}return m!=null&&m.length&&(l("Access-Control-Allow-Headers",m.join(",")),o.res.headers.append("Vary","Access-Control-Request-Headers")),o.res.headers.delete("Content-Length"),o.res.headers.delete("Content-Type"),new Response(null,{headers:o.res.headers,status:204,statusText:"No Content"})}await i(),s.origin!=="*"&&o.header("Vary","Origin",{append:!0})}},ms=/^\s*(?:text\/(?!event-stream(?:[;\s]|$))[^;\s]+|application\/(?:javascript|json|xml|xml-dtd|ecmascript|dart|postscript|rtf|tar|toml|vnd\.dart|vnd\.ms-fontobject|vnd\.ms-opentype|wasm|x-httpd-php|x-javascript|x-ns-proxy-autoconfig|x-sh|x-tar|x-virtualbox-hdd|x-virtualbox-ova|x-virtualbox-ovf|x-virtualbox-vbox|x-virtualbox-vdi|x-virtualbox-vhd|x-virtualbox-vmdk|x-www-form-urlencoded)|font\/(?:otf|ttf)|image\/(?:bmp|vnd\.adobe\.photoshop|vnd\.microsoft\.icon|vnd\.ms-dds|x-icon|x-ms-bmp)|message\/rfc822|model\/gltf-binary|x-shader\/x-fragment|x-shader\/x-vertex|[^;\s]+?\+(?:json|text|xml|yaml))(?:[;\s]|$)/i,tt=(e,t=Es)=>{const s=/\.([a-zA-Z0-9]+?)$/,r=e.match(s);if(!r)return;let n=t[r[1]];return n&&n.startsWith("text")&&(n+="; charset=utf-8"),n},gs={aac:"audio/aac",avi:"video/x-msvideo",avif:"image/avif",av1:"video/av1",bin:"application/octet-stream",bmp:"image/bmp",css:"text/css",csv:"text/csv",eot:"application/vnd.ms-fontobject",epub:"application/epub+zip",gif:"image/gif",gz:"application/gzip",htm:"text/html",html:"text/html",ico:"image/x-icon",ics:"text/calendar",jpeg:"image/jpeg",jpg:"image/jpeg",js:"text/javascript",json:"application/json",jsonld:"application/ld+json",map:"application/json",mid:"audio/x-midi",midi:"audio/x-midi",mjs:"text/javascript",mp3:"audio/mpeg",mp4:"video/mp4",mpeg:"video/mpeg",oga:"audio/ogg",ogv:"video/ogg",ogx:"application/ogg",opus:"audio/opus",otf:"font/otf",pdf:"application/pdf",png:"image/png",rtf:"application/rtf",svg:"image/svg+xml",tif:"image/tiff",tiff:"image/tiff",ts:"video/mp2t",ttf:"font/ttf",txt:"text/plain",wasm:"application/wasm",webm:"video/webm",weba:"audio/webm",webmanifest:"application/manifest+json",webp:"image/webp",woff:"font/woff",woff2:"font/woff2",xhtml:"application/xhtml+xml",xml:"application/xml",zip:"application/zip","3gp":"video/3gpp","3g2":"video/3gpp2",gltf:"model/gltf+json",glb:"model/gltf-binary"},Es=gs,ys=(...e)=>{let t=e.filter(n=>n!=="").join("/");t=t.replace(new RegExp("(?<=\\/)\\/+","g"),"");const s=t.split("/"),r=[];for(const n of s)n===".."&&r.length>0&&r.at(-1)!==".."?r.pop():n!=="."&&r.push(n);return r.join("/")||"."},Rt={br:".br",zstd:".zst",gzip:".gz"},bs=Object.keys(Rt),ws="index.html",vs=e=>{const t=e.root??"./",s=e.path,r=e.join??ys;return async(n,a)=>{var u,f,m,b;if(n.finalized)return a();let o;if(e.path)o=e.path;else try{if(o=decodeURIComponent(n.req.path),/(?:^|[\/\\])\.\.(?:$|[\/\\])/.test(o))throw new Error}catch{return await((u=e.onNotFound)==null?void 0:u.call(e,n.req.path,n)),a()}let i=r(t,!s&&e.rewriteRequestPath?e.rewriteRequestPath(o):o);e.isDir&&await e.isDir(i)&&(i=r(i,ws));const l=e.getContent;let d=await l(i,n);if(d instanceof Response)return n.newResponse(d.body,d);if(d){const w=e.mimes&&tt(i,e.mimes)||tt(i);if(n.header("Content-Type",w||"application/octet-stream"),e.precompressed&&(!w||ms.test(w))){const I=new Set((f=n.req.header("Accept-Encoding"))==null?void 0:f.split(",").map(E=>E.trim()));for(const E of bs){if(!I.has(E))continue;const R=await l(i+Rt[E],n);if(R){d=R,n.header("Content-Encoding",E),n.header("Vary","Accept-Encoding",{append:!0});break}}}return await((m=e.onFound)==null?void 0:m.call(e,i,n)),n.body(d)}await((b=e.onNotFound)==null?void 0:b.call(e,i,n)),await a()}},_s=async(e,t)=>{let s;t&&t.manifest?typeof t.manifest=="string"?s=JSON.parse(t.manifest):s=t.manifest:typeof __STATIC_CONTENT_MANIFEST=="string"?s=JSON.parse(__STATIC_CONTENT_MANIFEST):s=__STATIC_CONTENT_MANIFEST;let r;t&&t.namespace?r=t.namespace:r=__STATIC_CONTENT;const n=s[e]||e;if(!n)return null;const a=await r.get(n,{type:"stream"});return a||null},xs=e=>async function(s,r){return vs({...e,getContent:async a=>_s(a,{manifest:e.manifest,namespace:e.namespace?e.namespace:s.env?s.env.__STATIC_CONTENT:void 0})})(s,r)},Rs=e=>xs(e);async function js(e){const t=new TextEncoder,s=crypto.randomUUID(),r=t.encode(e+s),n=await crypto.subtle.digest("SHA-256",r),o=Array.from(new Uint8Array(n)).map(i=>i.toString(16).padStart(2,"0")).join("");return`${s}:${o}`}async function Ds(e,t){const[s,r]=t.split(":");if(!s||!r)return!1;const a=new TextEncoder().encode(e+s),o=await crypto.subtle.digest("SHA-256",a);return Array.from(new Uint8Array(o)).map(d=>d.toString(16).padStart(2,"0")).join("")===r}async function jt(e,t="demo-secret-key"){const s={alg:"HS256",typ:"JWT"},r=Math.floor(Date.now()/1e3)+1440*60,n={...e,exp:r},a=btoa(JSON.stringify(s)),o=btoa(JSON.stringify(n)),i=`${a}.${o}`,l=new TextEncoder,d=l.encode(t),u=await crypto.subtle.importKey("raw",d,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),f=await crypto.subtle.sign("HMAC",u,l.encode(i)),m=Array.from(new Uint8Array(f)),b=btoa(String.fromCharCode(...m)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"");return`${a}.${o}.${b}`}async function Os(e,t="demo-secret-key"){try{const[s,r,n]=e.split(".");if(!s||!r||!n)return null;const a=`${s}.${r}`,o=new TextEncoder,i=o.encode(t),l=await crypto.subtle.importKey("raw",i,{name:"HMAC",hash:"SHA-256"},!1,["verify"]),d=Uint8Array.from(atob(n.replace(/-/g,"+").replace(/_/g,"/")),m=>m.charCodeAt(0));if(!await crypto.subtle.verify("HMAC",l,d,o.encode(a)))return null;const f=JSON.parse(atob(r));return f.exp<Math.floor(Date.now()/1e3)?null:f}catch{return null}}function Ts(e){return!e||!e.startsWith("Bearer ")?null:e.substring(7)}async function Dt(e,t){return await e.prepare("SELECT * FROM users WHERE email = ? AND is_active = 1").bind(t).first()||null}async function Ot(e,t){return await e.prepare("SELECT * FROM users WHERE id = ? AND is_active = 1").bind(t).first()||null}async function Ss(e,t,s,r,n,a=null){return(await e.prepare("INSERT INTO users (email, password_hash, role, full_name, student_id) VALUES (?, ?, ?, ?, ?)").bind(t,s,r,n,a).run()).meta.last_row_id}async function Tt(e){return(await e.prepare("SELECT * FROM cohorts WHERE is_active = 1 ORDER BY year DESC").all()).results||[]}async function Is(e,t){return await e.prepare("SELECT * FROM cohorts WHERE id = ?").bind(t).first()||null}async function As(e,t){return await e.prepare(`
    SELECT e.*, c.name as cohort_name, c.year
    FROM enrollments e
    JOIN cohorts c ON e.cohort_id = c.id
    WHERE e.student_id = ? AND e.status = 'active' AND c.is_active = 1
    LIMIT 1
  `).bind(t).first()||null}async function Ns(e,t,s){await e.prepare("INSERT INTO enrollments (student_id, cohort_id, status) VALUES (?, ?, ?)").bind(t,s,"active").run()}async function ze(e){return(await e.prepare("SELECT * FROM lessons WHERE is_published = 1 ORDER BY order_index, lesson_number").all()).results||[]}async function Cs(e,t){return await e.prepare("SELECT * FROM lessons WHERE id = ?").bind(t).first()||null}async function Ls(e,t){return(await e.prepare(`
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
  `).bind(t,s).first();return!r||r.total===0?0:Math.round(r.present/r.total*100)}async function Hs(e,t){return await e.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM progress
    WHERE student_id = ?
  `).bind(t).first()||{total:0,completed:0}}async function Bs(e,t){const s=await e.prepare('SELECT COUNT(*) as count FROM enrollments WHERE cohort_id = ? AND status = "active"').bind(t).first(),r=await e.prepare(`
    SELECT AVG(rate) as avg_rate FROM (
      SELECT 
        student_id,
        (SUM(CASE WHEN status = 'present' THEN 1.0 ELSE 0 END) / COUNT(*)) * 100 as rate
      FROM attendance
      WHERE cohort_id = ?
      GROUP BY student_id
    )
  `).bind(t).first();return{totalStudents:(s==null?void 0:s.count)||0,averageAttendance:Math.round((r==null?void 0:r.avg_rate)||0)}}const Me=new $;Me.post("/login",async e=>{try{const{email:t,password:s}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Email and password are required"},400);const r=await Dt(e.env.DB,t);if(!r)return e.json({success:!1,error:"Invalid email or password"},401);if(!await Ds(s,r.password_hash))return e.json({success:!1,error:"Invalid email or password"},401);await e.env.DB.prepare('UPDATE users SET last_login = DATETIME("now") WHERE id = ?').bind(r.id).run();const a=await jt({userId:r.id,email:r.email,role:r.role});return e.json({success:!0,data:{token:a,user:{id:r.id,email:r.email,role:r.role,fullName:r.full_name,studentId:r.student_id}}})}catch(t){return console.error("Login error:",t),e.json({success:!1,error:"Login failed"},500)}});Me.post("/register",async e=>{try{const{email:t,password:s,fullName:r,studentId:n}=await e.req.json();if(!t||!s||!r)return e.json({success:!1,error:"Email, password, and full name are required"},400);if(await Dt(e.env.DB,t))return e.json({success:!1,error:"Email already registered"},409);const o=await js(s),i=await Ss(e.env.DB,t,o,"student",r,n||null),l=await Tt(e.env.DB);l.length>0&&await Ns(e.env.DB,i,l[0].id);const d=await jt({userId:i,email:t,role:"student"});return e.json({success:!0,data:{token:d,user:{id:i,email:t,role:"student",fullName:r,studentId:n}},message:"Registration successful"})}catch(t){return console.error("Registration error:",t),e.json({success:!1,error:"Registration failed"},500)}});Me.get("/me",async e=>{try{return e.req.header("Authorization")?e.json({success:!0,data:{message:"Auth middleware will handle this"}}):e.json({success:!1,error:"Not authenticated"},401)}catch{return e.json({success:!1,error:"Failed to get user info"},500)}});const ke=new $;ke.get("/",async e=>{try{const t=await ze(e.env.DB),s=t.reduce((r,n)=>{const a=n.module||"Other";return r[a]||(r[a]=[]),r[a].push(n),r},{});return e.json({success:!0,data:{lessons:t,groupedByModule:s,totalLessons:t.length}})}catch(t){return console.error("Get lessons error:",t),e.json({success:!1,error:"Failed to fetch lessons"},500)}});ke.get("/:id",async e=>{try{const t=parseInt(e.req.param("id"));if(isNaN(t))return e.json({success:!1,error:"Invalid lesson ID"},400);const s=await Cs(e.env.DB,t);if(!s)return e.json({success:!1,error:"Lesson not found"},404);const r=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE lesson_id = ?").bind(t).all();return e.json({success:!0,data:{lesson:s,materials:r.results||[]}})}catch(t){return console.error("Get lesson error:",t),e.json({success:!1,error:"Failed to fetch lesson"},500)}});ke.post("/:id/progress",async e=>{try{const t=parseInt(e.req.param("id")),{status:s}=await e.req.json();return e.json({success:!0,message:"Progress updated"})}catch(t){return console.error("Update progress error:",t),e.json({success:!1,error:"Failed to update progress"},500)}});const Ve=new $;Ve.get("/student/:userId",async e=>{try{const t=parseInt(e.req.param("userId")),s=await Ot(e.env.DB,t);if(!s||s.role!=="student")return e.json({success:!1,error:"Student not found"},404);const r=await As(e.env.DB,t),n=r?await Is(e.env.DB,r.cohort_id):null,a=await ze(e.env.DB),o=await Hs(e.env.DB,t),i=n?await Fs(e.env.DB,t,n.id):0,d=(n?await Ls(e.env.DB,n.id):[]).filter(m=>m.due_date&&new Date(m.due_date)>new Date).slice(0,5),u=await e.env.DB.prepare(`
      SELECT f.*, u.full_name as from_user_name
      FROM feedback f
      JOIN users u ON f.from_user_id = u.id
      WHERE f.to_user_id = ?
      ORDER BY f.created_at DESC
      LIMIT 5
    `).bind(t).all(),f={user:{id:s.id,email:s.email,role:s.role,full_name:s.full_name,student_id:s.student_id,profile_picture:s.profile_picture,created_at:s.created_at,last_login:s.last_login,is_active:s.is_active,password_hash:""},cohort:n,totalLessons:a.length,completedLessons:o.completed,attendanceRate:i,upcomingAssignments:d,recentFeedback:u.results||[]};return e.json({success:!0,data:f})}catch(t){return console.error("Student dashboard error:",t),e.json({success:!1,error:"Failed to load student dashboard"},500)}});Ve.get("/professor/:userId",async e=>{try{const t=parseInt(e.req.param("userId")),s=await Ot(e.env.DB,t);if(!s||s.role!=="professor"&&s.role!=="admin")return e.json({success:!1,error:"Professor not found"},404);const n=(await Tt(e.env.DB))[0]||null,a=n?await Bs(e.env.DB,n.id):{totalStudents:0,averageAttendance:0},o=await ze(e.env.DB),i=n?await e.env.DB.prepare(`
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
    `).bind(n.id).all():null,d={user:{id:s.id,email:s.email,role:s.role,full_name:s.full_name,student_id:s.student_id,profile_picture:s.profile_picture,created_at:s.created_at,last_login:s.last_login,is_active:s.is_active,password_hash:""},activeCohort:n,totalStudents:a.totalStudents,averageAttendance:a.averageAttendance,lessonsCompleted:0,totalLessons:o.length,pendingSubmissions:(i==null?void 0:i.count)||0,recentActivity:(l==null?void 0:l.results)||[]};return e.json({success:!0,data:d})}catch(t){return console.error("Professor dashboard error:",t),e.json({success:!1,error:"Failed to load professor dashboard"},500)}});async function T(e,t){const s=e.req.header("Authorization"),r=Ts(s);if(!r)return e.json({success:!1,error:"No authentication token provided"},401);const n=await Os(r);if(!n)return e.json({success:!1,error:"Invalid or expired token"},401);e.set("user",n),await t()}function Ms(...e){return async(t,s)=>{const r=t.get("user");if(!r||!e.includes(r.role))return t.json({success:!1,error:`Access denied. Required role: ${e.join(" or ")}`},403);await s()}}const C=Ms("professor","admin"),x=new $;x.use("/*",T);x.use("/*",C);x.get("/lessons",async e=>{try{const t=await e.env.DB.prepare("SELECT * FROM lessons ORDER BY order_index, lesson_number").all();return e.json({success:!0,data:{lessons:t.results||[]}})}catch(t){return console.error("Get lessons error:",t),e.json({success:!1,error:"Failed to fetch lessons"},500)}});x.post("/lessons",async e=>{try{const{lesson_number:t,title:s,description:r,content_html:n,module:a,order_index:o,is_published:i}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Lesson number and title are required"},400);const l=await e.env.DB.prepare(`
      INSERT INTO lessons (lesson_number, title, description, content_html, module, order_index, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(t,s,r||null,n||null,a||null,o||null,i?1:0).run();return e.json({success:!0,data:{id:l.meta.last_row_id},message:"Lesson created successfully"})}catch(t){return console.error("Create lesson error:",t),e.json({success:!1,error:"Failed to create lesson"},500)}});x.put("/lessons/:id",async e=>{try{const t=parseInt(e.req.param("id")),{lesson_number:s,title:r,description:n,content_html:a,module:o,order_index:i,is_published:l}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE lessons 
      SET lesson_number = ?, title = ?, description = ?, content_html = ?, 
          module = ?, order_index = ?, is_published = ?, updated_at = DATETIME('now')
      WHERE id = ?
    `).bind(s,r,n,a,o,i,l?1:0,t).run(),e.json({success:!0,message:"Lesson updated successfully"})}catch(t){return console.error("Update lesson error:",t),e.json({success:!1,error:"Failed to update lesson"},500)}});x.delete("/lessons/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare("DELETE FROM lessons WHERE id = ?").bind(t).run(),e.json({success:!0,message:"Lesson deleted successfully"})}catch(t){return console.error("Delete lesson error:",t),e.json({success:!1,error:"Failed to delete lesson"},500)}});x.get("/assignments",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT a.*, l.title as lesson_title, c.name as cohort_name
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      ORDER BY a.created_at DESC
    `).all();return e.json({success:!0,data:{assignments:t.results||[]}})}catch(t){return console.error("Get assignments error:",t),e.json({success:!1,error:"Failed to fetch assignments"},500)}});x.post("/assignments",async e=>{try{const{cohort_id:t,lesson_id:s,title:r,description:n,type:a,due_date:o,total_points:i}=await e.req.json(),l=e.get("user");if(!t||!r||!a)return e.json({success:!1,error:"Cohort, title, and type are required"},400);const d=await e.env.DB.prepare(`
      INSERT INTO assignments (cohort_id, lesson_id, title, description, type, due_date, total_points, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(t,s||null,r,n||null,a,o||null,i||100,l.userId).run();return e.json({success:!0,data:{id:d.meta.last_row_id},message:"Assignment created successfully"})}catch(t){return console.error("Create assignment error:",t),e.json({success:!1,error:"Failed to create assignment"},500)}});x.put("/assignments/:id",async e=>{try{const t=parseInt(e.req.param("id")),{cohort_id:s,lesson_id:r,title:n,description:a,type:o,due_date:i,total_points:l}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE assignments 
      SET cohort_id = ?, lesson_id = ?, title = ?, description = ?, type = ?, 
          due_date = ?, total_points = ?, updated_at = DATETIME('now')
      WHERE id = ?
    `).bind(s,r,n,a,o,i,l,t).run(),e.json({success:!0,message:"Assignment updated successfully"})}catch(t){return console.error("Update assignment error:",t),e.json({success:!1,error:"Failed to update assignment"},500)}});x.delete("/assignments/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare("DELETE FROM assignments WHERE id = ?").bind(t).run(),e.json({success:!0,message:"Assignment deleted successfully"})}catch(t){return console.error("Delete assignment error:",t),e.json({success:!1,error:"Failed to delete assignment"},500)}});x.get("/students",async e=>{try{const t=await e.env.DB.prepare(`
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
    `).all();return e.json({success:!0,data:{students:t.results||[]}})}catch(t){return console.error("Get students error:",t),e.json({success:!1,error:"Failed to fetch students"},500)}});x.post("/students",async e=>{try{const{email:t,full_name:s,student_id:r,cohort_id:n,password:a}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Email and full name are required"},400);if(await e.env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(t).first())return e.json({success:!1,error:"Email already exists"},409);const i=a||"changeme123",d=new TextEncoder().encode(i+"default-salt"),u=await crypto.subtle.digest("SHA-256",d),b=`default-salt:${Array.from(new Uint8Array(u)).map(E=>E.toString(16).padStart(2,"0")).join("")}`,I=(await e.env.DB.prepare(`
      INSERT INTO users (email, password_hash, role, full_name, student_id)
      VALUES (?, ?, 'student', ?, ?)
    `).bind(t,b,s,r||null).run()).meta.last_row_id;return n&&await e.env.DB.prepare(`
        INSERT INTO enrollments (student_id, cohort_id, status)
        VALUES (?, ?, 'active')
      `).bind(I,n).run(),e.json({success:!0,data:{id:I},message:`Student added successfully. Default password: ${i}`})}catch(t){return console.error("Add student error:",t),e.json({success:!1,error:"Failed to add student"},500)}});x.put("/students/:id",async e=>{try{const t=parseInt(e.req.param("id")),{full_name:s,student_id:r,email:n,is_active:a}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE users 
      SET full_name = ?, student_id = ?, email = ?, is_active = ?
      WHERE id = ? AND role = 'student'
    `).bind(s,r,n,a?1:0,t).run(),e.json({success:!0,message:"Student updated successfully"})}catch(t){return console.error("Update student error:",t),e.json({success:!1,error:"Failed to update student"},500)}});x.delete("/students/:id",async e=>{try{const t=parseInt(e.req.param("id"));return await e.env.DB.prepare(`
      UPDATE users SET is_active = 0 WHERE id = ? AND role = 'student'
    `).bind(t).run(),await e.env.DB.prepare(`
      UPDATE enrollments SET status = 'withdrawn' WHERE student_id = ?
    `).bind(t).run(),e.json({success:!0,message:"Student deactivated successfully"})}catch(t){return console.error("Delete student error:",t),e.json({success:!1,error:"Failed to deactivate student"},500)}});x.post("/students/:id/enroll",async e=>{try{const t=parseInt(e.req.param("id")),{cohort_id:s}=await e.req.json();return s?(await e.env.DB.prepare("SELECT id FROM enrollments WHERE student_id = ? AND cohort_id = ?").bind(t,s).first()?await e.env.DB.prepare("UPDATE enrollments SET status = ? WHERE student_id = ? AND cohort_id = ?").bind("active",t,s).run():await e.env.DB.prepare("INSERT INTO enrollments (student_id, cohort_id, status) VALUES (?, ?, ?)").bind(t,s,"active").run(),e.json({success:!0,message:"Student enrolled successfully"})):e.json({success:!1,error:"Cohort ID is required"},400)}catch(t){return console.error("Enroll student error:",t),e.json({success:!1,error:"Failed to enroll student"},500)}});x.get("/cohorts",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT 
        c.*,
        COUNT(DISTINCT e.student_id) as student_count
      FROM cohorts c
      LEFT JOIN enrollments e ON c.id = e.cohort_id AND e.status = 'active'
      GROUP BY c.id
      ORDER BY c.year DESC
    `).all();return e.json({success:!0,data:{cohorts:t.results||[]}})}catch(t){return console.error("Get cohorts error:",t),e.json({success:!1,error:"Failed to fetch cohorts"},500)}});x.post("/cohorts",async e=>{try{const{name:t,year:s,start_date:r,end_date:n,is_active:a}=await e.req.json();if(!t||!s)return e.json({success:!1,error:"Name and year are required"},400);const o=await e.env.DB.prepare(`
      INSERT INTO cohorts (name, year, start_date, end_date, is_active)
      VALUES (?, ?, ?, ?, ?)
    `).bind(t,s,r||null,n||null,a?1:0).run();return e.json({success:!0,data:{id:o.meta.last_row_id},message:"Cohort created successfully"})}catch(t){return console.error("Create cohort error:",t),e.json({success:!1,error:"Failed to create cohort"},500)}});x.put("/cohorts/:id",async e=>{try{const t=parseInt(e.req.param("id")),{name:s,year:r,start_date:n,end_date:a,is_active:o}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE cohorts 
      SET name = ?, year = ?, start_date = ?, end_date = ?, is_active = ?
      WHERE id = ?
    `).bind(s,r,n,a,o?1:0,t).run(),e.json({success:!0,message:"Cohort updated successfully"})}catch(t){return console.error("Update cohort error:",t),e.json({success:!1,error:"Failed to update cohort"},500)}});const Z=new $;Z.use("/*",T);Z.use("/*",C);Z.post("/upload",async e=>{try{const t=await e.req.formData(),s=t.get("file"),r=t.get("lesson_id"),n=t.get("is_downloadable")==="true";if(!s)return e.json({success:!1,error:"No file provided"},400);const a=Date.now(),o=Math.random().toString(36).substring(7),i=s.name.split(".").pop(),l=`lessons/${r||"general"}/${a}-${o}.${i}`,d=await s.arrayBuffer();await e.env.R2.put(l,d,{httpMetadata:{contentType:s.type||"application/octet-stream"},customMetadata:{originalName:s.name,uploadedAt:new Date().toISOString()}});const u=await e.env.DB.prepare(`
      INSERT INTO lesson_materials (lesson_id, file_name, file_type, file_size, r2_key, is_downloadable)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(r?parseInt(r):null,s.name,s.type,s.size,l,n?1:0).run();return e.json({success:!0,data:{id:u.meta.last_row_id,file_name:s.name,r2_key:l,file_size:s.size},message:"File uploaded successfully"})}catch(t){return console.error("Upload error:",t),e.json({success:!1,error:"Failed to upload file"},500)}});Z.get("/lesson/:lessonId",async e=>{try{const t=parseInt(e.req.param("lessonId")),s=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE lesson_id = ? ORDER BY uploaded_at DESC").bind(t).all();return e.json({success:!0,data:{files:s.results||[]}})}catch(t){return console.error("Get files error:",t),e.json({success:!1,error:"Failed to fetch files"},500)}});Z.get("/all",async e=>{try{const t=await e.env.DB.prepare(`
      SELECT lm.*, l.title as lesson_title, l.lesson_number
      FROM lesson_materials lm
      LEFT JOIN lessons l ON lm.lesson_id = l.id
      ORDER BY lm.uploaded_at DESC
    `).all();return e.json({success:!0,data:{files:t.results||[]}})}catch(t){return console.error("Get all files error:",t),e.json({success:!1,error:"Failed to fetch files"},500)}});Z.delete("/:id",async e=>{try{const t=parseInt(e.req.param("id")),s=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE id = ?").bind(t).first();return s?(await e.env.R2.delete(s.r2_key),await e.env.DB.prepare("DELETE FROM lesson_materials WHERE id = ?").bind(t).run(),e.json({success:!0,message:"File deleted successfully"})):e.json({success:!1,error:"File not found"},404)}catch(t){return console.error("Delete file error:",t),e.json({success:!1,error:"Failed to delete file"},500)}});Z.put("/:id",async e=>{try{const t=parseInt(e.req.param("id")),{is_downloadable:s,file_name:r}=await e.req.json();return await e.env.DB.prepare(`
      UPDATE lesson_materials 
      SET is_downloadable = ?, file_name = ?
      WHERE id = ?
    `).bind(s?1:0,r,t).run(),e.json({success:!0,message:"File updated successfully"})}catch(t){return console.error("Update file error:",t),e.json({success:!1,error:"Failed to update file"},500)}});const Pe=new $;Pe.get("/download/:id",async e=>{var t;try{const s=parseInt(e.req.param("id")),r=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE id = ?").bind(s).first();if(!r)return e.json({success:!1,error:"File not found"},404);if(!r.is_downloadable)return e.json({success:!1,error:"File is not downloadable"},403);const n=await e.env.R2.get(r.r2_key);if(!n)return e.json({success:!1,error:"File not found in storage"},404);const a=new Headers;return a.set("Content-Type",r.file_type||"application/octet-stream"),a.set("Content-Disposition",`attachment; filename="${r.file_name}"`),a.set("Content-Length",((t=r.file_size)==null?void 0:t.toString())||"0"),new Response(n.body,{headers:a})}catch(s){return console.error("Download error:",s),e.json({success:!1,error:"Failed to download file"},500)}});Pe.get("/view/:id",async e=>{try{const t=parseInt(e.req.param("id")),s=await e.env.DB.prepare("SELECT * FROM lesson_materials WHERE id = ?").bind(t).first();if(!s)return e.json({success:!1,error:"File not found"},404);const r=await e.env.R2.get(s.r2_key);if(!r)return e.json({success:!1,error:"File not found in storage"},404);const n=new Headers;return n.set("Content-Type",s.file_type||"application/octet-stream"),n.set("Content-Disposition",`inline; filename="${s.file_name}"`),new Response(r.body,{headers:n})}catch(t){return console.error("View error:",t),e.json({success:!1,error:"Failed to view file"},500)}});Pe.get("/lesson/:lessonId",async e=>{try{const t=parseInt(e.req.param("lessonId")),s=await e.env.DB.prepare(`
      SELECT id, lesson_id, file_name, file_type, file_size, is_downloadable, uploaded_at
      FROM lesson_materials 
      WHERE lesson_id = ? AND is_downloadable = 1
      ORDER BY uploaded_at DESC
    `).bind(t).all();return e.json({success:!0,data:{files:s.results||[]}})}catch(t){return console.error("Get lesson files error:",t),e.json({success:!1,error:"Failed to fetch files"},500)}});const A=new $;A.post("/checkin",T,async e=>{try{const{lessonId:t,sessionCode:s}=await e.req.json(),r=e.get("user");if(r.role!=="student")return e.json({success:!1,error:"Only students can check in"},403);const{env:n}=e,a=await n.DB.prepare(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = ? AND status = 'active'
      LIMIT 1
    `).bind(r.userId).first();if(!a)return e.json({success:!1,error:"You are not enrolled in any cohort"},400);let o=t;if(s){const d=await n.DB.prepare(`
        SELECT * FROM attendance_sessions 
        WHERE session_code = ? AND expires_at > datetime('now')
      `).bind(s).first();if(!d)return e.json({success:!1,error:"Invalid or expired session code"},400);o=o||d.lesson_id}if(!o)return e.json({success:!1,error:"Lesson ID is required"},400);if(await n.DB.prepare(`
      SELECT id FROM attendance 
      WHERE student_id = ? AND lesson_id = ? AND attendance_date = date('now')
    `).bind(r.userId,o).first())return e.json({success:!1,error:"You have already checked in for this lesson today"},400);const l=await n.DB.prepare(`
      INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, check_in_time)
      VALUES (?, ?, ?, date('now'), 'present', time('now'))
    `).bind(r.userId,a.cohort_id,o).run();return e.json({success:!0,message:"Check-in successful!",data:{attendanceId:l.meta.last_row_id}})}catch(t){return e.json({success:!1,error:t.message||"Check-in failed"},500)}});A.get("/student/:studentId",T,async e=>{try{const t=parseInt(e.req.param("studentId")),s=e.get("user");if(s.role==="student"&&s.userId!==t)return e.json({success:!1,error:"Access denied"},403);const{env:r}=e,n=await r.DB.prepare(`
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
    `).bind(t).all();return e.json({success:!0,data:n.results})}catch(t){return e.json({success:!1,error:t.message},500)}});A.post("/session",T,C,async e=>{try{const{lessonId:t,duration:s}=await e.req.json(),r=e.get("user"),{env:n}=e,a=Math.floor(1e5+Math.random()*9e5).toString(),o=s||30,i=await n.DB.prepare(`
      INSERT INTO attendance_sessions (lesson_id, session_code, created_by, expires_at)
      VALUES (?, ?, ?, datetime('now', '+' || ? || ' minutes'))
    `).bind(t,a,r.userId,o).run();return e.json({success:!0,data:{sessionId:i.meta.last_row_id,sessionCode:a,lessonId:t,expiresIn:o}})}catch(t){return e.json({success:!1,error:t.message},500)}});A.get("/sessions",T,C,async e=>{try{const{env:t}=e,s=await t.DB.prepare(`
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
    `).all();return e.json({success:!0,data:s.results})}catch(t){return e.json({success:!1,error:t.message},500)}});A.post("/record",T,C,async e=>{try{const{studentId:t,lessonId:s,cohortId:r,status:n,notes:a}=await e.req.json(),o=e.get("user"),{env:i}=e,l=await i.DB.prepare(`
      SELECT id FROM attendance 
      WHERE student_id = ? AND lesson_id = ? AND attendance_date = date('now')
    `).bind(t,s).first();if(l)return await i.DB.prepare(`
        UPDATE attendance 
        SET status = ?, notes = ?, recorded_by = ?
        WHERE id = ?
      `).bind(n,a||null,o.userId,l.id).run(),e.json({success:!0,message:"Attendance updated",data:{attendanceId:l.id}});const d=await i.DB.prepare(`
      INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, notes, recorded_by)
      VALUES (?, ?, ?, date('now'), ?, ?, ?)
    `).bind(t,r,s,n,a||null,o.userId).run();return e.json({success:!0,message:"Attendance recorded",data:{attendanceId:d.meta.last_row_id}})}catch(t){return e.json({success:!1,error:t.message},500)}});A.post("/record-bulk",T,C,async e=>{try{const{lessonId:t,cohortId:s,attendanceRecords:r}=await e.req.json(),n=e.get("user"),{env:a}=e,o=[];for(const i of r){const l=await a.DB.prepare(`
        SELECT id FROM attendance 
        WHERE student_id = ? AND lesson_id = ? AND attendance_date = date('now')
      `).bind(i.studentId,t).first();if(l)await a.DB.prepare(`
          UPDATE attendance 
          SET status = ?, notes = ?, recorded_by = ?
          WHERE id = ?
        `).bind(i.status,i.notes||null,n.userId,l.id).run(),o.push({studentId:i.studentId,attendanceId:l.id,action:"updated"});else{const d=await a.DB.prepare(`
          INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, notes, recorded_by)
          VALUES (?, ?, ?, date('now'), ?, ?, ?)
        `).bind(i.studentId,s,t,i.status,i.notes||null,n.userId).run();o.push({studentId:i.studentId,attendanceId:d.meta.last_row_id,action:"created"})}}return e.json({success:!0,message:`${o.length} attendance records processed`,data:o})}catch(t){return e.json({success:!1,error:t.message},500)}});A.get("/lesson/:lessonId",T,C,async e=>{try{const t=parseInt(e.req.param("lessonId")),s=e.req.query("cohortId"),{env:r}=e;let n=`
      SELECT 
        a.*,
        u.full_name,
        u.student_id,
        u.email
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      WHERE a.lesson_id = ?
    `;const a=[t];s&&(n+=" AND a.cohort_id = ?",a.push(parseInt(s))),n+=" ORDER BY u.full_name";const o=await r.DB.prepare(n).bind(...a).all();return e.json({success:!0,data:o.results})}catch(t){return e.json({success:!1,error:t.message},500)}});A.get("/cohort/:cohortId",T,C,async e=>{try{const t=parseInt(e.req.param("cohortId")),{env:s}=e,r=await s.DB.prepare(`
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
    `).bind(t).all();return e.json({success:!0,data:r.results})}catch(t){return e.json({success:!1,error:t.message},500)}});A.get("/summary/:cohortId",T,C,async e=>{try{const t=parseInt(e.req.param("cohortId")),{env:s}=e,r=await s.DB.prepare(`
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
    `).bind(t,t).all();return e.json({success:!0,data:r.results})}catch(t){return e.json({success:!1,error:t.message},500)}});A.put("/:id",T,C,async e=>{try{const t=parseInt(e.req.param("id")),{status:s,notes:r}=await e.req.json(),n=e.get("user"),{env:a}=e;return await a.DB.prepare(`
      UPDATE attendance 
      SET status = ?, notes = ?, recorded_by = ?
      WHERE id = ?
    `).bind(s,r||null,n.userId,t).run(),e.json({success:!0,message:"Attendance updated"})}catch(t){return e.json({success:!1,error:t.message},500)}});A.delete("/:id",T,C,async e=>{try{const t=parseInt(e.req.param("id")),{env:s}=e;return await s.DB.prepare("DELETE FROM attendance WHERE id = ?").bind(t).run(),e.json({success:!0,message:"Attendance record deleted"})}catch(t){return e.json({success:!1,error:t.message},500)}});A.get("/export/:cohortId",T,C,async e=>{try{const t=parseInt(e.req.param("cohortId")),{env:s}=e,r=await s.DB.prepare(`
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
    `).bind(t).all();return e.json({success:!0,data:r.results})}catch(t){return e.json({success:!1,error:t.message},500)}});const S=new $;S.use("/api/*",ps());S.use("/static/*",Rs({root:"./public"}));S.route("/api/auth",Me);S.route("/api/lessons",ke);S.route("/api/dashboard",Ve);S.route("/api/admin",x);S.route("/api/admin/files",Z);S.route("/api/files",Pe);S.route("/api/attendance",A);S.get("/api/health",e=>e.json({success:!0,message:"Finance Course LMS API is running",timestamp:new Date().toISOString()}));S.get("/admin",e=>e.html(`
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
  `)});const st=new $,ks=Object.assign({"/src/index.tsx":S});let St=!1;for(const[,e]of Object.entries(ks))e&&(st.all("*",t=>{let s;try{s=t.executionCtx}catch{}return e.fetch(t.req.raw,t.env,s)}),st.notFound(t=>{let s;try{s=t.executionCtx}catch{}return e.fetch(t.req.raw,t.env,s)}),St=!0);if(!St)throw new Error("Can't import modules from ['/src/index.ts','/src/index.tsx','/app/server.ts']");export{st as default};
