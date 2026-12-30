/* 声の高さ（声調）を線にする部品。mimi-worker.js が読み込む。声はどこにも送らない。
   作り方と試しの記録：作業/tts/声調_試作_20261230/README.md（この file は 11_部品を書く.js の書き出し。直す時は元のほうを直す） */
var Koe=(function(){
'use strict';
/* 声の高さを測る（16kHz、10ms ごと）。RAPT と同じ考え方：正規化相互相関の山をいくつか拾い、前後のつながりがよい道を選ぶ */
var SR=16000,HOP=160,WIN=560,LO=32,HI=266; /* 500Hz〜60Hz */
function lowpass(x){ /* 1kHz あたりから上を落とす（子音の雑音を減らす） */
  var n=31,h=[],s=0,i,j,y=new Float32Array(x.length);for(i=0;i<n;i++){var t=i-15,v=(t?Math.sin(2*Math.PI*1100/SR*t)/(Math.PI*t):2200/SR)*(.54+.46*Math.cos(Math.PI*t/15));h.push(v);s+=v;}
  for(i=0;i<x.length;i++){var a=0;for(j=0;j<n;j++){var k=i+j-15;if(k>=0&&k<x.length)a+=x[k]*h[j];}y[i]=a/s;}return y;
}
function pitch(x0){
  var x=lowpass(x0),N=Math.floor(x.length/HOP),C=[],E=new Float32Array(N),i,j,k,top=0;
  for(i=0;i<N;i++){var c=i*HOP+80,e=0;for(j=Math.max(0,c-200);j<Math.min(x.length,c+200);j++)e+=x[j]*x[j];E[i]=Math.sqrt(e/400);}
  var sorted=Array.from(E).sort(function(a,b){return a-b;}),floor=sorted[Math.floor(N*.1)]||0,loud=sorted[Math.floor(N*.95)]||0,gate=Math.max(loud*.03,Math.min(floor*2.5,loud*.15),1e-5);
  var r=new Float32Array(HI+2);
  for(i=0;i<N;i++){
    var list=[];
    if(E[i]>gate){
      var m=i*HOP+80;
      for(k=LO-1;k<=HI+1;k++){var a0=m-((WIN+k)>>1),xy=0,xx=0,yy=0;if(a0<0||a0+WIN+k>=x.length){r[k]=0;continue;}
        for(j=0;j<WIN;j+=2){var p=x[a0+j],q=x[a0+j+k];xy+=p*q;xx+=p*p;yy+=q*q;}r[k]=xy/Math.sqrt(xx*yy+1e-9);}
      for(k=LO;k<=HI;k++)if(r[k]>.35&&r[k]>=r[k-1]&&r[k]>r[k+1]){var d=r[k-1]-2*r[k]+r[k+1],o=d?.5*(r[k-1]-r[k+1])/d:0;list.push([SR/(k+o),r[k]-.0004*k]);}
      list.sort(function(a,b){return b[1]-a[1];});list=list.slice(0,8);
    }
    list.push([0,E[i]>gate?.5:1]);C.push(list);
  }
  var S=[],B=[];
  for(i=0;i<N;i++){S[i]=[];B[i]=[];for(j=0;j<C[i].length;j++){var best=-1e9,bk=0;if(!i)best=0;else for(k=0;k<C[i-1].length;k++){var f=C[i][j][0],g=C[i-1][k][0],cost=f&&g?1.6*Math.abs(Math.log(f/g)/Math.LN2):(f||g?.18:0),v=S[i-1][k]-cost;if(v>best){best=v;bk=k;}}S[i][j]=best+C[i][j][1];B[i][j]=bk;}}
  var F=new Float32Array(N),R=new Float32Array(N);j=0;if(N){for(k=1;k<S[N-1].length;k++)if(S[N-1][k]>S[N-1][j])j=k;for(i=N-1;i>=0;i--){F[i]=C[i][j][0];R[i]=C[i][j][1];j=B[i][j];}}
  return{f:F,r:R,e:E};
}
/* 字の境目：お手本（陸のゆっくりの声、境目は目で決めた）と音の形を重ねて、自分の声のどこがどの字かを決める */
var DIM=13,DCT=[];
for(var c=0;c<DIM;c++){DCT.push([]);for(var m=0;m<80;m++)DCT[c].push(Math.cos(Math.PI*c*(m+.5)/80)*Math.sqrt(2/80));}
/* fb＝80次元の特徴を並べた物 → 13次元。声のある所の平均とばらつきでそろえる */
function shape(fb){
  var N=fb.length/80,X=[],i,c,m,e=[];
  for(i=0;i<N;i++){var v=new Float32Array(DIM);for(c=0;c<DIM;c++){var s=0;for(m=0;m<80;m++)s+=fb[i*80+m]*DCT[c][m];v[c]=s;}X.push(v);e.push(v[0]);}
  var so=e.slice().sort(function(a,b){return a-b;}),hi=so[Math.floor(N*.95)],lo=so[Math.floor(N*.05)],cut=lo+(hi-lo)*.45,on=e.map(function(v){return v>cut;}),n=on.filter(Boolean).length||1;
  for(c=0;c<DIM;c++){var a=0,b=0;for(i=0;i<N;i++)if(on[i])a+=X[i][c];a/=n;for(i=0;i<N;i++)if(on[i])b+=(X[i][c]-a)*(X[i][c]-a);b=Math.sqrt(b/n)||1;for(i=0;i<N;i++)X[i][c]=(X[i][c]-a)/b;}
  return{x:X,sil:e.map(function(v){return Math.max(0,Math.min(1,(v-lo)/((hi-lo)||1)));})};
}
/* tpl={x:[枠], ch:[その枠の字の番号]}、use=[from,to) の字、hits=[[字, 秒]]（耳が聞いた時刻、±0.4秒の目安） */
function align(tpl,A,from,to,hits,t0,t1){
  var J=[],j,i,k;for(j=0;j<tpl.ch.length;j++)if(tpl.ch[j]>=from&&tpl.ch[j]<to)J.push(j);
  var M=J.length,I0=Math.max(0,Math.round(t0*100)),I1=Math.min(A.x.length,Math.round(t1*100)),N=I1-I0;if(N<4||!M)return null;
  /* 状態：0..M-1＝お手本の枠、M..2M＝その枠の前で黙っている（字の頭だけ） */
  var ch=J.map(function(j){return tpl.ch[j];}),head=ch.map(function(c,i){return !i||c!==ch[i-1];}),INF=1e9,P=new Float32Array(2*M+1).fill(INF),B=[];
  function cost(i,j){var a=A.x[I0+i],b=tpl.x[J[j]],s=0;for(var c=0;c<DIM;c++){var d=a[c]-b[c];s+=d*d*(c?1:.5);}return Math.sqrt(s/DIM);}
  function far(i,c){var t=(I0+i)/100,p=0;for(var h=0;h<hits.length;h++){if(hits[h][1]<t-.45&&c<hits[h][0])p+=2;if(hits[h][1]>t+.45&&c>hits[h][0])p+=2;}return p;}
  for(i=0;i<N;i++){
    var Q=new Float32Array(2*M+1).fill(INF),b=new Int16Array(2*M+1).fill(-1),quiet=.25+2.2*A.sil[I0+i];
    for(j=0;j<M;j++){
      var best=INF,bk=-1,v;
      if(i===0){if(j<3)best=0;}
      else{for(k=0;k<=4&&j-k>=0;k++){v=P[j-k]+(k===0?.25:k===1?0:.12*(k-1));if(v<best){best=v;bk=j-k;}}
        if(head[j]){v=P[M+j]+.05;if(v<best){best=v;bk=M+j;}}
        if(j&&head[j-1]){v=P[M+j-1]+.05;if(v<best){best=v;bk=M+j-1;}}}
      if(best<INF){Q[j]=best+cost(i,j)+far(i,ch[j]);b[j]=bk;}
    }
    for(j=0;j<=M;j++){
      if(j<M&&!head[j])continue;var w=INF,wk=-1;
      if(i===0){if(j===0)w=0;}
      else{if(P[M+j]<w){w=P[M+j];wk=M+j;}for(k=1;k<=4&&j-k>=0;k++)if(P[j-k]+.3<w){w=P[j-k]+.3;wk=j-k;}}
      if(w<INF){Q[M+j]=w+quiet+(j<M&&j?far(i,ch[j])*.5:0);b[M+j]=wk;}
    }
    P=Q;B.push(b);
  }
  var s=2*M;for(j=M-3;j<M;j++)if(j>=0&&P[j]<P[s])s=j;if(P[s]>=INF)return null;
  var score=P[s]/N,path=new Int16Array(N);for(i=N-1;i>=0;i--){path[i]=s;s=B[i][s];}
  var out={};for(i=0;i<N;i++)if(path[i]<M){var c=ch[path[i]];if(!out[c])out[c]=[(I0+i)/100,0];out[c][1]=(I0+i+1)/100;}
  return{at:out,score:score};
}
/* お手本の音の形：陸が単語ごとにゆっくり言った声から（10ms ごとに13個、32倍して整数に）。LEN＝24字それぞれの枠の数 */
var LEN=[13,35,20,17,28,27,32,18,45,18,37,12,14,41,14,42,24,38,26,25,51,23,16,10],TPL=(function(){var s=atob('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'),t={x:[],ch:[]},i=0;LEN.forEach(function(n,c){while(n--){var v=new Float32Array(DIM);for(var k=0;k<DIM;k++){var b=s.charCodeAt(i++);v[k]=(b>127?b-256:b)/32;}t.x.push(v);t.ch.push(c);}});return t;})();
function median(a){a=a.slice().sort(function(x,y){return x-y;});return a.length?a[a.length>>1]:0;}
/* 高さがなめらかにつながる所ごとに分け、短すぎる切れ端と、その人のふだんの高さ（mid）から離れすぎた切れ端（倍・半分の測り違い）を捨てる */
function clean(F,mid){
  var v=mid||median(Array.from(F).filter(function(f){return f>0;})),i,j;F=Float32Array.from(F);
  for(i=0;i<F.length;i=j){j=i+1;if(!F[i])continue;while(j<F.length&&F[j]>0&&Math.abs(Math.log(F[j]/F[j-1]))<.17)j++;var m=12*Math.log(median(Array.from(F.slice(i,j)))/v)/Math.LN2;if(j-i<4||m<-10||m>10.5)F.fill(0,i,j);}return F;
}
/* 一字の中で高さが急に飛んでいたら（半オクターブ以上）、長いほうの切れ端だけを使う */
function steady(F,a,b){
  var best=[0,0],most=0,s=-1,n=0,p=0,i;for(i=a;i<=b;i++){var f=i<b&&i<F.length?F[i]:0;if(s>=0&&(i===b||(f&&Math.abs(Math.log(f/p))>.35))){if(n>most){most=n;best=[s,i];}s=-1;n=0;}if(f){if(s<0)s=i;p=f;n++;}}return best;
}
/* 一字の高さを7点にする（単位は半音、頭の1割強は子音の影響なので捨てる）。声のある所が短すぎれば null */
function seven(F,a,b){
  var v=[],i,o=[],w=steady(F,Math.round(a*100),Math.round(b*100));for(i=w[0];i<w[1];i++)if(F[i]>0)v.push(12*Math.log(F[i])/Math.LN2);
  if(v.length<4)return null;v=v.slice(Math.floor(v.length*.12));for(i=0;i<7;i++){var p=i/6*(v.length-1),k=Math.floor(p),f=p-k;o.push(v[k]*(1-f)+(k+1<v.length?v[k+1]:v[k])*f);}return o;
}
/* x＝16kHz の声、fb＝80次元の特徴、hits＝[[字の番号, 耳が聞いた秒]]（順番どおり）。二字以上抜けた所では切って、別々に合わせる */
function curves(x,fb,hits){
  var runs=[],out={};hits.forEach(function(h){var r=runs[runs.length-1];if(r&&h[0]-r[r.length-1][0]<=2)r.push(h);else runs.push([h]);});
  if(!runs.length)return out;var A=shape(fb),F=pitch(x).f,found=[],own=[];
  runs.forEach(function(r,n){
    if(r.length<2)return;var last=r[r.length-1],p=runs[n-1],q=runs[n+1],t0=Math.max(0,r[0][1]-.7),t1=last[1]+.8;
    if(p)t0=Math.max(t0,p[p.length-1][1]+.1);if(q)t1=Math.min(t1,q[0][1]-.05);
    var a=align(TPL,A,r[0][0],last[0]+1,r,t0,t1);if(!a||a.score>1.6)return;
    r.forEach(function(h){var w=a.at[h[0]];if(w){found.push([h[0],w]);for(var i=Math.round(w[0]*100);i<w[1]*100;i++)if(F[i]>0)own.push(F[i]);}});
  });
  /* ふだんの高さは、字を言っている間だけから決める（間の雑音を入れない） */
  F=clean(F,median(own));found.forEach(function(h){out[h[0]]={a:h[1][0],b:h[1][1],v:seven(F,h[1][0],h[1][1])};});return out;
}
return{pitch:pitch,curves:curves};
})();
