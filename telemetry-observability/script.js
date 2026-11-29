(function(){
  var readout = document.getElementById('readout');
  var flows = Array.prototype.slice.call(document.querySelectorAll('.flow'));
  var sigBoxes = Array.prototype.slice.call(document.querySelectorAll('.sig-box'));
  var svcBoxes = Array.prototype.slice.call(document.querySelectorAll('.svc-box'));
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var TEXT = {
    all: '<strong>ALL SIGNALS</strong> &nbsp;·&nbsp; 3 services \u00d7 3 signals = 9 telemetry flows into one observability platform. Logs are dotted, metrics solid, and traces dashed \u2014 the same line styles as your original sketch.',
    logs: '<strong>LOGS</strong> &nbsp;·&nbsp; Worker, API, and Core each write timestamped event lines \u2014 like \u201c[AutoSync] Disabled.\u201d \u2014 to the Logs collector. Dotted lines in the original sketch.',
    metrics: '<strong>METRICS</strong> &nbsp;·&nbsp; All three services report numbers over time \u2014 request counts, error rates, durations \u2014 to Metrics. Solid lines in the original sketch.',
    traces: '<strong>TRACES</strong> &nbsp;·&nbsp; A request crossing API \u2192 Core \u2192 Worker leaves one linked trace in Traces. Dashed lines in the original sketch.',
    worker: '<strong>WORKER</strong> &nbsp;·&nbsp; Background jobs emit all three signals too \u2014 a silent worker is invisible without them.',
    api: '<strong>API</strong> &nbsp;·&nbsp; The front door. Its logs, metrics, and traces are usually the first hop of every request trace.',
    core: '<strong>CORE</strong> &nbsp;·&nbsp; Shared logic in the middle. Its spans sit between API and Worker in most traces.'
  };
  function clearDim(){
    flows.forEach(function(f){ f.classList.remove('dim'); });
    sigBoxes.forEach(function(b){ b.classList.remove('dim'); });
    svcBoxes.forEach(function(b){ b.classList.remove('dim'); });
  }
  function setFilter(signal){
    filterBtns.forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-filter')===signal ? 'true':'false'); });
    clearDim();
    if(signal!=='all'){
      flows.forEach(function(f){ if(f.getAttribute('data-signal')!==signal) f.classList.add('dim'); });
      sigBoxes.forEach(function(b){ if(b.getAttribute('data-signal')!==signal) b.classList.add('dim'); });
    }
    readout.innerHTML = TEXT[signal] || TEXT.all;
  }
  filterBtns.forEach(function(b){ b.addEventListener('click', function(){ setFilter(b.getAttribute('data-filter')); }); });
  sigBoxes.forEach(function(b){
    b.addEventListener('click', function(){ setFilter(b.getAttribute('data-signal')); });
  });
  function highlightService(name){
    filterBtns.forEach(function(b){ b.setAttribute('aria-pressed','false'); });
    clearDim();
    flows.forEach(function(f){
      var s = f.getAttribute('data-service');
      if(s && s!==name) f.classList.add('dim');
      if(!s && f.getAttribute('data-signal')) { /* keep signal->obs flows visible */ }
    });
    svcBoxes.forEach(function(b){ if(b.getAttribute('data-service')!==name) b.classList.add('dim'); });
    readout.innerHTML = TEXT[name] || TEXT.all;
  }
  svcBoxes.forEach(function(b){
    b.addEventListener('click', function(){ highlightService(b.getAttribute('data-service')); });
    b.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); highlightService(b.getAttribute('data-service')); } });
  });

  /* Log token explainer */
  var PARTS = {
    ts: ['Timestamp \u2014 2026-11-05 00:17:20.470','When it happened, down to the millisecond (.470). Both lines in the file share this exact timestamp \u2014 the events were recorded in the same instant, so read them as a pair, not a sequence with a gap.'],
    lvl: ['Level \u2014 [info]','Severity. [info] means routine state reporting, not a failure. Levels run debug \u2192 info \u2192 warn \u2192 error; filtering to warn and above hides lines like this one when you are hunting a fault.'],
    comp: ['Component \u2014 [AutoSync]','Which part of the system wrote the line: VS Code\u2019s AutoSync, the Settings Sync machinery. Component tags are how you filter one subsystem out of a noisy log stream.'],
    msg: ['Message \u2014 Disabled.','The event itself, in plain words: Settings Sync is off. The line above it names the service it would have used \u2014 https://vscode-sync.trafficmanager.net/ \u2014 but \u201cDisabled.\u201d means nothing was sent there.']
  };
  var explain = document.getElementById('explain');
  var tokens = Array.prototype.slice.call(document.querySelectorAll('.token'));
  tokens.forEach(function(t){
    t.addEventListener('click', function(){
      tokens.forEach(function(x){ x.setAttribute('aria-pressed','false'); });
      t.setAttribute('aria-pressed','true');
      var p = PARTS[t.getAttribute('data-part')];
      explain.innerHTML = '<h3>'+p[0]+'</h3><p>'+p[1]+'</p>';
    });
  });

  /* Copy Mermaid */
  var copyBtn = document.getElementById('copyBtn');
  var copyStatus = document.getElementById('copyStatus');
  copyBtn.addEventListener('click', function(){
    var text = document.getElementById('mermaidCode').textContent;
    function done(ok){ copyStatus.textContent = ok ? 'Copied \u2014 paste it into any Mermaid editor to render the diagram.' : 'Copy was blocked by the browser \u2014 select the code block text and copy it manually.'; }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){ done(true); }, function(){ done(false); });
    } else { done(false); }
  });
})();
