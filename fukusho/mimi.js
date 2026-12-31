/* ページの中で動く聞き取りを、ブラウザの SpeechRecognition と同じ使い方で呼べるようにする（index.html は中身の違いを知らなくてよい） */
(function(){
'use strict';
var Mimi=window.Mimi={ready:false,failed:'',log:null,onprogress:null,last:null,heard:null},worker=null,asked={},ctx=null,seq=0,now=null;
function say(x){if(Mimi.log)Mimi.log(x);}
Mimi.supported=!!(window.Worker&&window.WebAssembly&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&(window.AudioContext||window.webkitAudioContext)&&window.crypto&&crypto.subtle);
Mimi.load=function(base){
  if(Mimi.loading)return Mimi.loading;
  return Mimi.loading=new Promise(function(done,fail){
    var t0=Date.now();worker=new Worker(base+'mimi-worker.js'+(Mimi.v?'?v='+Mimi.v:''));
    worker.onerror=function(e){Mimi.failed=e.message||'worker';say('聞き取りの部品が動かない '+Mimi.failed);fail(new Error(Mimi.failed));};
    worker.onmessage=function(e){
      var m=e.data;
      if(m.type==='progress'){if(Mimi.onprogress)Mimi.onprogress(m.p);}
      else if(m.type==='ready'){Mimi.ready=true;say('準備できた '+((Date.now()-t0)/1000).toFixed(1)+'秒（1秒の音に '+m.ms+'ms）');done();}
      else if(m.type==='fail'){Mimi.failed=m.message;say('準備できない '+m.message);fail(new Error(m.message));}
      else if(m.type==='koe'){if(asked[m.id]){say('声の線 '+m.ms+'ms '+(m.r?Object.keys(m.r).length+'字':'なし'));asked[m.id](m.r);delete asked[m.id];}}
      else if(m.type==='error'){say('聞き取りのエラー '+m.message);if(now)now._fail('network');}
      else if(now&&m.id===now._id){if(m.type==='text')now._text(m.text);else if(m.type==='done')now._done(m);}
    };
    worker.postMessage({type:'init'});
  });
};
/* 音の口：押した時に一度だけ作り、使い回す */
var TAP='class T extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(4096);this.n=0;this.port.onmessage=()=>{this.port.postMessage(this.b.slice(0,this.n));this.n=0;this.port.postMessage("end")}}process(i){const c=i[0][0];if(c){if(this.n+c.length>4096){this.port.postMessage(this.b.slice(0,this.n));this.n=0}this.b.set(c,this.n);this.n+=c.length}return true}}registerProcessor("tap",T)';
var tapReady=null;
function wake(){
  if(!ctx||ctx.state==='closed'){ctx=new (window.AudioContext||window.webkitAudioContext)();tapReady=null;}
  if(ctx.state!=='running')ctx.resume().catch(function(){});
  if(!tapReady)tapReady=ctx.audioWorklet?ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([TAP],{type:'text/javascript'}))):Promise.reject(new Error('no worklet'));
  tapReady.catch(function(){});return ctx;
}
function wav(chunks,rate){
  var n=chunks.reduce(function(a,c){return a+c.length;},0),peak=0;chunks.forEach(function(c){for(var i=0;i<c.length;i++)peak=Math.max(peak,Math.abs(c[i]));});
  var gain=peak>.001?Math.min(20,.7/peak):1,v=new DataView(new ArrayBuffer(44+n*2)),o=44;
  function s(p,t){for(var i=0;i<t.length;i++)v.setUint8(p+i,t.charCodeAt(i));}
  s(0,'RIFF');v.setUint32(4,36+n*2,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,n*2,true);
  chunks.forEach(function(c){for(var i=0;i<c.length;i++,o+=2)v.setInt16(o,Math.max(-1,Math.min(1,c[i]*gain))*32767,true);});
  return new Blob([v.buffer],{type:'audio/wav'});
}
function Ear(){this._id=++seq;this._over=false;this._chunks=[];}
Ear.prototype.start=function(){
  var me=this;if(!Mimi.ready)throw new Error('not ready');now=me;var c=wake();
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}}).then(function(s){
    me._stream=s;if(me._over||me._stopping){me._close();if(!me._over)me._finish();return;}
    var tr=s.getAudioTracks()[0];tr.onmute=function(){say('マイクが黙った');};tr.onunmute=function(){say('マイクが戻った');};tr.onended=function(){say('マイクが切れた');};
    worker.postMessage({type:'start',id:me._id,rate:c.sampleRate});
    return tapReady.then(function(){var n=me._node=new AudioWorkletNode(c,'tap');n.port.onmessage=function(e){if(e.data==='end')me._flushed();else me._pcm(e.data);};me._src=c.createMediaStreamSource(s);me._src.connect(n);n.connect(c.destination);},
      function(){var n=me._node=c.createScriptProcessor(4096,1,1);n.onaudioprocess=function(e){me._pcm(new Float32Array(e.inputBuffer.getChannelData(0)));};me._src=c.createMediaStreamSource(s);me._src.connect(n);n.connect(c.destination);})
    .then(function(){say('マイク '+c.sampleRate+'Hz '+c.state);if(me._over||me._stopping){me._close();if(!me._over)me._finish();return;}if(me.onaudiostart)me.onaudiostart();});
  }).catch(function(e){me._fail(e&&(e.name==='NotAllowedError'||e.name==='SecurityError')?'not-allowed':'audio-capture');});
};
Ear.prototype._pcm=function(x){
  if(this._over||this._sent||!x.length)return;this._chunks.push(x);var p=0;for(var i=0;i<x.length;i++)p=Math.max(p,Math.abs(x[i]));this.level=p;this._peak=Math.max(this._peak||0,p);if(this.onlevel)this.onlevel(p);
  worker.postMessage({type:'pcm',id:this._id,x:x});
};
Ear.prototype._text=function(t){if(!this._over&&this.onresult)this.onresult({resultIndex:0,results:[[{transcript:t}]]});};
/* 言い終わり：残りの音を流し切ってから結果を出す */
Ear.prototype.stop=function(){
  var me=this;if(me._over||me._stopping)return;me._stopping=true;if(!me._node)return;
  if(me._node.port){me._node.port.postMessage('flush');setTimeout(function(){me._flushed();},300);}else me._flushed();
};
Ear.prototype._flushed=function(){if(this._sent||this._over)return;this._sent=true;Mimi.last=this._chunks.length?wav(this._chunks,ctx.sampleRate):null;this._close();worker.postMessage({type:'end',id:this._id});};
Ear.prototype._done=function(m){Mimi.heard={id:this._id,chars:m.chars||[]};say('聞いた音 '+m.sec.toFixed(1)+'秒 かかった '+m.spent.toFixed(1)+'秒 大きさ '+(this._peak||0).toFixed(3));this._finish();};
Ear.prototype.abort=function(){if(this._over)return;this._close();worker.postMessage({type:'drop',id:this._id});this._finish();};
Ear.prototype._fail=function(w){if(this._over)return;this._close();worker.postMessage({type:'drop',id:this._id});if(this.onerror)this.onerror({error:w});this._finish();};
Ear.prototype._close=function(){try{if(this._src)this._src.disconnect();if(this._node)this._node.disconnect();}catch(e){}this._src=null;if(this._stream)this._stream.getTracks().forEach(function(t){t.onended=null;t.stop();});this._stream=null;if(ctx&&ctx.state==='running')ctx.suspend().catch(function(){});};
Ear.prototype._finish=function(){if(this._over)return;this._over=true;if(now===this)now=null;if(this.onend)this.onend();};
/* 最後に言った声の高さ。hits＝[[お手本の字の番号, 聞こえた秒]]、q＝何番目の一言 → {番号:{a:始まり秒,b:終わり秒,v:7点の高さ（半音）か null}} */
Mimi.koe=function(id,hits,q){return new Promise(function(done){asked[id]=done;worker.postMessage({type:'koe',id:id,hits:hits,q:q});setTimeout(function(){if(asked[id]){delete asked[id];done(null);}},8000);});};
Mimi.Ear=Ear;
})();
