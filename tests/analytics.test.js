/* No network: exercise the real initializer against mocked browser objects. */
function runAnalyticsTests(init) {
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const config = {environment:'production',domains:['vineethg519.github.io'],websiteId:'12345678-1234-1234-1234-123456789abc',scriptUrl:'https://cloud.umami.is/script.js'};
  function fixture(overrides = {}) {
    const handlers={}, attrs={}, events=[], card={querySelector:()=>({textContent:'AgentMeter AI'})};
    let observer, appended=0, loaded;
    const win={location:new URL('https://vineethg519.github.io/'),navigator:{},umami:{track:(...args)=>events.push(args)},IntersectionObserver:class {
      constructor(callback){observer=callback;} observe(){} unobserve(){}
    },...overrides};
    win.top=win;
    const doc={createElement:()=>({setAttribute:(k,v)=>attrs[k]=v,addEventListener:(n,f)=>loaded=f}),head:{appendChild:()=>appended++},querySelectorAll:()=>[card],addEventListener:(n,f)=>handlers[n]=f};
    return {win,doc,attrs,events,card,handlers,appended:()=>appended,load:()=>loaded(),observe:()=>observer([{target:card,isIntersecting:true,intersectionRatio:.5}])};
  }
  for (const [location,navigator] of [['http://localhost:8888/',{}],['https://preview.example.org/',{}],['https://vineethg519.github.io/tests.html',{}],['https://vineethg519.github.io/',{doNotTrack:'1'}],['https://vineethg519.github.io/',{globalPrivacyControl:true}]]) {
    const f=fixture({location:new URL(location),navigator});
    init(f.win,f.doc,config); assert(!f.appended(),'non-production/privacy guard');
  }
  const off=fixture();init(off.win,off.doc,{...config,environment:'development'});assert(!off.appended(),'disabled environment');
  const missing=fixture();init(missing.win,missing.doc,{...config,websiteId:''});assert(!missing.appended(),'missing ID');
  const f=fixture();init(f.win,f.doc,config);init(f.win,f.doc,config);
  assert(f.appended()===1,'single tracker');
  assert(f.attrs['data-exclude-search']==='true' && f.attrs['data-exclude-hash']==='true','URL privacy');
  const payload=f.win.portfolioAnalyticsBeforeSend('event',{url:'/?email=private#contact',referrer:'https://example.com/private?q=secret'});
  assert(payload.url==='/' && payload.referrer==='https://example.com','sanitized URL/referrer');
  assert(!f.win.portfolioAnalyticsBeforeSend('identify',{}),'no identification');
  f.load();f.observe();f.observe();
  const click=(href,dataset={},project=true)=>f.handlers.click({target:{closest:()=>({href,dataset,closest:()=>project?f.card:null})}});
  click('https://github.com/example');click('https://www.linkedin.com/in/example',{},false);
  click('https://vineethg519.github.io/#contact',{},false);
  click('https://vineethg519.github.io/resume.pdf',{},false);
  click('https://example.com/demo',{analytics:'live_demo_click'});
  click('https://example.com/article');
  f.handlers.submit({target:{matches:()=>true,elements:{email:'secret'}}});
  assert(f.events.map(e=>e[0]).join(',')==='project_view,github_click,linkedin_click,contact_click,resume_download,live_demo_click,project_link_click,contact_submit','event mapping and deduplication');
  assert(f.events[0][1].project==='AgentMeter AI' && f.events[1][1].project==='AgentMeter AI' && f.events[5][1].project==='AgentMeter AI','project metadata');
  assert(!JSON.stringify(f.events).includes('secret'),'no form values');
}
if (typeof module !== 'undefined' && module.exports) {
  runAnalyticsTests(require('../analytics.js'));
  console.log('Analytics checks passed');
}
