const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const fs=require('node:fs');
const path=require('node:path');
test('embed init creates the expected sandboxed iframe and supports auth popups',async()=>{
 const dom=new JSDOM('<title>Example article</title><div id="comments"></div>',{url:'https://publisher.example/article',runScripts:'outside-only'});
 const win=dom.window;const timers=[],requests=[];
 win.console={log(){},warn(){},error(){}};
 win.setTimeout=(fn,delay)=>{timers.push({fn,delay});return timers.length;};
 win.fetch=async(url,options)=>{requests.push({url,options});return {json:async()=>({data:{website:{theme:'dark'}}})};};
 try{
  win.eval(fs.readFileSync(path.join(__dirname,'../../public/embed/s.js'),'utf8'));
  const instance=win.Yaply.create('comments');await instance.init({website_id:'website-1',title:'Example article',theme:'dark'});
  for(const {fn} of timers.sort((a,b)=>a.delay-b.delay))fn();
  const iframe=win.document.querySelector('#comments iframe');assert.ok(iframe);
  const url=new URL(iframe.src);assert.equal(url.origin,'https://embed.yaply.net');assert.equal(url.pathname,'/embed/comments');assert.ok(url.searchParams.get('comment_section_id').includes('website-1'));
  const sandbox=iframe.getAttribute('sandbox').split(/\s+/);for(const permission of ['allow-scripts','allow-same-origin','allow-popups','allow-popups-to-escape-sandbox','allow-forms'])assert.ok(sandbox.includes(permission));assert.equal(sandbox.includes('allow-top-navigation'),false);assert.equal(iframe.getAttribute('allow'),'clipboard-write');assert.equal(requests.length,1);assert.equal(JSON.parse(requests[0].options.body).website_id,'website-1');
 }finally{win.close();}
});
