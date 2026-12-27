/* Anywhence.mark("social") gives the svg of a logo in the colour of the text. Anywhence.shape([1,0,0,1]) gives an outline from four corners, 1 round, 0 straight: top left, top right, bottom right, bottom left. */
(function(){var MARKS={"anywhence": "M0 40A40 40 0 0 1 40 0H75A5 5 0 0 1 80 5V75A5 5 0 0 1 75 80H40A40 40 0 0 1 0 40ZM33 36a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z", "social": "M0 40A40 40 0 0 1 40 0H40A40 40 0 0 1 80 40V40A40 40 0 0 1 40 80H5A5 5 0 0 1 0 75ZM16 38a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM44 38a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z", "wallet": "M0 40A40 40 0 0 1 40 0H40A40 40 0 0 1 80 40V75A5 5 0 0 1 75 80H5A5 5 0 0 1 0 75ZM35.23 43.79A10 10 0 1 1 44.77 43.79L48.5 62H31.5Z", "notes": "M0 5A5 5 0 0 1 5 0H40A40 40 0 0 1 80 40V75A5 5 0 0 1 75 80H5A5 5 0 0 1 0 75ZM19.5 31h41a4.5 4.5 0 0 1 0 9h-41a4.5 4.5 0 0 1 0 -9ZM19.5 50h13a4.5 4.5 0 0 1 0 9h-13a4.5 4.5 0 0 1 0 -9ZM41 54.5a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z", "calendar": "M0 18V5A5 5 0 0 1 5 0H75A5 5 0 0 1 80 5V18ZM0 25H80V40A40 40 0 0 1 40 80H5A5 5 0 0 1 0 75ZM38 51a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z"};function shape(c){var r=c.map(function(x){return x?40:5}),a=r[0],b=r[1],d=r[2],e=r[3];return "M0 "+a+"A"+a+" "+a+" 0 0 1 "+a+" 0H"+(80-b)+"A"+b+" "+b+" 0 0 1 80 "+b+"V"+(80-d)+"A"+d+" "+d+" 0 0 1 "+(80-d)+" 80H"+e+"A"+e+" "+e+" 0 0 1 0 "+(80-e)+"Z"}function mark(n){return '<svg viewBox="0 0 80 80" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="'+MARKS[n]+'"/></svg>'}window.Anywhence={MARKS:MARKS,shape:shape,mark:mark}})();
/* The line. Anywhence.twoSides(el): el holds .aw-mine and .aw-theirs, the line between them can be pulled. Anywhence.throughLine(el, {name, dots, onPost}): el holds one .aw-draft, pushing it up through the line posts it. dots: bytes of the signature. Returns {post, reset}. */
(function(){
var mq=matchMedia('(prefers-reduced-motion: reduce)'),NS='http://www.w3.org/2000/svg';
function cl(v,a,b){return v<a?a:v>b?b:v}
function sp(x,k,c){return{x:x,v:0,to:x,k:k,c:c,step:function(d){if(mq.matches){this.x=this.to;this.v=0;return this.x}for(var i=0;i<4;i++){this.v+=((this.to-this.x)*this.k-this.v*this.c)*d/4;this.x+=this.v*d/4}return this.x}}}
/* runs only while something moves */
function loop(f){var on=0,l=0;function t(n){var d=Math.min(.033,(n-l)/1000||.016);l=n;if(f(d,n/1000))requestAnimationFrame(t);else on=0}return function(){if(!on){on=1;l=performance.now();requestAnimationFrame(t)}}}
function still(s){return Math.abs(s.to-s.x)<.05*(s.u||1)&&Math.abs(s.v)<.5*(s.u||1)}
function svg(h){var s=document.createElementNS(NS,'svg');s.setAttribute('aria-hidden','true');s.setAttribute('class','aw-over');s.innerHTML=h;return s}
function drag(el,hit,o){var id=null;el.addEventListener('pointerdown',function(e){if(e.button||id!==null||!hit(e))return;id=e.pointerId;el.setPointerCapture(id);o.down(e)});el.addEventListener('pointermove',function(e){if(e.pointerId===id)o.move(e)});['pointerup','pointercancel'].forEach(function(n){el.addEventListener(n,function(e){if(e.pointerId===id){id=null;o.up(e)}})})}
function twoSides(el){
 var th=el.querySelector('.aw-theirs'),k=document.createElement('button'),o=svg('<path stroke="currentColor" stroke-width="4"/>'),d=svg('<path fill="currentColor"/>'),u=sp(.55,900,56),R=new Uint8Array(900),w=0,h0=0,x0=0;u.u=.004;crypto.getRandomValues(R);
 k.type='button';k.className='aw-grip';k.setAttribute('role','slider');k.setAttribute('aria-label','Yours and what everyone else sees');k.setAttribute('aria-valuemin',0);k.setAttribute('aria-valuemax',100);k.innerHTML='<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M13 11l-6 6l6 6M21 11l6 6l-6 6"/></svg>';
 th.prepend(d);el.append(o,k);
 function draw(X){th.style.clipPath='inset(0 0 0 '+X+'px)';o.firstChild.setAttribute('d','M'+X+' 0V'+el.clientHeight);k.style.left=X+'px';k.setAttribute('aria-valuenow',Math.round(u.to*100))}
 function dots(){w=el.clientWidth;var n=Math.floor((w-36)/13),p='';for(var r=0;r<14;r++)for(var i=0;i<n;i++){var q=1+R[(r*n+i)%900]/255*4.4;p+='M'+(22+i*13-q).toFixed(1)+' '+(66+r*14)+'a'+q.toFixed(1)+' '+q.toFixed(1)+' 0 1 0 '+(2*q).toFixed(1)+' 0a'+q.toFixed(1)+' '+q.toFixed(1)+' 0 1 0 '+(-2*q).toFixed(1)+' 0'}d.firstChild.setAttribute('d',p)}
 var go=loop(function(t){draw(u.step(t)*w);return !still(u)});function to(v){u.to=cl(v,.05,.95);go()}
 drag(k,function(){return true},{down:function(e){h0=u.x;x0=e.clientX},move:function(e){to(h0+(e.clientX-x0)/w)},up:function(){}});
 k.addEventListener('keydown',function(e){var s={ArrowLeft:-.1,ArrowDown:-.1,ArrowRight:.1,ArrowUp:.1}[e.key];if(s){e.preventDefault();to(u.to+s)}if(e.key==='Home'||e.key==='End'){e.preventDefault();to(e.key==='End'?1:0)}});
 new ResizeObserver(function(){dots();draw(u.x*w)}).observe(el);dots();draw(u.x*w);return{to:to}}
function throughLine(el,o){o=o||{};
 var L=206,H=118,a=el.querySelector('.aw-draft'),b=a.cloneNode(true),up=document.createElement('div'),lo=document.createElement('div'),s=svg('<path d="M0 206H4000" stroke="currentColor" stroke-width="4"/><circle cy="206" r="13" fill="currentColor"/>'),c=s.lastChild,y=sp(221,150,17),p=sp(0,300,14),done=false,h=0,y0=0,held=false;
 up.className='aw-side up';lo.className='aw-side low';b.className='aw-posted';b.setAttribute('aria-hidden','true');b.querySelector('b').textContent=o.name||'You';var g=document.createElementNS(NS,'svg');g.setAttribute('class','aw-dots');b.append(g);
 function dots(v){g.innerHTML=Array.from(v||[]).slice(0,22).map(function(n,i,A){return '<circle cx="'+(i+.5)/A.length*100+'%" cy="7" r="'+(1.2+n/255*4)+'"/>'}).join('')}dots(o.dots);
 lo.append(a);up.append(b);el.append(up,lo,s);
 function draw(){a.style.transform=b.style.transform='translateY('+y.x+'px)';c.setAttribute('cx',el.clientWidth-42);c.setAttribute('r',Math.max(4,13-p.x*5))}
 var go=loop(function(t){y.step(t);p.to=y.x<L&&y.x+H>L?1:0;p.step(t);draw();return !still(y)||!still(p)});p.u=.1;
 function post(){if(done)return;done=true;held=false;y.k=95;y.c=16;y.to=34;a.setAttribute('aria-hidden','true');b.removeAttribute('aria-hidden');go();if(o.onPost)o.onPost()}
 function reset(){done=false;y.k=150;y.c=17;y.to=221;b.setAttribute('aria-hidden','true');a.removeAttribute('aria-hidden');go()}
 drag(el,function(e){return !done&&e.clientY-el.getBoundingClientRect().top>y.x-6},{down:function(e){held=true;h=y.x;y0=e.clientY},move:function(e){if(!held)return;y.k=1000;y.c=55;y.to=cl(h+e.clientY-y0,40,250);if(y.to<118)post();else go()},up:function(){if(!held)return;held=false;if(y.to<147)post();else reset()}});
 new ResizeObserver(draw).observe(el);draw();return{post:post,reset:reset,dots:dots}}
window.Anywhence.twoSides=twoSides;window.Anywhence.throughLine=throughLine})();
