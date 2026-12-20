// Shared renderer for the DSH client and offline playground.
const fishNames=['小丑鱼','银鳕鱼','神仙鱼','河豚','金鱼','飞鱼','石斑鱼','青花鱼']
const studioFont=new FontFace('WhalePixel','url(data:font/woff2;base64,FONT_DATA) format("woff2")')
document.fonts.add(studioFont)
const studioFontReady=studioFont.load().catch(()=>null)
let greeted=false
const closedReplies=new Map()
function sameMessage(a,b){
  return a===b||!!(a&&b&&a.seq===b.seq&&a.time===b.time&&a.live===b.live&&a.user===b.user&&
    a.text===b.text&&((!a.images?.length&&!b.images?.length)||JSON.stringify(a.images)===JSON.stringify(b.images)))
}
function sameMessages(a,b){
  return a===b||!!(a&&b&&a.length===b.length&&a.every((m,i)=>sameMessage(m,b[i])))
}
function openStudio(host, demo=false, platform) {
  const dom=host.attachShadow({mode:'open'})
  dom.innerHTML=`<style>
  *{box-sizing:border-box}[hidden]{display:none!important}
  section,#dock{position:fixed;z-index:2147483645;font:600 clamp(13px,1.12vw,18px)/1.4 system-ui,sans-serif;color:#ffe6bb;background:#2e2235}
  section{inset:0;display:flex;align-items:center;justify-content:center;outline:none;background:radial-gradient(#867885,#534c60 85%);overflow:auto}
  .cabinet{width:min(calc(100vw - 24px),calc((100dvh - 28px)*1.506),1680px);container-type:inline-size;background:#432d40;box-shadow:0 0 0 3px #b89480,0 0 0 6px #7a636a,0 0 0 9px #211a2c,0 12px 38px #170f25}
  header,.row,nav,button{display:flex;align-items:center;gap:1cqw}
  header{height:5cqw;min-height:40px;padding:0 1.45cqw;background:#56475b;box-shadow:inset 0 3px #825057,inset 0 -3px #281f31}
  header{font-size:clamp(12px,1.2cqw,19px)}
  h1{font-size:clamp(15px,1.62cqw,25px);margin:0;letter-spacing:.12em;text-shadow:0 2px #20182b}
  .grow{flex:1;min-width:0}b{color:#ffd18a}strong{color:#96e1c0}
  button{font:inherit;color:inherit;background:transparent;padding:.45em;border:none;cursor:pointer;justify-content:center}
  button:hover,button:focus-visible{background:#754456;outline:2px solid #ffca8f}
  #mark{width:3cqw;height:3cqw;min-width:25px;min-height:25px;image-rendering:pixelated}
  nav{gap:.7cqw;margin-right:.8cqw}#team:before,#board:before{content:'';width:.6em;height:.6em;background:#95ebba;box-shadow:0 2px #261f32}
  #board:before{background:#ffbc74}#board{border-left:2px solid #805361;padding-left:1.6cqw}
  #pause,#exit,#step,#close{background:#79505a;box-shadow:inset 0 2px #ae6e68,0 3px #211929,0 0 0 2px #291d30;height:2.1em;min-width:2.1em}
  #pause:hover,#exit:hover,#step:hover,#close:hover{filter:brightness(1.18)}
  #pause:before{content:'';width:.68em;height:.84em;border-inline:.24em solid;box-sizing:border-box}
  #pause.play:before{width:0;height:0;border:.5em solid transparent;border-right:none;border-left:.78em solid}
  #exit:before{content:'';width:.94em;height:.24em;background:currentColor}
  main{position:relative;aspect-ratio:16/9;overflow:hidden}
  canvas{width:100%;height:100%;display:block}
  .hit{position:absolute;padding:0}.hit:hover,.hit:focus-visible{background:#fff3b811;outline:2px dashed #ffe5af}
  #detail{position:absolute;inset:0 0 0 auto;width:min(360px,95%);background:#402b3dfc;padding:20px;overflow:auto;border-left:4px solid #b89480;overflow-wrap:anywhere}
  .row{padding:12px 0;border-bottom:1px solid #ffffff16}#dock{bottom:22px;right:22px;border:3px solid #a87b68;padding:12px 20px}
  
  
  #step{background:#f6ba78;color:#432d40;box-shadow:inset 0 2px #ffe5a7,0 3px #9c5746,0 0 0 2px #291d30;padding-inline:1em}
  #step:after{content:'';border:.4em solid transparent;border-left:.55em solid;margin-right:-.5em}
  @media(max-height:550px){.cabinet{width:min(calc(100vw - 24px),calc((100dvh - 104px)*1.7778))}}
  @container(max-width:690px){header{padding-inline:10px;gap:8px}nav{margin-right:0;gap:0}#team,#board{padding:.3em;gap:4px}#detail{position:fixed;inset:10% 4%;width:auto;z-index:1}}
  @container(max-width:510px){header{height:76px;flex-wrap:wrap;padding-block:5px}nav{order:4;width:100%;justify-content:center;gap:12px}#step{padding-inline:.65em}}
  #chat{position:absolute;bottom:3%;left:6%;right:6%;padding:1.2em;background:#4c4053fa;color:#ffedca;box-shadow:0 0 0 3px #f2b479,0 0 0 7px #352436;overflow-wrap:anywhere;max-height:92%;overflow:auto}
  #chat div{display:flex;gap:.65em;align-items:center;flex-wrap:wrap}
  #chat button,#back,#again,.join{background:#72505b;box-shadow:0 2px #281f31,inset 0 2px #ae716a;padding:.4em .75em}
  #chat #play,#again,.join{background:#9ee1bd;color:#342638;box-shadow:0 3px #468a7e,inset 0 2px #d2f9ce}
  #chat small{color:#e2bbb1}
  #loungers button{position:absolute;padding:0}
  @container(max-width:700px){#chat{position:fixed;inset:auto 3% 5%;max-height:90dvh;z-index:2}}
  .voice{position:absolute;color:#382a3e;background:#fff1cd;border:3px solid #382a3e;padding:.5em .8em;box-shadow:0 3px #40283c44;font-size:clamp(12px,1.25cqw,20px);font-weight:700;overflow-wrap:anywhere;line-height:1.45;margin:0;text-align:left}
  .voice:after{content:'';position:absolute;left:var(--tail,50%);border:8px solid transparent;border-top-color:#fff1cd;top:100%;transform:translateX(-50%)}
  #report{bottom:80%;left:48%;transform:translateX(-50%);width:max-content;max-width:57%}
  #report:hover,#report:focus{background:#ffe2a5}
  
  
  #chat{bottom:2%;left:4%;right:4%;padding:.75em 1em}
  #games{display:grid!important;grid-template-columns:repeat(2,1fr);margin:.6em 0}
  #games button{font-size:.91em}
  #command{position:absolute;left:13%;right:13%;top:43%;padding:1em;background:#422c40;box-shadow:0 0 0 3px #f4bc82,0 0 0 6px #352539;max-height:54%;overflow:auto}
  #command div{display:flex;gap:.6em;align-items:center;flex-wrap:wrap}
  #direction{font:inherit;background:#251f30;color:inherit;border:2px solid #b47861;width:100%;padding:.7em;resize:vertical;margin:.6em 0}
  #command button{background:#865262;padding:.4em .8em;box-shadow:0 2px #241d30}
  #command [data-mode=steer]{background:#ffc17d;color:#342338}button:disabled{opacity:.5}
  #detail{z-index:4}#chat small{font-size:.8em}
  @container(max-width:800px){#command,#chat{position:absolute;inset:auto 2% 2%;max-height:54%;padding:7px;overflow:auto}#report{max-width:88%;font-size:11px;padding:2px 5px}#games{grid-template-columns:repeat(2,1fr)}#chat button,#command button{font-size:11px;padding:4px}#chat{max-height:42%}}
  @container(max-width:700px){
    
    #report{font-size:10px;padding:2px;bottom:78%;line-height:1.2}
    #chat{max-height:57%;padding:6px}
    #games{gap:4px;margin:5px 0}
    #chat small{display:none}
    #command{inset:39% 2% auto;max-height:59%}
    #direction{padding:3px;margin:4px 0}
    #command small{font-size:10px}
  }
  :host{display:block;position:relative;container-type:size}
  section{position:absolute;inset:0;background:transparent;pointer-events:auto;z-index:1}
  .cabinet{width:min(calc(100cqw - 32px),calc((100cqh - 32px)*1.49),1680px);min-width:0}
  #dock{position:absolute;right:18px;bottom:auto;top:12px;pointer-events:auto;font-size:13px;z-index:2}
  #command{top:40%;max-height:58%;padding:1em;overscroll-behavior:contain}
  #history{display:block;white-space:pre-wrap;max-height:26cqw;overflow:auto;padding:.7em 0;overflow-wrap:anywhere}
  #history .msg{margin:0 0 .8em;padding:.7em;background:#352a40;line-height:1.65;font-weight:400;user-select:text}
  #exit{font-size:.9em}#exit:before{display:none}
  @container(max-height:540px){.cabinet{width:min(calc(100cqw - 28px),calc((100cqh - 116px)*1.777))}}
  @container(max-height:370px){.cabinet{width:calc(100cqw - 28px)}section{align-items:flex-start;padding-top:12px}}
  @container(max-width:540px){header{height:76px}#exit{font-size:11px}#history{max-height:34cqw}}
  #report{max-width:76%;gap:.65em;line-height:1.4;padding:.38em .72em;bottom:80%}
  #excerpt{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;min-width:0;white-space:pre-line;overflow-wrap:anywhere}
  #excerpt:before{content:attr(data-speaker);color:#87442d}
  #report.greeting{font-size:clamp(13px,1.6cqw,23px);padding:.55em 1em;max-width:90%}
  #report.greeting #excerpt{-webkit-line-clamp:unset}
  #report.greeting #excerpt:before{content:none}
  @container(max-width:650px){#report.greeting{font-size:12px;line-height:1.25;padding:4px 7px;bottom:79%}}
  @container(max-width:410px){#report.greeting{font-size:11px;max-width:94%;padding:2px 4px;border-width:2px}}

  #expand,#fold{flex:none;white-space:nowrap;background:#513e50;color:#fff0ca;font-size:.9em;padding:.35em .65em;box-shadow:0 2px #bc8b62}
  #reader{position:absolute;z-index:6;left:9%;right:9%;top:38%;max-height:59%;display:flex;flex-direction:column;padding:0;background:#fff6dc;border:3px solid #484450;color:#484450;box-shadow:0 5px #442c4050,0 12px 30px #442c4026}
  #reader:before,#reader:after{content:"";position:absolute;bottom:100%;left:47.5%;border:12px solid transparent;border-bottom-color:#484450;transform:translateX(-50%)}
  #reader:after{border-bottom-color:#ffe4af;margin-bottom:-4px}
  #readerTop{display:flex;align-items:center;gap:1em;background:#ffe4af;padding:.45em 1em;border-bottom:2px solid #d5ac77}
  #full{font:500 clamp(14px,1.55cqw,21px)/1.75 system-ui,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;overflow:auto;overscroll-behavior:contain;user-select:text;min-height:0;padding:.8em 1.3em;scrollbar-color:#987564 transparent}
  #full:focus{outline:none}#full:focus-visible{outline:2px solid #b78151;outline-offset:-3px}
  @container(max-width:820px){#report{max-width:91%;padding:.25em .5em}#excerpt{-webkit-line-clamp:2}#reader{left:3%;right:3%}}
  @container(max-width:500px){#report{font-size:11px;bottom:79%;padding:2px 4px;border-width:2px}#excerpt{-webkit-line-clamp:1}#readerTop{padding:3px 8px}#full{padding:6px 10px;line-height:1.5}}
  main:has(#command:not([hidden])):before{content:'';inset:0;position:absolute;z-index:5;background:#35263835}
  #command{display:flex;flex-direction:column;position:absolute;inset:0 0 0 auto;width:clamp(350px,50%,630px);max-width:100%;max-height:none;overflow:hidden;background:#fcf6ea;color:#403441;padding:0;border-left:3px solid #524054;z-index:7;box-shadow:-9px 0 30px #30213533}
  #reader #fold{color:#654c52;background:none;box-shadow:none;padding:0;width:30px;height:30px;font-size:22px;line-height:1}
  #reader #fold:hover{background:#eed7b8;outline:0}
  #history,#full{flex:1;min-height:0;max-height:none;overflow:auto;scrollbar-width:thin;scrollbar-color:#bea990 transparent;overscroll-behavior:contain;outline:none}
  #history{padding:1.3em;font-size:clamp(14px,1.42cqw,18px)}
  #history .msg{background:none;padding:0;margin:0 0 1.6em;line-height:1.75;color:#413847}
  #history .msg:last-child{margin:0}
  #reader{max-height:59%;box-shadow:0 4px #38273940,0 12px 26px #4834482b}
  #readerTop{flex:none;padding:.25em 1em;background:#fff1cd;border-color:#efdbc1}
  #reader:after{border-bottom-color:#fff1cd}
  #full{flex:0 1 auto;padding:.9em 1.25em}
  #full::-webkit-scrollbar,#history::-webkit-scrollbar{width:6px}
  #full::-webkit-scrollbar-thumb,#history::-webkit-scrollbar-thumb{background:#bba389;border-radius:5px}
  #expand{background:none;color:#8e502f;box-shadow:none;font-size:.92em;padding:.2em;border-left:1px solid #deb788;padding-left:.7em}
  @media(prefers-reduced-motion:no-preference){
    #command{animation:slideIn .18s ease-out}
    #reader{transform-origin:48% 0;animation:unfold .18s ease-out}
    @keyframes slideIn{from{transform:translateX(100%)}}
    @keyframes unfold{from{opacity:.35;transform:translateY(-6px) scale(.97)}}
  }
  #readerTop{position:absolute;top:4px;right:5px;border:0;padding:0;background:none;z-index:1}
  #reader:after{border-bottom-color:#fff6dc}
  #full{padding:1em 2.6em 1em 1.3em}
  @container(max-width:710px){header:has(#back:not([hidden])) nav{display:none}#back,#again{font-size:11px;padding:.35em}}
  #activity{width:100%;display:flex;gap:1em;padding:.48em 1.15em;background:#f9eacf;color:#4c3843;text-align:left;border-bottom:2px solid #755b5a;font-size:clamp(12px,1.22cqw,17px)}
  #phase{color:#83432d}#operation{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #calls,#elapsed,#phase{flex:none;font-variant-numeric:tabular-nums}#elapsed{color:#316859}
  .cabinet:has(#activity:not([hidden])){width:min(calc(100cqw - 32px),calc((100cqh - 72px)*1.49),1680px)}
  @container(max-width:550px){#activity{gap:.5em;font-size:11px;padding:.48em}#calls{display:none}}
  @container(max-height:420px){.cabinet:has(#activity:not([hidden])){width:calc(100cqw - 28px)}}
  #skipIntro{font-size:.95em;color:#ffe4ac}
  #skipIntro:not([hidden])~#exit{display:none}
  .hit:hover{outline:none;background:transparent}
  .hit:focus-visible{outline:2px solid #ffe3a5}
  section{padding:0;align-items:stretch;overflow:hidden}
  .cabinet,.cabinet:has(#activity:not([hidden])){width:100%;height:100%;box-shadow:none;display:flex;flex-direction:column}
  header,#activity{flex:none}
  main{aspect-ratio:auto;flex:1;min-height:0;container-type:size}
  #report{font-size:clamp(11px,min(1.35cqw,3cqh),20px)}
    #dock{right:4px;top:6px;width:32px;height:32px;padding:2px;border:1px solid #b39284;border-radius:10px;background:#54435a;box-shadow:0 2px 4px #34263820;opacity:.85}
  #dock:hover,#dock:focus-visible{opacity:1;background:#484450}
  #dock canvas{width:26px;height:26px;image-rendering:pixelated}
  #dock.busy:after{content:'';position:absolute;right:-1px;top:-1px;width:8px;height:8px;background:#82ecc1;border:1px solid #423448;border-radius:50%}
  :is(#history,#full) strong:not(.author){color:inherit;font-weight:750}
  #history,#full{white-space:normal}
  :is(#history,#full) :is(p,ul,ol,blockquote,pre,table,h1,h2,h3,h4,h5,h6){margin:.55em 0}
  :is(#history,#full) :is(h1,h2,h3,h4,h5,h6){font-size:1.16em}
  :is(#history,#full) :is(ul,ol){padding-left:1.55em}
  :is(#history,#full) li{margin:.22em 0}
  :is(#history,#full) blockquote{border-left:3px solid #cb9668;padding-left:.75em}
  :is(#history,#full) pre{background:#392f40;color:#fff1d6;padding:.75em;overflow:auto;border-radius:6px}
  :is(#history,#full) code{font: .92em ui-monospace,monospace;background:#88664417}
  :is(#history,#full) table{display:block;overflow:auto;border-collapse:collapse}
  :is(#history,#full) :is(td,th){border:1px solid #cab598;padding:.25em .6em}
  :is(#history,#full) a{color:#246859;text-decoration:underline}
  :is(#command,#reader) button.picture{display:block;max-width:100%;background:#eadcc9;color:#54405a;padding:3px;box-shadow:none;margin:.4em 0;white-space:normal}
  .picture img{display:block;max-width:100%;max-height:150px;object-fit:contain}
  .picture.large,.picture.large img{width:100%;max-height:none}
  #detail{z-index:8}
  #detail>.row:first-child{position:sticky;top:-20px;background:#402b3d;z-index:1}
  @container(min-width:691px){main:has(#detail:not([hidden])) #reader{left:2%;right:calc(360px + 2%)}}
  @container(max-width:690px){main:has(#detail:not([hidden])) #reader{visibility:hidden}}
  #board[aria-expanded=true]{background:#744f5b;color:#ffda93}
  header{background:#fffbf2;color:#414f51;box-shadow:inset 0 -1px #d9d8c9}
  h1{letter-spacing:.06em;text-shadow:none}
  #team:before,#board:before{box-shadow:none;background:#68a58e;border-radius:2px}
  #board:before{background:#db9a59}
  #board{border-left:1px solid #deddd1}
  #pause,#exit,#close,#back,#skipIntro{background:#eceee7;color:#415955;box-shadow:none}
  #step,#again{background:#cee7d9;color:#285749;box-shadow:none}
  header button,#close{border-radius:6px}
  header button:hover,#detail button:hover,#board[aria-expanded=true],#pause:hover,#exit:hover,#close:hover,#step:hover{background:#d9ebe0;color:#275947;outline:none;filter:none}
  header button:focus-visible,#detail button:focus-visible{outline:2px solid #588477;background:#e5eee6}
  #detail{background:#fffcf5f7;color:#424d50;box-shadow:-5px 0 22px #654e3420;border-left:1px solid #d5d6c9}
  #detail>.row:first-child{background:#fffcf5;color:#344942}
  #detail .row{border-bottom:1px solid #e8e4d9;font-weight:500}
  #detail strong{color:#347157;font-weight:600}
  #items .row>strong{min-width:0;max-width:70%;text-align:right;overflow-wrap:anywhere}
  #items .row>strong:empty{display:none}
  #detail b{color:#344942}
  #activity{background:#edf4eb;color:#3e514b;border-bottom:1px solid #cfdace}
  #activity:hover{background:#e2eee5;outline:none}
  .voice,#reader{border:1px solid #ae9c83;border-radius:6px;box-shadow:0 3px 8px #54453424;background:#fffaf0;color:#40494b}
  .voice:after{border-top-color:#fffaf0}
  #reader:before{border-bottom-color:#ae9c83}
  #reader:after{border-bottom-color:#fffaf0;margin-bottom:-2px}
  #command{max-width:calc(100% - 44px);background:white;border-left:1px solid #e5e8ec;color:#20252a}
  #chat{background:#fffaf1fa;color:#394b4a;border:1px solid #cdc3ad;border-radius:9px;box-shadow:0 5px 18px #5b483624}
  #chat b{color:#305a52}#chat small{color:#74675d}
  #chat button,.join{color:#43544d;background:#efece2;border-radius:5px;box-shadow:none}
  #chat #play,#chat #play1{color:#255246;background:#d3eade;box-shadow:none}
  #chat #play1{background:#f6e4c9;color:#694526}
  #chat button:hover,#chat button:focus-visible{outline:2px solid #719a88}
  #dock{background:#f7eddb;border-color:#ddcfbb}
  #dock:hover,#dock:focus-visible{background:#dceee4}
  @container(max-width:690px){#detail{position:absolute;inset:2% 3%;border-radius:8px;padding:12px}#detail>.row:first-child{top:-12px}}
  main:not(.solo) #report{bottom:66.5%;left:47.5%;max-width:54%}
  
  main:not(.solo) #reader:before,main:not(.solo) #reader:after{display:none}
  .solo #report{bottom:65%;left:46.5%}
  
  main #reader{top:auto;bottom:62%;max-height:35%;right:max(6%,48px);left:max(6%,48px)}
  #reader #full{padding-block:min(.6em,2cqh)}
  .solo #reader:before,.solo #reader:after{display:none}
  #invite:hover{outline:2px solid #ffedb0;border-radius:5px}
    section,#dock,#full,#history,#activity,#chat,#detail{font-family:WhalePixel,sans-serif;font-synthesis:none;font-weight:400}
  header,header button,.voice,#detail .row,#chat button,#expand{font-weight:400}
  h1{font-size:clamp(18px,2cqw,24px);letter-spacing:0;font-weight:400}
  header,#activity,#report,.voice,#chat,#detail{font-size:clamp(14px,1.5cqw,18px)}
  #report.greeting{font-size:clamp(15px,1.6cqw,20px);padding:.45em .7em}
  #report #expand{border:0;color:#31594d;background:#dceada;padding:.16em .44em;font-size:1em;box-shadow:0 2px #a6bdaa}
  #report,#reader,header button,#chat,#chat button,#close{border-radius:2px}
  #report{box-shadow:0 2px #b8ab96;border-color:#998e7d}
  #history strong:not(.author),#full strong{color:#245e52;text-shadow:.4px 0 currentColor}
  @container(max-width:700px){header,#activity,#detail,#report,#chat,.voice{font-size:12px}h1{font-size:16px}#report.greeting{font-size:14px}}
  #activity.failed{background:#ffedd9;color:#903f29;border-bottom-color:#e1b58d}
  #corner{position:absolute;right:1.5%;top:2.5%;display:flex;gap:8px;z-index:3}
  #corner button{min-height:30px;border-radius:5px;box-shadow:none}
  #corner:has(#exit:not([hidden])){right:2px;top:6px}
  #corner #exit{width:28px;height:28px;min-height:28px;min-width:0;padding:6px;background:transparent;color:#2b4c57;opacity:.8}
  #corner #exit svg{width:100%;height:100%;shape-rendering:crispEdges}
  main.lit #corner #exit,main.solo:has(#powerRight[aria-pressed=true]) #corner #exit{color:#f0fffd}
  #corner #exit:is(:hover,:focus-visible){opacity:1;background:#93b5bc40;outline:none}
  #corner #exit:focus-visible{outline:1px dashed currentColor}
  #detail nav{display:flex;width:auto;justify-content:start;gap:10px;margin:.6em 0}
  #detail nav button{font-size:14px;border:none;padding:6px}
  #detail nav button[aria-expanded=true]{background:#d9ebe0}
  main:has(#detail:not([hidden])) #report{visibility:hidden}
  @container(max-width:560px){#corner{gap:3px}#corner button{font-size:12px}}
  #loungers .slot{position:absolute;background:transparent;outline:none;border:0;box-shadow:none}
  #loungers .slot:focus-visible{outline:2px solid #fff5ba}
  #loungers .slot.live:focus-visible{outline:none}
  #full,#history{font-family:system-ui,sans-serif;font-size:clamp(14px,1.5cqw,18px);font-synthesis:weight}
  #full code,#history code{font-family:ui-monospace,monospace}
  #terminalText{position:absolute;inset:2% max(34.6%,calc(33.333% + 26px)) 69%;margin:0;display:flex;align-items:center;overflow:hidden;background:none;border:0;user-select:text;color:#d0ffed;white-space:pre-wrap;overflow-wrap:anywhere;font:clamp(12px,min(1.35cqw,3.4cqh),18px)/1.35 WhalePixel,monospace;text-shadow:0 1px 2px #15384280}
  .solo #terminalText{left:24%;right:max(24%,calc(22.5% + 26px));bottom:52%;font-size:clamp(12px,min(1.8cqw,3.6cqh),20px)}
  #terminalText span{display:block;width:100%;min-width:0;line-height:round(up,1.35em,1px);max-height:100%;max-height:round(down,100%,1lh);overflow:auto;overscroll-behavior:contain;padding-right:clamp(6px,1.3cqw,18px);scrollbar-width:auto;scrollbar-color:auto}
  #terminalText span::-webkit-scrollbar{width:4px}
  #terminalText span::-webkit-scrollbar-thumb{background:#a5dddba6}
  #glass{position:absolute;inset:1% 33.75% calc(72.6% - var(--drop,0%));padding:0;background:none;outline:none}
  .solo #glass{inset:1.3% 23% calc(54.8% - var(--drop,0%))}
  #glass:focus-visible{outline:1px dashed #a8eadf;outline-offset:-3px}
  #terminalText.music{pointer-events:none}
  #terminalText.music span,main:has(#terminalText.music:not([hidden])) #report{display:none}
  #terminalText b{display:block;font-weight:400;text-wrap:pretty}
  #terminalText b:before{content:'› ';color:#ffdb94}
  #terminalText small{display:block;color:#f4f8fa;font-size:.92em;line-height:inherit}
  #terminalText span:empty:after{content:"";display:block;margin:auto;width:1.3em;height:3px;background:#a4c8c6}
  main.carrying #report.action{bottom:calc(59% - var(--forward,0%));z-index:2}
  main.solo.carrying #report.action{left:auto;right:61%;top:calc(46% + var(--forward,0%));bottom:auto;transform:translateY(-50%);max-width:38%}
  main.solo.carrying #report.action:after{left:100%;top:50%;transform:translateY(-50%);border-color:transparent transparent transparent #fffaf0}
  main.solo.carrying #report.action:is(:hover,:focus):after{border-left-color:#ffe2a5}
  main:not(.solo).carrying #report.action:not(.waiting){left:44%;--tail:75%}
  #power{--sill:72.59%;--left:66.6667%;--center:33.3333%;--right:16.6667%}
  .solo #power{--sill:54.78%;--left:77.5%;--center:22.5%;--right:0%}
  #power button{position:absolute;bottom:calc(var(--sill) - var(--drop,0%));margin:0 2px 1px 0;width:26px;height:26px;padding:5px;z-index:2;color:#34586680;background:transparent;outline:none;box-shadow:none}
  #power svg{width:100%;height:100%;fill:currentColor;pointer-events:none;shape-rendering:crispEdges}
  #power button:hover,#power button:focus-visible{color:#214650}
  #power button:focus-visible{outline:1px dashed currentColor;outline-offset:-3px}
  main.lit #power button{color:#dbf9ff88}
  main.lit #power button:hover{color:white}
  main #power button[aria-pressed=true]{color:#52ffa1;filter:drop-shadow(0 0 1px #103e34) drop-shadow(0 0 3px #19fe9277)}
  #powerLeft{right:var(--left)}
  #powerCenter{right:var(--center)}
  #powerRight{right:var(--right)}
  #goal{--glass-height:32.22cqh;--inset:1.35cqw;--pane:16.6667%;--outer:16.6667%;--pad:clamp(8px,2cqh,16px)}
  .solo #goal{--glass-height:53.16cqh;--inset:1.8cqw;--pane:22.5%;--outer:0%;--pad:36px}
  #goalPhase,#goalText{position:absolute;margin:0;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:none;color:#f3fbfa;text-shadow:0 1px 2px #122f41;overflow-wrap:anywhere}
  #goalPhase{left:calc(var(--outer) + var(--inset));top:calc(var(--glass-height)/2);transform:translateY(-50%);width:calc(var(--pane) - var(--inset)*2);gap:clamp(5px,1.6cqh,14px);font:clamp(12px,min(1.5cqw,3.2cqh),20px)/1.4 WhalePixel,sans-serif}
  #goalPhase svg{width:clamp(24px,min(4cqw,10cqh),58px);height:auto;shape-rendering:crispEdges;filter:drop-shadow(0 2px #13283370)}
  #goalPhase:is(:hover,:focus-visible){color:#9ff9db;outline:none;text-decoration:underline;text-underline-offset:4px}
  #goalText{right:calc(var(--outer) + var(--inset));top:var(--pad);width:calc(var(--pane) - var(--inset)*2);height:calc(var(--glass-height) - var(--pad) - 28px);font:clamp(12px,min(1.32cqw,2.8cqh),17px)/1.5 WhalePixel,sans-serif}
  #goalText span{display:block;width:100%;min-height:0;line-height:round(up,1.5em,1px);max-height:100%;max-height:round(down,100%,1lh);white-space:pre-line;overflow:auto;overscroll-behavior:contain;user-select:text;padding-right:5px;scrollbar-width:auto;scrollbar-color:auto}
  #goalText span::-webkit-scrollbar{width:3px}
  #goalText span::-webkit-scrollbar-thumb{background:#a5dddba6}
  #goalText span:focus-visible{outline:1px dashed #b8fcdf;outline-offset:3px}
  main:has(#reader:not([hidden])) :is(#goal,#power){display:none}
  @container(max-height:360px){#power button{width:22px;height:22px}#goalPhase{top:calc(var(--glass-height)/2 - 5px);gap:3px}}
  @container(max-height:265px){#goalPhase svg{display:none}#goalText{height:max(19px,calc(var(--glass-height) - var(--pad) - 24px))}}
  #history .outcome{display:block;color:#747e89;font-size:.86em;text-align:center;margin:1em 0}
  #notebook:hover{background:#ffefaa26;box-shadow:0 0 10px #ffe9a880}
  #back{width:32px;height:32px;padding:0;font:22px/1 system-ui;background:#fffaf0;color:#33494b;border-radius:5px}
  #report.waiting #excerpt:before{content:"";display:inline-block;background:#188879;width:.56em;height:.56em;margin-right:.5em;vertical-align:.1em;border-radius:50%}
  #history{font-size:clamp(14px,1.3cqw,16px);scrollbar-color:#c7cdd5 transparent}
  #history .msg{color:#1f2329;overflow-wrap:anywhere;line-height:1.7;text-align:left}
  #history .msg.mine{box-sizing:border-box;margin-left:auto;width:fit-content;max-width:80%;padding:.68em 1em;border-radius:1.3em;background:#e6f2ff;color:#112c4c}
  #history .msg>:first-child{margin-top:0}
  #history .msg>:last-child{margin-bottom:0}
  #history .msg strong{color:inherit;text-shadow:none}
  #history .msg a{color:#225ea8}
  #history .msg :not(pre)>code{background:#18243512;padding:.1em .32em;border-radius:5px}
  </style>
  <button id="dock" hidden><canvas width="32" height="32"></canvas></button>
  <section hidden role="region" aria-label="鲸鱼事务所" tabindex="-1">
    <div class="cabinet"><canvas hidden id="mark" width="32" height="32"></canvas>
    <main><canvas width="1440" height="810" aria-label="动物智能体办公室"></canvas>
    <div id="power" hidden></div>
    <div id="goal" hidden><button id="goalPhase" title="回到原会话管理目标"><svg viewBox="0 0 24 24" aria-hidden="true"></svg><span></span></button><div id="goalText"><span role="region" aria-label="目标内容" tabindex="0"></span></div></div>
    <div id="corner"><button id="again" hidden>再来一局</button><button id="back" hidden aria-label="关闭游戏" title="关闭游戏">×</button><button id="step" hidden>下一幕</button><button id="exit"><svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M1 2h14v2H1zM7 6h2v2H7zM5 8h6v2H5zM3 10h4v2H3zm6 0h4v2H9zM1 12h4v2H1zm10 0h4v2h-4z"/></svg></button></div><div id="spots"></div><div id="loungers"></div>
    <button id="report" class="voice" aria-live="polite" aria-expanded="false" aria-controls="reader"><span id="excerpt"></span><span id="expand" hidden>展开全文</span></button>
    <article id="reader" hidden aria-label="座头鲸的回复"><div id="readerTop"><span class="grow"></span><button id="fold" aria-label="关闭这条回复">×</button></div><div id="full" tabindex="0"></div></article>
    <div id="command" role="region" aria-label="对话记录" hidden>
      <article id="history" tabindex="0"></article>
    </div>
    <aside id="detail" hidden><div class="row"><b id="title" class="grow"></b><button id="close">关闭 ×</button></div><nav><button id="team"></button></nav><div id="items"></div></aside></main>
</div>
  </section>`
  const $=s=>dom.querySelector(s), section=$('section'), canvas=$('main canvas'), c=canvas.getContext('2d')
  const power=$('#power'),sideOn=[false,false]
  const toggles=['Left','Center','Right'].map((side,i)=>{
    const el=document.createElement('button')
    el.id='power'+side
    el.type='button'
    el.title=['左窗 · 目标状态','中央窗 · 主管电脑投屏','右窗 · 目标内容'][i]
    el.setAttribute('aria-label',el.title+'电源')
    el.setAttribute('aria-pressed','false')
    el.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7 1h2v7H7zM4 3h2v2H4zm6 0h2v2h-2zM2 5h2v6H2zm10 0h2v6h-2zM4 11h2v2H4zm6 0h2v2h-2zM6 13h4v2H6z"/></svg>'
    el.onclick=()=>{
      if(i===1){monitor.click();return}
      const n=i/2
      sideOn[n]=!sideOn[n]
      syncWindows()
    }
    power.append(el)
    return el
  })
  function syncWindows(){
    toggles[0].setAttribute('aria-pressed',String(sideOn[0]))
    toggles[2].setAttribute('aria-pressed',String(sideOn[1]))
    $('#goalPhase').hidden=power.hidden||!sideOn[0]
    $('#goalText').hidden=power.hidden||!sideOn[1]
    if(paused&&!section.hidden){moveOffice(0);draw()}
  }
  // The left pane links to DSH's own controls. The right pane is a reader.
  const statusArt={
    pending:'<path fill="#d5fff2" d="M4 2h16v2H4zm0 18h16v2H4zM6 4h2v4h2v2h2v4h-2v2H8v4H6v-5h2v-2h2v-2H8V9H6zm12 0h-2v4h-2v2h-2v4h2v2h2v4h2v-5h-2v-2h-2v-2h2V9h2z"/><path fill="#ffdc88" d="M8 5h8v2H8zm2 2h4v2h-4zm1 4h2v2h-2zm0 4h2v2h3v2H8v-2h3z"/>',
    active:'<path fill="#d5fff2" d="M5 2h2v18h4v2H2v-2h3z"/><path fill="#7df7c4" d="M7 3h8v2h6v10h-7v-2H7z"/><path fill="#338c86" d="M14 5h2v8h-2z"/>',
    paused:'<path fill="#ffdc88" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',
    blocked:'<path fill="#ffac83" d="M8 2h8v2h3v3h2v10h-2v3h-3v2H8v-2H5v-3H3V7h2V4h3z"/><path fill="#423340" d="M11 6h2v8h-2zm0 10h2v2h-2z"/>'
  }
  function showGoal(phase,objective){
    const goal=$('#goal'),text=$('#goalText span')
    goal.hidden=!phase||!objective
    if(goal.hidden){
      $('#goalPhase span').textContent=text.textContent=''
      sideOn.fill(false);syncWindows();return
    }
    const status=/受阻|blocked/i.test(phase)?'blocked':/暂停|paused/i.test(phase)?'paused':/待继续|resume/i.test(phase)?'pending':'active'
    $('#goalPhase svg').innerHTML=statusArt[status]
    $('#goalPhase span').textContent=phase
    if(text.textContent!==objective){text.textContent=objective;text.scrollTop=0}
  }
  $('#goalPhase').onclick=()=>switchView(false)
  const goalReader=$('#goalText span')
  function alignRows(el){
    if(el.scrollTop<=0||!el.clientHeight)return
    const row=parseFloat(getComputedStyle(el).lineHeight)
    if(row>0)el.scrollTop=Math.round(el.scrollTop/row)*row
  }
  const readerSize=new ResizeObserver(()=>alignRows(goalReader))
  readerSize.observe(goalReader)
  goalReader.addEventListener('scrollend',()=>alignRows(goalReader))
  const ink='#484450',wood='#ac5b49',gold='#ffc27e',cream='#fff0c8',mint='#87ebc0'
  const colors=['#f2aa73','#fff2d8','#a79bd0','#f2d187','#eca3a6','#a0cbdc','#ca9677','#99cdb0','#f5e0b7']
  function box(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function frame(x,y,w,h,color,edge=ink){
    box(x+2,y,w-4,h,edge);box(x,y+2,w,h-4,edge)
    box(x+2,y+2,w-4,h-4,color)
  }
  // Bound the cache even in sessions with hundreds of different task labels.
  const labels=new Map()
  function cachedLabel(key,compute){
    if(labels.has(key))return labels.get(key)
    if(labels.size>=128)labels.clear()
    const value=compute()
    labels.set(key,value)
    return value
  }
  function label(x,y,txt,color,size=5,max=94){
    c.save();c.scale(1/3,1/3);c.fillStyle=color;c.font=Math.round(size*3)+'px WhalePixel, sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    const clipped=cachedLabel(studioFont.status+':'+size+':'+max+':'+txt.length+':'+txt.slice(0,128),()=>{
      const chars=Array.from(txt.slice(0,128))
      let n=0
      while(n<chars.length&&c.measureText(chars.slice(0,n+1).join('')).width<=max*3-14)n++
      const prefix=chars.slice(0,n).join('')
      return prefix+(prefix.length<txt.length?'…':'')
    })
    c.fillText(clipped,x*3,y*3);c.restore()
  }
  function softFrame(x,y,w,h,color,edge='#827d79'){
    box(x+1,y,w-2,h,edge);box(x,y+1,w,h-2,edge)
    box(x+1,y+1,w-2,h-2,color)
  }
  function plant(x,y){
    box(x-1,y-22,3,14,ink)
    for(let i=0;i<5;i++){
      let a=x+(i%2?4:-10),b=y-15-i*3
      box(a,b,8,5,'#295364');box(a+1,b-2,6,4,i%2?'#51a58b':'#78b783');box(a+2,b-2,3,2,'#c1d582')
    }
    softFrame(x-8,y-12,16,13,'#db8360');box(x-7,y-10,14,3,gold);box(x-5,y-6,2,4,cream)
  }
  function mug(x,y,t){
    box(x+3,y-5,4,4,cream);box(x+4,y-4,2,2,wood);box(x-3,y-6,7,6,cream);box(x-2,y-5,5,1,wood)
    for(let j=0;j<3;j++)box(x+Math.sin(t*3+j)*1.5,y-9-(j*3+t*4)%10,1,2,'#fff5dc99')
  }
  let proportion=1,boardWidth=1440,boardHeight=810
  const squeeze=()=>Math.min(1,proportion)
  function pet(x,y,i,t,action){
    const fur=colors[i%9],blink=(t+i*1.71)%4.7<.16, bob=action==='walk'?Math.round(Math.sin(t*4+i)):0
    c.save();c.translate(Math.round(x),Math.round(y+bob));c.scale(1,Math.min(1,1/proportion))
    const ear=(x,y,w,h)=>frame(x,y,w,h,fur)
    for(let side of [-1,1]){
      const a=side*9
      if(i===1||i===4){ear(a-3,-24,8,15);box(a,-21,2,8,'#f79798')}
      else if(i===3||i===6||i===8){ear(a-6,-17,12,12);box(a-2,-13,4,4,wood)}
      else if(i===7)ear(a-4,-17,9,10)
      else {ear(a-4,-19,9,13);box(a-2,-20,5,4,ink);box(a-1,-17,3,6,fur);box(a-1,-14,3,3,'#e07378')}
    }
    frame(-11,4,22,15,['#7099ad','#c88382','#75a997','#cf9269'][i%4])
    frame(-15,-12,30,21,fur);box(-11,-13,22,5,fur);box(-13,-10,26,15,fur)
    if(i===0||i===5)for(let j=-4;j<=4;j+=4)box(j-1,-12,2,j?4:6,wood)
    if(i===8||i===6)box(-6,0,12,6,cream)
    for(const s of [-1,1]){
      if(i===8)frame(s*7-6,-8,12,11,'#685569')
      box(s*7-2,-4,4,blink?1:5,'#302538')
      if(!blink)box(s*7-1,-4,1,2,cream)
      box(s*10-2,2,4,2,'#df9481')
      frame(s*8-4,10+(action==='work'?Math.sin(t*8+s)*2:0),9,8,fur)
    }
    box(-1,0,3,2,ink);box(-2,2,5,1,ink)
    if(i===speaker&&clock<sayingUntil&&Math.sin(clock*24)>0){
      box(-2,2,5,4,ink);box(-1,4,3,2,'#f58b81')
    }
    if(i===2||i===5){box(-17,-7,4,11,mint);box(13,-7,4,11,mint);box(-13,-15,26,2,ink)}
    if(action==='wave'){
      const lift=Math.round(2*Math.sin(t*13))
      frame(-20,1+lift,9,11,fur);box(-17,4+lift,3,3,'#eb9a84')
    }
    if(action==='play'){frame(-10,7,20,10,'#777285');box(-7,10,4,2,mint);box(4,10,2,2,gold)}
    if(action==='sip')mug(1,10+Math.sin(t*2)*4,t)
    if(action==='nap'&&i!==8){label(15,-19-(t*3)%8,'zZ',cream,6)}
    c.restore()
  }
  // A silent pixel turntable. Only the scene clock drives the record and bars.
  function musicScreen(t,h){
    c.save()
    c.beginPath();c.rect(162,2,156,h-2);c.clip()
    c.globalAlpha=ease((travel-.23)/.77)
    c.translate(162,2);c.scale(1,(h-2)/84)
    const bg=c.createLinearGradient(0,0,156,84)
    bg.addColorStop(0,'#292946');bg.addColorStop(.6,'#173d4e');bg.addColorStop(1,'#1d2b44')
    box(0,0,156,84,bg)
    const beat=t*1.6,pulse=Math.pow(1-beat%1,3)
    const wave='#79f3c0',lemon='#ffe09a',coral='#ff937a'
    for(let i=0;i<24;i++){
      const x=i*47%153,y=i*19%80
      box(x,y,1,1,'#89d9cd40')
    }
    const star=(x,y,color)=>{
      box(x-2,y,5,1,color);box(x,y-2,1,5,color)
    }
    // Keep the grooves circular even in a wide or tall conversation pane.
    c.save()
    c.translate(38,42)
    const ratio=proportion*(h-2)/84
    c.scale(Math.min(1,ratio),Math.min(1,1/ratio))
    const disc=(r,color)=>{
      for(let y=-r;y<=r;y++){
        const w=Math.round(Math.sqrt(r*r-y*y))
        box(-w,y,2*w+1,1,color)
      }
    }
    disc(30+Math.round(2*pulse),'#376671');disc(29,'#7ce3c9');disc(28,'#12192e')
    for(let r=26;r>=14;r-=4){disc(r,'#30364d');disc(r-1,'#141c32')}
    for(let a=0;a<2;a++){
      for(let r=13;r<28;r++){
        const angle=t*2.05+a*Math.PI
        for(let j=-2;j<=2;j++){
          box(Math.cos(angle+.05*j)*r,Math.sin(angle+.05*j)*r,1,1,j===-1?'#9194aa':'#575a76')
        }
      }
    }
    disc(11,coral);disc(9,'#ed795e');disc(5,lemon);disc(2,'#27223d')
    box(Math.cos(t*2.05)*7-1,Math.sin(t*2.05)*7-1,3,3,'#fff1ba')
    c.restore()
    // A jointed silver tonearm and stylus.
    const px=38+Math.round(16*Math.min(1,ratio))
    box(65,12,6,7,'#0f2034');box(66,13,4,4,lemon)
    box(67,17,2,20,'#bee0db')
    for(let x=68;x>px;x--)box(x,37+Math.round(11*(68-x)/(68-px)),2,2,'#bee0db')
    box(px-2,46,6,5,'#354868');box(px-2,46,5,3,lemon)
    for(let i=0;i<16;i++){
      const x=79+i*4
      const level=Math.round(2+2*(1+Math.sin(i*.92+t*4.5))+2*(1+Math.cos(i*.51-t*3))+(2+2*Math.cos(i*.4))*pulse)
      for(let j=0;j<12;j++)box(x,58-3*j,3,2,j>=level?'#ffffff0e':j>8?coral:j>5?lemon:wave)
      box(x,56-level*3,3,1,'#fff1c4')
    }
    for(let i=0;i<2;i++){
      const x=85+i*37,y=17+Math.round(2*Math.sin(beat*2+i))
      box(x,y,4,3,wave);box(x+3,y-7,1,8,wave);box(x+4,y-7,3,2,wave)
    }
    star(104,13+Math.round(pulse*2),lemon);star(11,12,wave)
    c.restore()
  }
  function room(t){
    const sky=c.createLinearGradient(0,0,0,81)
    ;['#b7d5e2','#cde1e8','#f5e2d4','#fff0d6'].forEach((v,i)=>sky.addColorStop(i/3,v))
    box(0,0,480,90,sky)
    for(let j=-16;j<=16;j++) {
      let w=Math.round(Math.sqrt(270-j*j)*squeeze());box(353-w,29+j,w*2,1,'#fff2d7')
    }
    for(let i=0;i<6;i++){
      let x=(i*149+t*.48)%560-70,y=10+i*19%36
      box(x,y,47,2,'#fff1e47a');box(x+12,y-3,28,4,'#fff1e470');box(x+23,y-6,10,5,'#fff1e470')
    }
    for(let l=0;l<2;l++)for(let j=0;j<33;j++){
      let x=j*16-l*6,y=44+l*10+(j*37+l*13)%25
      box(x,y,17,40,l?'#b6c6ce':'#d3d8db');box(x+3,y-4,8,4,l?'#b6c6ce':'#d3d8db')
      if(j%4===1)box(x+7,y-13,1,10,'#becbd0')
      for(let a=2;a<15;a+=5)for(let b=y+3;b<78;b+=6)if((a+b*j)%7<1)box(x+a,b,3,3,l?'#f6ddc1':'#e1c9c4')
    }
    // Tint the glass behind the furniture. Keep the skyline and sunset visible.
    const cast=travel>0,extra=paneDrop(deskMotion)
    const left=paneDrop(sideMotion[0]),right=paneDrop(sideMotion[1])
    if(cast){
      c.save();c.globalAlpha=travel
      const tint=c.createLinearGradient(0,0,0,74)
      tint.addColorStop(0,'#1b384eb0');tint.addColorStop(1,'#29495791')
      box(0,0,480,74+extra,tint)
      const film=c.createLinearGradient(0,0,0,78)
      film.addColorStop(0,'#102f44b0');film.addColorStop(.55,'#1438499c');film.addColorStop(1,'#23495958')
      box(160,0,160,74+extra,film)
      for(const x of [127,303,373]){
        for(let y=2;y<74+extra;y+=2){
          const dx=x-Math.floor(y*.46)
          box(dx,y,6,2,'#e0ffff0b');box(dx+8,y,1,2,'#e0ffff0e')
        }
      }
      c.restore()
    }
    if(!terminalText.hidden&&terminalText.classList.contains('music'))musicScreen(t-musicStart,74+extra)
    if(!power.hidden){
      for(let i=0;i<2;i++)if(sideOn[i]){
        const shade=c.createLinearGradient(0,0,0,74)
        shade.addColorStop(0,'#112e41bf');shade.addColorStop(1,'#2149588f')
        box(i?320:80,0,80,74+(i?right:left),shade)
      }
    }
    for(let x=0;x<=480;x+=80){
      if(x===240)c.globalAlpha=1-travel
      const height=74+(x<160?left:x>320?right:extra)
      box(x-2,0,4,height,cast?'#667d85':'#b5baba');box(x-1,0,2,height,cast?'#9caeb2':'#ebe9dc')
      c.globalAlpha=1
    }
    box(0,0,480,2,'#e4e5dc')
    for(const [x,w,drop] of [[0,158,left],[158,164,extra],[322,158,right]]){
      box(x,74+drop,w,18-drop,'#b6b5ab')
      box(x,76+drop,w,4,'#fbf0da')
    }
    box(0,89,480,181,'#e4ceb3')
    const boards=['#f0dfc8','#efdbc2','#f4e3cc','#f1dec5']
    for(let j=0;j<9;j++)for(let k=-1;k<5;k++){
      const y=89+j*23,x=k*126+(j*47)%126
      box(x,y,125,22,boards[(j+2*k+4)%4])
      box(x,y,125,1,'#fff6e450')
    }
    // Sunlight falls across the floor in stepped strips.
    for(let y=91;y<270;y+=3)for(let x=0;x<480;x+=80){
      const alpha=.21*(270-y)/179
      box(x+5-Math.floor((y-91)*.45),y,68,3,'rgba(255,248,210,'+alpha+')')
    }
    for(let x of [40,440]){
      box(x,0,1,21,'#988f82');softFrame(x-6,18,14,8,'#92aea6');softFrame(x-10,23,22,6,'#92aea6');box(x-7,28,16,3,cream)
      let g=c.createRadialGradient(x,30,1,x,30,36);g.addColorStop(0,'#ffd57045');g.addColorStop(1,'#ffd57000');box(x-36,20,72,50,g)
    }
  }
  function furnishingPose(i){
    const {distance,lift}=sideMotion[i],alone=solo()
    return {
      x:i?410+(alone?0:24*distance):66-(alone?0:24*distance),
      y:(alone?171+55*distance:90)-lift,
      scale:i?(alone?1.26:.8):(alone?2.2:1.05)
    }
  }
  const cabinet=()=>furnishingPose(1)
  function drawCabinet(){
    const machine=cabinet()
    c.save();c.translate(machine.x,machine.y);c.scale(machine.scale*squeeze(),machine.scale)
    box(-19,-1,41,3,'#92674e22')
    softFrame(-19,-59,38,60,'#b6cbc3')
    softFrame(-16,-56,32,10,'#fff0cc');label(0,-51,'PLAY','#5b625c',6)
    softFrame(-16,-45,32,24,'#32454d')
    if(arcade&&!game){
      games.forEach((name,i)=>{
        const y=-38+10*i
        if(choice===i){
          const offset=(fromChoice-choice)*10*Math.max(0,1-(performance.now()-choiceAt)/cursorSlideMs)
          for(let j=0;j<3;j++)box(-14+j,y+offset-2+j,1,5-2*j,'#fff')
        }
        label(1.5,y,name,'#fff',5.65,29)
      })
    }else{
      box(-13,-42,26,1,'#465961');box(-2,-34,4,1,'#65767a')
    }
    box(-17,-20,34,4,'#ffe5bf');box(-9,-23,2,4,ink);box(-10,-24,4,3,'#d58266')
    box(6,-22,5,2,'#f5ac6d');box(-4,-11,8,2,'#819891')
    c.restore()
  }
  function furnishing(t){
    const {x,y,scale}=furnishingPose(0)
    // One plant and a playable cabinet frame the supervisor's desk.
    c.save();c.translate(x,y);c.scale(scale*squeeze(),scale)
    box(-12,-1,23,3,'#92674e20');plant(0,0);c.restore()
    c.save()
    c.translate(240,36*travel);c.scale(squeeze(),1);c.translate(-240,0)
    if(!solo()){c.translate(240,184);c.scale(.60,.71);c.translate(-240,-193)}
    {
      box(129,168,222,54,'#c7b69c55')
      box(129,166,222,54,'#acc6b5')
      box(132,169,216,48,'#deead5');box(133,170,214,46,'#b9d0bf')
      for(let y=167;y<220;y+=4){box(125,y,4,2,'#fff3d8');box(351,y,4,2,'#fff3d8')}
    }
    c.restore()
  }
  const seats=Array(8).fill(null), moves=new Map()
  let state={agents:[],tasks:[]},clock=0,last=0,raf,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,collapsed=false,view='',prior,root
  let activeSeats=[]
  const solo=()=>!activeSeats.length
  // Use the same positions for visible desks, walk-in targets and hit areas.
  const deskScale=i=>i===8?(solo()?1.8:1.34):.94
  const point=i=>{
    if(i===8)return [240,(solo()?146.8:151)+36*travel-lift]
    const active=activeSeats,j=active.indexOf(i)
    const side=j%2?1:-1,rank=Math.floor(j/2)
    const count=Math.ceil((active.length-j%2)/2)
    if(count===1)return [240+side*139,171]
    if(count===2)return [240+side*139,rank?223:139]
    if(count===3&&rank===2)return [240+side*139,223]
    return [240+side*(rank%2?192:109),rank>=2?223:139]
  }
  // The lounge and arcade only consume snapshots. No commands go to a session.
  let arcade=false,game=null,headline='',held=new Set()
  const guests=fishNames.map((name,i)=>({
    name,id:'local-play-'+i,local:true,status:'待命',
    task:['我来查资料','我负责写代码','我来画设计稿','我最爱找漏洞','我来写文案','我擅长分析数据','我帮大家审代码','我负责上线检查'][i]
  }))
  const toolLabel=name=>({
    create_goal:'创建目标',web_fetch:'读取网页',job_output:'查看任务输出',apply_patch:'修改文件',present:'展示文件',bash:'执行命令',read:'读取文件',write:'写入文件',edit:'编辑文件',skill:'加载技能',
    subagent:'派发子任务',spawn_agent:'派发子任务',list_agents:'查询智能体',list_subagent_models:'查询可用模型',
    get_goal:'查看目标',wait_agent:'等待子智能体',web_search:'搜索网页',todo_write:'更新待办'
  })[name]||name||'调用工具'
  const currentCall=()=>state.running?state.activity?.active?.[0]:null
  const screenText=a=>[...new Set([a.detail,a.description])].filter(v=>v&&v!==toolLabel(a.name)).join('  ·  ')
  function waitText(){
    const names=activeSeats.map(i=>seats[i].name)
    if(!names.length)return '等待回信'
    return '等回信 · '+names.slice(0,2).join('、')+(names.length>2?'等 '+names.length+' 位':'')+'工作中'
  }
  function workerAction(a){
    const p=a.progress
    return p?.call?toolLabel(p.call.name):p?.writing?'正在撰写':p?.step?'第 '+p.step+' 步':a.status
  }
  function failureText(run){
    if(run.failure)return run.failure.label+'。'+run.failure.hint
    return run.end==='aborted'?'已停止':'执行出错'
  }
  let introducing=!greeted,introStart=0
  const welcome='我是主管座头鲸，最多可以派 8 名员工为你工作。'
  function greetDone(){
    if(!introducing)return
    introducing=false;greeted=true

    speech();render()
  }
  let seenReply,waitingReply,dismissedReply,openedAt=0,restoring=true
  const replyId=(messages)=> {
    const last=messages?.at(-1)
    return last&&!last.user?last.seq??messages.length:null
  }
  function handleOutside(e){
    const editor=e.target?.closest?.(demo?'form input':'[data-composer-input], [data-composer-seat] textarea, [data-composer-seat] [contenteditable="true"]')
    if(editor&&(demo||editor.closest('[data-conversation-variant]')===host.closest('[data-conversation-variant]'))&&e.type!=='keydown'){
      hideTerminal()
      dismissedReply=replyId(state.messages)
      waitingReply=null
      fold()
      if(directing){directing=false;held.clear();render()}
      speech()
    }
    if(introducing&&!e.composedPath().includes(host))greetDone()
  }
  document.addEventListener('beforeinput',handleOutside,true)
  document.addEventListener('pointerdown',handleOutside,true)
  document.addEventListener('keydown',handleOutside,true)
  section.addEventListener('click',e=>{
    if(!$('#report').contains(e.target))greetDone()
  },true)
  let speaker=-1,sayingUntil=0,lastSpeech=''
  let directing=false,notice='',noticeTimer,scope,approvalKey=''
  function speakBoss(text){
    notice=text;clearTimeout(noticeTimer)
    noticeTimer=setTimeout(()=>{notice='';speech()},5500)
    speech()
  }
  const reader=$('#reader'),excerpt=$('#excerpt'),full=$('#full'),expand=$('#expand')
  function fold(focus=false){
    if(reader.hidden)return
    reader.hidden=true
    $('#report').setAttribute('aria-expanded','false')
    $('#report').style.visibility=''
    if(focus)$('#report').focus({preventScroll:true})
  }
  function measure(){
    if(!reader.hidden||$('#report').hidden||!excerpt.clientWidth)return
    if(introducing){expand.hidden=true;return}
    expand.hidden=true
    expand.hidden=!spokenImages.length&&!spoken.includes("![")&&excerpt.scrollHeight<=excerpt.clientHeight+1
  }
  let spoken='',reading='',spokenImages=[],historyKey,historyRows=[],historyScope
  const md=makeMarkdown({html:false,breaks:true,linkify:true})
  md.linkify.set({fuzzyLink:false})
  const raster=/^image\/(png|jpe?g|webp|gif|avif)$/i
  function parseReply(text){
    const tmp=document.createElement('template')
    tmp.innerHTML=md.render(text)
    return tmp.content
  }
  // Plain continuations of a plain paragraph need just one text-node append.
  // Anything that can change Markdown structure goes through the full parser.
  const rendered=new WeakMap()
  const plain=/^[\p{L}\p{N} ，。！？、；：]+$/u
  function appendPlain(target,text,images){
    const previous=rendered.get(target)
    if(!previous||!previous.tail||images.length||!text.startsWith(previous.text))return false
    const delta=text.slice(previous.text.length)
    if(!plain.test(delta))return false
    previous.tail.appendData(delta)
    previous.text=text
    return true
  }
  function rich(target,text,images=[],doc=parseReply(text)){
    for(const a of doc.querySelectorAll('a')){
      if(!/^(https?:\/\/|mailto:)/i.test(a.getAttribute('href'))){
        a.replaceWith(a.textContent+'（'+a.getAttribute('href')+'）');continue
      }
      a.target='_blank';a.rel='noopener noreferrer'
    }
    function picture(src,alt,ref){
      const btn=document.createElement('button')
      btn.className='picture';btn.type='button'
      const local=ref||/^data:image\/(png|jpe?g|webp|gif|avif);base64,/i.test(src)
      if(!local&&!/^https?:\/\//i.test(src))return document.createTextNode(alt+'（'+src+'）')
      btn.textContent=local?'图片加载中…':'加载图片 · '+alt
      async function load(){
        btn.disabled=true
        try{
          const img=new Image()
          img.alt=alt;img.referrerPolicy='no-referrer'
          if(ref){
            if(!raster.test(ref.mediaType))throw Error()
            const result=await platform.image(scope,ref)
            if(!result.ok||!btn.isConnected)throw Error()
            const url=URL.createObjectURL(new Blob([result.value.data],{type:ref.mediaType}))
            try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
          }else{img.src=src;await img.decode()}
          const area=target.closest('#history')
          const pin=area&&area.scrollHeight-area.scrollTop-area.clientHeight<24
          btn.replaceChildren(img);btn.title='点击放大或缩小'
          btn.onclick=()=>btn.classList.toggle('large')
          if(pin)area.scrollTop=area.scrollHeight
        }catch{btn.textContent=alt+' · 加载失败，点击重试'}
        btn.disabled=false
      }
      btn.onclick=load
      if(local)queueMicrotask(()=>{if(btn.isConnected)load()})
      return btn
    }
    for(const img of doc.querySelectorAll('img'))img.replaceWith(picture(img.getAttribute('src')||'',img.alt||'图片'))
    for(const ref of images)doc.append(picture('',ref.name||'图片',ref))
    // Keep identical blocks mounted so that scrolling and selections survive.
    let old=target.firstChild
    while(old&&doc.firstChild&&old.isEqualNode(doc.firstChild)){
      old=old.nextSibling
      doc.firstChild.remove()
    }
    while(old){const next=old.nextSibling;old.remove();old=next}
    target.append(doc)
    const last=target.lastElementChild
    const boundary=text.lastIndexOf('\n\n')
    const paragraph=boundary<0?text:text.slice(boundary+2)
    const simple=!images.length&&last?.tagName==='P'&&last.childNodes.length===1&&
      last.firstChild.nodeType===Node.TEXT_NODE&&last.firstChild.data===paragraph&&plain.test(paragraph)
    rendered.set(target,{text,tail:simple?last.firstChild:null})
  }
  function readCurrent(automatic=false){
    if(introducing){greetDone();return}
    if(!reader.hidden)return fold(true)
    if(directing)radio(false)
    reading=spoken;rich(full,reading,spokenImages)
    reader.hidden=false
    $('#report').style.visibility='hidden'
    $('#report').setAttribute('aria-expanded','true')
    full.scrollTop=0
    if(!automatic)full.focus({preventScroll:true})
  }
  function dismiss(){
    const id=replyId(state.messages)
    if(id!=null&&state.messages.at(-1).text===reading){
      dismissedReply=id;waitingReply=null;closedReplies.set(scope,id)
    }
    fold();speech()
    if(spoken===reading)$('#report').hidden=true
  }
  $('#fold').onclick=dismiss
  section.addEventListener('pointerdown',event=>{
    if(arcade&&!game&&event.target!==$('#invite'))leave()
    if(!reader.contains(event.target)&&!$('#detail').contains(event.target))fold()
    if(directing&&!$('#command').contains(event.target))radio(false)
  })
  function speech(textOnly=false){
    const boss=$('#report')
    boss.hidden=directing||!!game||arcade
    const latest=state.messages?.at(-1)
    if(approvalKey||state.activity?.failure||state.running||state.agents.some(a=>a.running)){introducing=false;greeted=true}

    $('#loungers').inert=false
    boss.classList.toggle('greeting',introducing)
    const run=state.activity
    const persistent=run?.failure?.persistent
    if(!demo&&!approvalKey&&!notice&&!state.running&&!persistent&&(
      !state.messages&&!state.unbound||restoring&&(latest||run?.end)
    ))boss.hidden=true
    const interrupted=!!run?.failure||['aborted','error'].includes(run?.end)
    const action=!notice&&!approvalKey&&currentCall()
    boss.classList.toggle('action',!!action)
    boss.classList.toggle('waiting',action?.name==='wait_agent')
    const answer=!action&&!approvalKey&&!notice&&latest&&!latest.user&&
      (!state.running||latest.live||run?.hasReply)&&!interrupted
    if(state.running&&!approvalKey&&!notice&&!answer&&!action)boss.hidden=true
    if(answer&&!introducing&&dismissedReply===replyId(state.messages)){
      boss.hidden=true
      if(textOnly)return
    }
    const text=introducing?welcome:approvalKey?'有一项操作等你审批，请核对详情。':notice||(
      action?(action.name==='wait_agent'?waitText():toolLabel(action.name)):answer?latest.text:interrupted?failureText(run):
      state.unbound?'先选择工作区，我们就能开始啦。':latest?.user?'收到，等我一下。':'今天想一起做点什么？')
    const images=answer&&!introducing?latest.images||[]:[]
    if(boss.hidden||action)fold()
    if(spoken!==text||JSON.stringify(images)!==JSON.stringify(spokenImages)){
      const before=spoken
      spoken=text;spokenImages=images
      let doc
      if(answer&&!reader.hidden){
        const pin=full.scrollHeight-full.scrollTop-full.clientHeight<28
        reading=spoken
        if(latest.live&&appendPlain(full,text,images)){
          excerpt.firstChild?.appendData(text.slice(before.length))
        }else{
          doc=parseReply(text)
        }
        if(doc){
          excerpt.textContent=doc.textContent.trim()+(images.length||doc.querySelector('img')?' [图片]':'')
          rich(full,reading,images,doc)
        }
        if(pin)full.scrollTop=full.scrollHeight
      }else{
        fold()
        doc=parseReply(text)
        excerpt.textContent=doc.textContent.trim()+(images.length||doc.querySelector('img')?' [图片]':'')
      }
    }
    measure()
    // Keep watching a short streaming reply until it outgrows the bubble.
    if(answer&&reader.hidden&&!expand.hidden&&excerpt.clientWidth&&waitingReply!=null&&waitingReply===replyId(state.messages)&&!boss.hidden&&!view&&!collapsed&&!introducing){
      waitingReply=null
      readCurrent(true)
    }
    const utterance=!boss.hidden?text:''
    if(lastSpeech!==utterance){
      lastSpeech=utterance;sayingUntil=clock+Math.min(4,utterance.length*.12)
      speaker=utterance?8:-1
    }
    if(textOnly)return
    $('#command').hidden=!directing
    syncProjection()
    $('#spots').hidden=!!game||!!arcade||directing
    $('#loungers').hidden=!!game||directing;locateCabinet()
    $('#step').hidden=!demo||!!arcade||directing||introducing
    $('#again').hidden=directing||!game?.finished
    $('#exit').hidden=!!game
    $('#back').hidden=directing||!game
  }
  function radio(open){
    if(open){hideTerminal();fold();detail('')}
    directing=open;held.clear();speech();render()
    if(open){history(true);$('#history').focus({preventScroll:true})}
    else section.focus({preventScroll:true})
  }
  $('#report').onclick=()=>readCurrent()

  function history(bottom){
    const area=$('#history')
    const list=state.messages||[]
    const key=JSON.stringify([state.activity?.end,state.activity?.failure?.label])
    if(!bottom&&scope===historyScope&&key===historyKey&&sameMessages(historyRows,list))return
    const pos=area.scrollTop,pin=bottom||area.scrollHeight-pos-area.clientHeight<24
    if(scope!==historyScope||!historyRows.length){area.replaceChildren();historyRows=[]}
    area.querySelector('.outcome')?.remove()
    // When the 40-message window rolls forward, keep the other rows mounted.
    let removedHeight=0
    if(list[0]?.seq!=null&&historyRows.length&&historyRows[0].seq!==list[0].seq){
      const offset=historyRows.findIndex(m=>sameMessage(m,list[0]))
      if(offset>0){
        removedHeight=area.children[offset].offsetTop-area.firstElementChild.offsetTop
        for(let i=0;i<offset;i++)area.firstElementChild.remove()
        historyRows=historyRows.slice(offset)
      }
    }
    for(let i=0;i<list.length;i++){
      const m=list[i],prior=historyRows[i]
      if(sameMessage(prior,m))continue
      const p=area.children[i]||document.createElement('article')
      if(m.live)p.dataset.live=String(m.seq)
      else delete p.dataset.live
      p.setAttribute('aria-label',m.user?'你':'座头鲸')
      p.className=m.user?'msg mine':'msg';p.style.display='block'
      if(!m.live||!prior?.live||prior.seq!==m.seq||!appendPlain(p,m.text,m.images||[]))rich(p,m.text,m.images)
      if(!p.parentNode)area.append(p)
    }
    while(area.children.length>list.length)area.lastElementChild.remove()
    historyRows=list.slice();historyScope=scope;historyKey=key
    if(!area.children.length)area.textContent='在输入框里发一条消息，开始今天的对话。'
    const run=state.activity
    if(run?.end==='aborted'||run?.failure){
      const note=document.createElement('small');note.className='outcome'
      note.textContent=run.failure?.label||'本轮已停止'
      area.append(note)
    }
    area.scrollTop=pin?area.scrollHeight:Math.max(0,pos-removedHeight)
  }
  function switchView(open){
    collapsed=!open;held.clear();platform.toggle(open);render()
    if(open)speech()
  }
  function approval(key){
    approvalKey=key;held.clear()
    if(key){fold();directing=false;view='';$('#detail').hidden=true;endPlay();notice=''}
    speech();render()
  }
  const games=['中国象棋','五子棋']
  const cursorSlideMs=240
  let choice=0,fromChoice=0,choiceAt=0
  function launch(i){
    if(arcade&&!game&&!section.hidden&&!approvalKey)startGame(i)
  }
  function selectGame(i){
    if(i!==choice){fromChoice=choice;choiceAt=paused?0:performance.now()}
    choice=i
    $('#invite').setAttribute('aria-label',games[i]+'，上下键切换，回车开始')
    draw()
  }
  const geometry=new WeakMap()
  function place(el,css){
    if(geometry.get(el)===css)return
    geometry.set(el,css)
    el.style.cssText=css
  }
  function locateCabinet(){
    const area=$('#invite')
    if(!area)return
    const {scale,x,y}=cabinet()
    area.classList.toggle('live',arcade)
    place(area,'left:'+((x-19*scale*squeeze())/4.8)+'%;top:'+((y-59*scale)/2.7)+'%;width:'+(38*scale*squeeze()/4.8)+'%;height:'+(60*scale/2.7)+'%')
    if(!arcade)area.setAttribute('aria-label','打开街机')
  }
  function hitGame(e){
    const r=$('#invite').getBoundingClientRect()
    const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
    return x<.08||x>.92||y<14/60||y>38/60?-1:y<26/60?0:1
  }
  function syncLounge(){
    locateCabinet()
    $('#back').hidden=!game
    $('#again').hidden=!game?.finished
    $('#step').hidden=!demo||!!arcade
    canvas.style.touchAction=game?'none':'auto'
    canvas.setAttribute('aria-label',game?games[game.kind]:'动物智能体办公室')

    speech()
  }
  function endPlay(){
    if(game)paused=game.officePaused
    arcade=false;game=null;held.clear()
  }
  function leave(note){
    endPlay()
    if(note)headline=note
    syncLounge();section.focus({preventScroll:true});render()
  }
  function openGames(){
    detail('');arcade=true;held.clear();syncLounge();render()
    $('#invite').focus({preventScroll:true});selectGame(choice)
  }
  $('#back').onclick=()=>leave()
  $('#again').onclick=()=>startGame(game.kind)
  // Signed pieces: positive is the human, at the bottom.
  const prices=[0,950,430,215,215,50000,470,105]
  function startBoard(){
    const b=Array(90).fill(0)
    ;[1,2,3,4,5,4,3,2,1].forEach((v,i)=>{b[i]=-v;b[81+i]=v})
    for(const i of [19,25,27,29,31,33,35]){b[i]=i<27?-6:-7;b[89-i]=-b[i]}
    return b
  }
  function can(b,i,j){
    const s=Math.sign(b[i]),x=i%9,y=i/9|0,u=j%9,v=j/9|0,dx=u-x,dy=v-y,a=Math.abs(dx),d=Math.abs(dy)
    if(!s||s*b[j]>0||i===j)return false
    const p=Math.abs(b[i])
    if(p===7)return !dx&&dy===-s||!dy&&a===1&&(s>0?y<5:y>4)
    if(p===2)return a*d===2&&!b[i+(a===2?dx/2:dy*4.5)]
    if(p===3)return a===2&&d===2&&(s>0?v>=5:v<5)&&!b[(i+j)/2]
    if(p===4||p===5&&b[j]!==-5*s)return u>=3&&u<=5&&(s>0?v>=7:v<=2)&&(p===4?a*d===1:a+d===1)
    if(a&&d||p===5&&a)return false
    const step=Math.sign(j-i)*(a?1:9)
    let count=0
    for(let k=i+step;k!==j;k+=step)if(b[k])count++
    return count===(p===6&&b[j]?1:0)
  }
  function check(b,s){
    const king=b.indexOf(5*s)
    return king<0||b.some((v,i)=>v*s<0&&can(b,i,king))
  }
  function legal(b,s,only=-1){
    const list=[]
    for(let i=0;i<90;i++)if(b[i]*s>0&&(only<0||i===only)){
      for(let j=0;j<90;j++)if(can(b,i,j)){
        const taken=b[j];b[j]=b[i];b[i]=0
        if(!check(b,s))list.push([i,j])
        b[i]=b[j];b[j]=taken
      }
    }
    return list.sort((a,z)=>prices[Math.abs(b[z[1]])]-prices[Math.abs(b[a[1]])])
  }
  function evaluate(b){
    return b.reduce((total,v,i)=>{
      const p=Math.abs(v),s=Math.sign(v),advance=s<0?i/9|0:9-(i/9|0)
      return total+s*(prices[p]+(p===7?advance*7+(advance>=5?75:0):p===2||p===1?advance*2-5*Math.abs(i%9-4):0))
    },0)
  }
  function chessAI(board){
    const b=board.slice(),stop=performance.now()+135
    let best,expired=false
    function search(s,depth,alpha,beta,root){
      if(performance.now()>stop){expired=true;return 0}
      if(!depth)return evaluate(b)*s
      const moves=legal(b,s)
      if(!moves.length)return -90000-depth
      for(const move of moves){
        const [i,j]=move,taken=b[j];b[j]=b[i];b[i]=0
        const score=-search(-s,depth-1,-beta,-alpha)
        b[i]=b[j];b[j]=taken
        if(expired)return 0
        if(score>alpha){alpha=score;if(root)root.move=move}
        if(alpha>=beta)break
      }
      return alpha
    }
    for(let depth=1;depth<=4;depth++){
      const root={}
      search(-1,depth,-Infinity,Infinity,root)
      if(expired)break
      best=root.move
    }
    return best||legal(b,-1)[0]
  }
  function runAt(b,i,s,dx,dy){
    const line=[i];let open=0
    for(const sign of [-1,1]){
      let x=i%15,y=i/15|0
      for(;;){
        x+=dx*sign;y+=dy*sign
        if(x<0||y<0||x>14||y>14)break
        const j=x+y*15
        if(b[j]!==s){if(!b[j])open++;break}
        line.push(j)
      }
    }
    return {line,open}
  }
  const axes=[[1,0],[0,1],[1,1],[1,-1]]
  function threat(b,i,s){
    let score=0
    for(const [x,y] of axes){
      const {line,open}=runAt(b,i,s,x,y),n=line.length
      if(n>=5)return 1e7
      score+=open===2?[0,2,45,1400,90000][n]:open?[0,1,7,100,3000][n]:0
    }
    return score
  }
  function fiveAI(b){
    const ranks=[]
    b.forEach((v,i)=>{
      if(!v)ranks.push([i,threat(b,i,-1)*1.12+threat(b,i,1)-Math.hypot(i%15-7,(i/15|0)-7)])
    })
    ranks.sort((a,z)=>z[1]-a[1])
    let high=-Infinity,pick
    for(const [i,rank] of ranks.slice(0,12)){
      b[i]=-1
      let risk=0
      b.forEach((v,j)=>{if(!v)risk=Math.max(risk,threat(b,j,1))})
      b[i]=0
      if(rank-risk*.75>high){pick=i;high=rank-risk*.75}
    }
    return [-1,pick]
  }
  const inFlight=g=>g?.motion&&g.motion.elapsed<g.motion.land
  function playMove(g,[i,j],s){
    const b=g.b
    // The engine commits once. The board replays the moving piece above the old target.
    const delay=s<0?(g.kind ? .09 : .16):0
    const duration=g.kind?(s<0 ? .31 : .16):(s<0 ? .51 : .24)
    g.motion=g.officePaused?null:{elapsed:0,delay,land:delay+duration,side:s,captured:b[j]}
    if(g.kind)b[j]=s
    else{b[j]=b[i];b[i]=0}
    g.last=[i,j];g.selected=null;g.options=[];g.turn=-s;g.time=0;g.ply++
    const win=g.kind?axes.map(([x,y])=>runAt(b,j,s,x,y).line).find(a=>a.length>=5):!legal(b,-s).length
    if(g.kind)g.line=win
    else g.check=check(b,-s)
    const key=b.join(',')+'/'+g.turn
    g.positions.push(key)
    if(win||(g.kind?!b.includes(0):g.positions.filter(p=>p===key).length>=3)){
      g.finished=true;g.note=!win?'和棋':s>0?'你赢了！':g.name+'胜出'
      if(!g.motion)syncLounge()
    }
  }
  function startGame(kind=0){
    game={kind,officePaused:game?.officePaused??paused,name:"电脑",b:kind?Array(225).fill(0):startBoard(),turn:1,selected:null,options:[],ply:0,positions:[],past:[]}
    paused=false;syncLounge();section.focus({preventScroll:true});render()
  }
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
  const layout=g=>g.kind?[128,23,16,15,15]:[136,18,26,9,10]
  canvas.onpointerdown=e=>{
    const g=game
    if(!g||paused||view||directing||approvalKey||e.button!==0)return
    const r=canvas.getBoundingClientRect(),unit=Math.min(r.width/480,r.height/270)
    const x=240+(e.clientX-r.left-r.width/2)/unit,y=135+(e.clientY-r.top-r.height/2)/unit
    if(y>=214&&y<=240&&x>=378&&x<=464&&g.past.length&&!g.finished){
      Object.assign(g,g.past.pop());g.motion=null;g.time=0;g.positions.length=g.ply;return
    }
    if(g.finished||g.turn<0||inFlight(g))return
    const [ox,oy,d,w,h]=layout(g),u=Math.round((x-ox)/d),v=Math.round((y-oy)/d),j=v*w+u
    if(u<0||u>=w||v<0||v>=h)return
    if(!g.kind&&g.b[j]>0){
      g.selected=g.selected===j?null:j
      g.options=g.selected===null?[]:legal(g.b,1,j).map(m=>m[1]);return
    }
    if(g.kind?g.b[j]:!g.options.includes(j))return
    g.past.push({b:g.b.slice(),ply:g.ply,turn:1,last:g.last,check:g.check,selected:null,options:[]})
    playMove(g,[g.kind?-1:g.selected,j],1)
  }
  function tick(dt){
    const g=game
    if(!g||view||directing||approvalKey||document.hidden)return
    if(g.motion){
      g.motion.elapsed+=dt
      if(g.motion.elapsed>=g.motion.land+.58){
        g.motion=null
        if(g.finished)syncLounge()
      }
    }
    if(g.finished||g.turn>0)return
    g.time+=dt
    if(g.time>.55)playMove(g,g.kind?fiveAI(g.b):chessAI(g.b),-1)
  }
  function drawBoard(g,t){
    const [ox,oy,d,w,h]=layout(g),X=i=>ox+i%w*d,Y=i=>oy+Math.floor(i/w)*d
    const wood='#f0c288',grid='#925939',red='#af3b32',dark='#303041'
    function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
    function stroke(x,y,u,v,color=grid,width=.55){
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    room(t)
    box(0,0,480,270,'#251e35b8')
    c.translate(240,135)
    c.scale(Math.min(1,proportion),Math.min(1,1/proportion))
    c.translate(-240,-135)
    frame(111,6,258,260,'#95533c')
    frame(114,8,252,254,wood,'#f8da9c')
    for(let y=12;y<260;y+=4)box(118+y*43%135,y,62+y%30,.6,'#b56c3221')
    for(let i=0;i<h;i++)stroke(ox,oy+i*d,480-ox,oy+i*d)
    for(let i=0;i<w;i++){
      const x=ox+i*d
      if(g.kind||!i||i===8)stroke(x,oy,x,270-oy)
      else{stroke(x,oy,x,oy+4*d);stroke(x,oy+5*d,x,270-oy)}
    }
    if(g.kind){
      for(const i of [48,56,112,168,176])disc(X(i),Y(i),1.65,grid)
    }else{
      for(const y of [18,200])for(const s of [-1,1])stroke(240-26*s,y,240+26*s,y+52)
      label(184,135,'楚   河',grid,12);label(296,135,'汉   界',grid,12)
      for(const i of [19,25,27,29,31,33,35,54,56,58,60,62,64,70]){
        for(const u of [-1,1])for(const v of [-1,1]){
          const x=X(i)+u*2,y=Y(i)+v*2
          stroke(x,y,x+u*3,y);stroke(x,y,x,y+v*3)
        }
      }
    }
    const m=g.motion,moving=inFlight(g),[from,to]=g.last||[-1,-1]
    const radius=g.kind?7:11.7,accent='#c24128'
    function ring(x,y,r,color,width){
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    function piece(x,y,v){
      disc(x,y+1,radius,'#623d32')
      if(g.kind){
        disc(x,y,7,v>0?dark:'#fff5d9')
        disc(x-2,y-2,1.6,v>0?'#66637a':'white')
      }else{
        disc(x,y,11.7,'#ffe6b1');disc(x,y,10.4,v>0?red:dark);disc(x,y,9.65,'#ffe3aa')
        label(x,y,(v>0?' 車馬相仕帥炮兵':' 車馬象士將砲卒')[Math.abs(v)],v>0?red:dark,13,24)
      }
    }
    function corners(i,r,color){
      for(const u of [-1,1])for(const v of [-1,1]){
        box(X(i)+u*r-(u>0?4:0),Y(i)+v*r,5,1.5,color)
        box(X(i)+u*r,Y(i)+v*r-(v>0?4:0),1.5,5,color)
      }
    }
    g.b.forEach((v,i)=>{
      const visible=moving&&i===to?m.captured:v
      if(visible)piece(X(i),Y(i),visible)
      if(!moving&&g.line?.includes(i))disc(X(i),Y(i),3,'#ed7447')
    })
    c.save()
    c.beginPath();c.rect(113,7,254,257);c.clip()
    if(!g.kind&&from>=0)corners(from,11,'#ab4b31')
    if(moving){
      const u=clamp((m.elapsed-m.delay)/(m.land-m.delay),0,1)
      const x=X(to),y=Y(to)
      if(g.kind){
        // The shadow stays at the intersection while the stone drops and rebounds.
        const height=u<.70?1-(u/.70)**2:.16*Math.sin(Math.PI*(u-.70)/.30)
        disc(x,y+1,7+height,'#54372955')
        if(m.side<0)ring(x,y,8+4*height,accent,1)
        c.translate(x,y-height*(m.side<0?14:7))
        c.scale(1+height*.22,1+height*.22)
      }else{
        const v=ease(u),lift=Math.sin(u*Math.PI)
        const px=X(from)+(x-X(from))*v,py=Y(from)+(y-Y(from))*v
        if(m.side<0){
          disc(X(from),Y(from),11,'#ffdf769c')
          ring(X(from),Y(from),11.8,accent,1.6)
          stroke(X(from),Y(from),px,py,'#b8472e99',1.9)
        }
        disc(px,py+2,12,'#58342161')
        c.translate(px,py-lift*5)
        const scale=1+.11*lift
        c.scale(scale,scale)
      }
      piece(0,0,g.b[to])
    }else if(to>=0){
      if(m?.side<0){
        const p=clamp((m.elapsed-m.land)/.58,0,1)
        c.save();c.globalAlpha=1-p
        const r=radius+(1-(1-p)**2)*(g.kind?9:13)
        ring(X(to),Y(to),r,'#fff4be',2.6)
        ring(X(to),Y(to),r,accent,1.2)
        c.restore()
      }
      if(g.kind&&!g.finished){
        disc(X(to),Y(to),2.5,'#fff4d5')
        disc(X(to),Y(to),1.9,accent)
      }else if(!g.kind)corners(to,12,accent)
    }
    if(!g.kind&&g.selected!==null)corners(g.selected,12,'#146c57')
    c.restore()
    frame(9,18,92,29,ink);label(55,32,games[g.kind],gold,12)
    frame(39,66,32,23,'#8a9994');box(42,69,26,16,'#324853')
    box(47,74,3,4,mint);box(60,74,3,4,mint);box(52,80,6,1,mint)
    box(52,89,6,4,ink);box(45,93,20,2,ink)
    frame(10,112,90,40,ink);label(55,124,g.name,mint,10,85);label(55,141,g.kind?'白棋':'黑方',cream,8)
    frame(10,184,90,30,ink);label(55,199,'第 '+g.ply+' 手',gold,9)
    frame(378,31,94,64,ink)
    label(425,48,g.kind?'你执黑':'你执红',cream,10)
    label(425,78,paused?'已暂停':moving&&m.side<0?'电脑走棋':g.finished&&!moving?g.note:g.turn<0?'思考中…':g.check?'将军！':'轮到你',gold,11,92)
    frame(378,216,86,22,g.past.length&&!g.finished?mint:'#b69f94')
    label(421,227,'悔棋',ink,9)
  }
  const glyphs={'>':[4,2,1,2,4],R:[6,5,6,5,5],U:[5,5,5,5,7],N:[5,7,7,7,5],L:[4,4,4,4,7],O:[7,5,5,5,7],G:[7,4,5,5,7],S:[7,4,7,1,7],Y:[5,5,2,2,2],C:[7,4,4,4,7],T:[7,2,2,2,2],E:[7,4,6,4,7]}
  const pageInterval=0.6
  const displays=Array.from({length:9},makeTerminal)
  function makeTerminal(){
    let lastLine='',swipeStart=0,pageIndex=0,outgoing=[],terminalRows=[],lineFont,nextRefresh=0
    let cursor=0
    // Only measure the pages being displayed. A long command may be superseded
    // before the user ever sees its remaining pages.
    function wrapUntil(count){
      let row=''
      while(cursor<lastLine.length&&terminalRows.length<count){
        const ch=String.fromCodePoint(lastLine.codePointAt(cursor))
        if(row&&c.measureText(row+ch).width>24.5){
          terminalRows.push(row);row=''
          if(terminalRows.length===count)break
        }
        if(row||ch!==' ')row+=ch
        cursor+=ch.length
      }
      if(row)terminalRows.push(row)
    }
    return function terminal(x,y,i,t){
      const tick=Math.floor(t*9)+i*17,phase=tick%24
      const cmd='RUN'
      const typed=Math.min(cmd.length,Math.floor(phase/2))
      c.save()
      c.shadowColor='#34ffcd';c.shadowBlur=19
      box(x-1,y-1,28,17,'#69ffda');c.restore()
      box(x,y,26,15,'#062a32')
      const tool=i===8?currentCall():seats[i]?.progress?.call
      const call=tool?.name==='wait_agent'&&i===8?{detail:waitText()}:
        tool|| (i!==8&&seats[i]?.progress?{detail:seats[i].task||workerAction(seats[i])}:null)
      // Sample only the newest operation when the next screen is due.
      if(call||lastLine&&!paused&&t<nextRefresh){
        const refresh=!lastLine||t>=nextRefresh||paused
        const line=refresh?screenText(call).replace(/\s+/g,' ')||'...':lastLine
        const changed=line!==lastLine
        const initial=!lastLine||paused
        if(refresh){
          // Carry fractional frame time across boundaries to keep the velocity constant.
          swipeStart=initial?t:nextRefresh
          nextRefresh=swipeStart+pageInterval
          outgoing=initial?[]:terminalRows.slice(pageIndex,pageIndex+3)
        }
        c.save();c.translate(x,y);c.beginPath();c.rect(0,0,26,15);c.clip()
        c.font='3.67px WhalePixel,monospace';c.textAlign='left';c.textBaseline='middle'
        // Wrap once per command, using the actual widths of mixed Chinese and Latin glyphs.
        if(line!==lastLine||lineFont!==studioFont.status){
          lastLine=line;lineFont=studioFont.status;pageIndex=0
          terminalRows=[];cursor=0
          wrapUntil(3)
        }
        if(refresh&&!paused){
          if(initial||!changed)wrapUntil(pageIndex+6)
          // A single page is stationary. Keep sampling for a newer command.
          if(!changed&&terminalRows.length<=3)outgoing=[]
          if(initial&&terminalRows.length>3)outgoing=terminalRows.slice(0,3)
          pageIndex=(!initial&&changed)||pageIndex+3>=terminalRows.length?0:pageIndex+3
        }
        // Slide two complete, fixed-layout pages through the monitor viewport.
        const drawPage=(rows,start,dy)=>{
          c.save();c.translate(0,dy)
          for(let r=0;r<3&&start+r<rows.length;r++){
            c.fillStyle=r===0?'#9dffdc':'#fff'
            c.fillText(rows[start+r],.75,2.83+r*4.67)
          }
          c.restore()
        }
        const u=Math.min(1,(t-swipeStart)/pageInterval)
        const offset=outgoing.length?15*(1-u):0
        if(offset)drawPage(outgoing,0,offset-15)
        drawPage(terminalRows,pageIndex,offset)
        if(phase%12<6)box(x+24,y+14,1,1,'#ffda76')
        c.restore();return
      }
      lastLine=''
      const shift=Math.max(0,phase-20)
      for(let row=0;row<2;row++){
        const k=(Math.floor(tick/24)+row)%3
        const top=y+2+row*3-shift
        if(top>=y){
          box(x+2,top,3,1,'#61fadc');box(x+6,top,5+k*2,1,'#abffcf')
          box(x+13+k*2,top,7-k,1,row?'#ffce72':'#62cfff')
        }
      }
      const baseline=y+8-shift
      Array.from('>'+cmd.slice(0,typed)).forEach((ch,n)=>glyphs[ch].forEach((bits,r)=>{
        for(let col=0;col<3;col++)if(bits&(4>>col))box(x+2+n*4+col,baseline+r,1,1,n?'#9affca':'#ffdc78')
      }))
      if(phase%6<4)box(x+6+typed*4,baseline,2,5,'#fffcdc')
      if(shift)box(x+2,y+14,3,1,'#81ffce')
      box(x+23,y+17,3,1,'#68ffd1')
    }
  }
  // The case and its projection button use the same desk coordinates.
  const leadMonitor={left:9,top:-6,scale:.875}
  function desk(x,y,i,a,t){
    const busy=a?.running,lead=i===8
    const edge=busy||lead?'#746f6c':'#a39588'
    box(x-41,y+24+(lead?lift/deskScale(8):0),82,5,'#a1795129')
    softFrame(x-19,y-13,38,35,'#b3b9b3',edge)
    for(let dx of [-35,30])box(x+dx,y+13,6,14,edge)
    softFrame(x-42,y+6,84,16,'#d6ac87',edge);box(x-40,y+8,80,6,'#fce0b7');box(x-39,y+15,78,2,'#e9c399')
    if((busy||lead||introducing)&&!moves.has(i)){
      const wave=introducing&&i===speaker
      pet(x-9,y-2-(wave?Math.abs(Math.sin(t*5))*2:0),i,t,wave?'wave':busy?'work':'idle')
    }
    if(lead){
      // Bound notebook with a speech bubble stamped into the cover.
      box(x-38,y+15,11,1,'#bd946c')
      softFrame(x-39,y+8,12,7,'#fff3d5','#586963')
      softFrame(x-39,y+6,12,7,'#6ca896','#49635e')
      box(x-37,y+7,1,5,'#468274')
      box(x-31,y+13,1,3,'#d7704d')
      box(x-35,y+8,6,3,'#fff5d8');box(x-34,y+11,1,1,'#fff5d8')
      for(let k=0;k<3;k++)box(x-35+k*2,y+9,1,1,'#467068')
    }else if(i%2)mug(x-32,y+12,busy?t:0)
    else {box(x-37,y+9,13,4,cream);box(x-35,y+7,12,3,'#73aea2')}
    c.save()
    if(lead){
      c.translate(leadMonitor.left,leadMonitor.top)
      c.scale(leadMonitor.scale,leadMonitor.scale)
      c.translate(-3,9)
    }
    softFrame(x+3,y-9,32,22,busy?'#567c8b':'#c4c8c3',edge)
    box(x+6,y-6,26,15,busy?'#23354c':'#818889')
    box(x+15,y+12,8,3,edge);box(x+11,y+15,16,2,edge)
    if(busy)displays[i](x+6,y-6,i,t)
    else box(x+15,y+1,7,1,'#9ca4a2')
    c.restore()
    if(!lead&&busy&&!moves.has(i)){
      const action=a.progress?.call||a.progress?.writing?workerAction(a):a.task||workerAction(a)
      bubble(x-2,y-38,a.name+' · '+action)
      if(currentCall()?.name==='wait_agent'){
        c.save();for(const [radius,color] of [[3.6,'#fffaf0'],[2.5,'#188879']]){c.fillStyle=color;c.beginPath();c.arc(x-2,y-25,radius,0,Math.PI*2);c.fill()}c.restore()
      }
    }
  }
  function bubble(x,y,text){
    c.font='5.6px WhalePixel, sans-serif'
    const w=cachedLabel('width:'+studioFont.status+':'+text.slice(0,128),()=>
      Math.max(24,Math.min(74,Math.ceil(c.measureText(text.slice(0,128)).width)+12)))
    softFrame(x-w/2,y-7,w,13,'#fffaee','#a49a86')
    box(x-3,y+5,6,2,'#a49a86');box(x-1,y+7,2,2,'#a49a86')
    box(x-2,y+4,4,2,cream)
    label(x,y-.5,text,ink,5.6,w-6)
  }
  // Decorative movers live only in the scene, never in the session roster.
  const motion=()=>({phase:0,distance:0,lift:0})
  const deskMotion=motion(),sideMotion=[motion(),motion()]
  let travel=0,lift=0
  const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
  function advance(m,on,dt){
    const target=on?1:0
    if(m.phase===target)return false
    const instant=paused||approvalKey||game||directing||section.hidden
    const p=m.phase=instant?target:clamp(m.phase+(target?1:-1)*dt/1.65,0,1)
    m.distance=ease((p-.21)/.58)
    m.lift=3*ease((p-.14)/.09)*ease((.86-p)/.09)
    return true
  }
  // All three panes share the same lower edge when the center screen is on.
  const paneDrop=m=>Math.round(13*m.distance)
  function syncSills(){
    const percent=m=>(paneDrop(m)*(solo()?1.65:1)/2.7)+'%'
    $('main').style.setProperty('--drop',percent(deskMotion))
    toggles[0].style.setProperty('--drop',percent(sideMotion[0]))
    toggles[2].style.setProperty('--drop',percent(sideMotion[1]))
  }
  function moveOffice(dt){
    const center=casting&&!game&&!directing&&!approvalKey
    const leftMoved=advance(sideMotion[0],center||sideOn[0],dt)
    const rightMoved=advance(sideMotion[1],center||sideOn[1],dt)
    const deskMoved=advance(deskMotion,center,dt)
    if(leftMoved||rightMoved||deskMoved)syncSills()
    if(rightMoved)locateCabinet()
    if(!deskMoved)return
    travel=deskMotion.distance
    lift=deskMotion.lift
    const stage=$('main')
    stage.classList.toggle('carrying',deskMotion.phase>0)
    stage.classList.toggle('lit',travel>.45)
    stage.style.setProperty('--forward',((36*travel-lift)/2.7)+'%')
    terminalText.style.opacity=String(ease((travel-.23)/.77))
    terminalText.style.transform='translateY('+(-6*(1-travel))+'%)'
    positionMonitor()
    const boss=$('#radio')
    if(boss)positionSeat(boss,8,...point(8))
  }
  function carriers({phase:movePhase,lift},x,y,k,halfWidth){
    if(movePhase<=0||movePhase>=1)return
    const approach=ease(Math.min(movePhase,1-movePhase)/.17)
    const step=Math.round(Math.sin(movePhase*12*Math.PI)*1.7)
    for(const side of [-1,1]){
      const fur=side===1?'#e2a272':'#e9d7ae'
      const toward=-side
      c.save()
      c.globalAlpha=Math.min(1,approach*2)
      c.translate(x+side*(halfWidth+6*(1-approach)*k)*squeeze(),y+lift-8*(1-approach))
      c.scale(toward*k*squeeze(),k*Math.min(1,1/proportion))
      box(-6,0,13,2,'#81543b44')
      for(const foot of [-1,1])softFrame(foot*3-2,-3-Math.max(0,foot*step),5,4,'#49667a',ink)
      c.translate(0,-Math.abs(step)*.5+lift/k)
      softFrame(-5,-12,11,10,'#35887f',ink)
      box(-4,-6,9,2,'#ffde90')
      softFrame(-7,-19,15,11,fur,ink)
      box(-6,-18,13,8,fur);box(-1,-13,7,4,cream)
      box(-2,-16,2,3,ink);box(5,-16,2,3,ink);box(2,-13,2,2,ink)
      box(-5,-13,2,1,'#d98261')
      softFrame(-6,-23,13,6,'#ef9c40',ink)
      box(-4,-23,8,2,'#ffca60');box(0,-24,2,5,'#ffe795')
      softFrame(-8,-19,18,3,'#ffc25f',ink)
      softFrame(-6,-9,5,5,fur,ink)
      // Inner paw meets the underside of the desktop.
      softFrame(3,-8-lift/k,6,5,fur,ink)
      c.restore()
    }
  }
  // Windows, floor and skyline only change when a cloud crosses a pixel,
  // a screen moves or the viewport changes. Keep one backing surface.
  const backdrop=document.createElement('canvas')
  let backdropKey
  function drawRoom(t){
    const moving=[deskMotion,...sideMotion].some(m=>m.phase>0&&m.phase<1)
    const music=!terminalText.hidden&&terminalText.classList.contains('music')
    const key=moving||music?null:[solo(),proportion,travel,sideOn[0],sideOn[1],
      power.hidden,...sideMotion.map(paneDrop),Math.round(t*.48)].join('/')
    c.save()
    if(key!==null&&key===backdropKey){
      c.resetTransform()
      c.drawImage(backdrop,0,0)
    }else{
      if(solo()){c.translate(-156,0);c.scale(1.65,1.65)}
      room(t)
      if(key!==null){
        if(backdrop.width!==canvas.width)backdrop.width=canvas.width
        if(backdrop.height!==canvas.height)backdrop.height=canvas.height
        backdrop.getContext('2d').drawImage(canvas,0,0)
      }
      backdropKey=key
    }
    c.restore()
  }
  function draw(){
    const t=clock
    if(introducing&&!paused&&t-introStart>=3.6)greetDone()
    const board=game&&!directing
    const w=board?Math.min(4096,Math.round(boardWidth*devicePixelRatio)):1440
    const h=board?Math.min(4096,Math.round(boardHeight*devicePixelRatio)):810
    if(canvas.width!==w)canvas.width=w
    if(canvas.height!==h)canvas.height=h
    c.setTransform(w/480,0,0,h/270,0,0)
    if(board){c.save();drawBoard(game,t);c.restore();return}
    drawRoom(t)
    furnishing(t);if(!arcade)drawCabinet()
    const drawDesk=(i,a)=>{
      const [x,y]=point(i),scale=deskScale(i)
      c.save();c.translate(x,y);c.scale(scale*squeeze(),scale)
      desk(0,0,i,a,t);c.restore()
    }
    drawDesk(8,{name:'座头鲸',running:state.running})
    const [x,y]=point(8),k=deskScale(8)
    carriers(deskMotion,x,y+28*k,k,43*k)
    for(let i=0;i<2;i++){
      const prop=furnishingPose(i)
      carriers(sideMotion[i],prop.x,prop.y+(solo()?7:3),solo()?1.38:.77,(i?20:9)*prop.scale)
    }
    seats.forEach((a,i)=>{if(a?.running)drawDesk(i,a)})

    for(const [i,m] of moves){
      const p=(t-m.start)/1.1
      if(p>=1){moves.delete(i);continue}
      const q=m.arrive?p:1-p,[x,y]=point(i)
      const entry=x<240?0:480,scale=deskScale(i)
      c.save();c.translate(entry+(x-9*scale-entry)*q,y-2*scale-Math.abs(Math.sin(p*16))*4)
      c.scale(scale*squeeze(),scale);pet(0,0,i,t,'walk');c.restore()
    }
    if(arcade&&!game)drawCabinet()
  }
  function animating(){
    return !section.hidden&&!paused&&(!game?.finished||!!game.motion)&&!approvalKey
  }
  let due=0
  function loop(now){
    const motion=game?.motion||moves.size||[deskMotion,...sideMotion].some(m=>m.phase>0&&m.phase<1)
    const fps=motion?60:state.running||!solo()||game||casting||arcade?30:12
    const interval=1000/fps
    if(now+.5>=due||due-now>interval){
      // Carry frame overshoot forward instead of losing an entire refresh
      // period when the browser clock is a fraction of a millisecond late.
      due=(due&&Math.abs(now-due)<interval?due:now)+interval
      const dt=Math.max(0,Math.min(.1,(now-last)/1000));clock+=dt;last=now;tick(dt);moveOffice(dt);draw()
    }
    raf=animating()?requestAnimationFrame(loop):null
  }
  function render(){
    section.hidden=!state.visible||collapsed
    $('#dock').hidden=!state.visible||!collapsed
    section.inert=!!approvalKey
    if(!animating()){
      cancelAnimationFrame(raf);raf=null
      if(section.hidden){fold();return}
      measure();draw();return
    }
    // A stream can publish faster than a frame. Never restart the clock for a delta.
    if(raf==null){
      last=performance.now();due=0;raf=requestAnimationFrame(loop)
      measure();draw()
    }
  }
  function setText(el,text){
    if(el.textContent!==text)el.textContent=text
  }
  function detail(key){
    if(key&&directing)radio(false)
    if(key&&arcade&&!game)leave()
    if(key!==view)held.clear()
    if(key!==view)$('#detail').scrollTop=0
    $('#team').setAttribute('aria-expanded',String(key==='team'))
    view=key;$('#detail').hidden=!key
    const items=$('#items')
    let index=0
    const row=(left,right,id)=>{
      const type=id?'button':'div'
      let el=items.children[index++]
      if(!el||el.localName!==type){
        const next=document.createElement(type)
        next.className='row'
        const span=document.createElement('span');span.className='grow'
        next.append(span,document.createElement('strong'))
        if(id)next.style.width='100%'
        if(el)el.replaceWith(next)
        else items.append(next)
        el=next
      }
      if(id&&el.dataset.id!==id){
        el.dataset.id=id
        el.onclick=()=>detail('agent:'+id)
      }
      setText(el.firstChild,left)
      const tag=el.lastChild
      if(tag.textContent!==right){
        tag.textContent=right
        tag.style.color=({'待办':'#776f66','待命':'#776f66','进行中':'#915522','工作中':'#915522',
          '未成功':'#a4473b','已中止':'#a4473b'})[right]||''
      }
    }
    if(key==='team'){
      setText($('#title'),'本场成员 · '+state.agents.length)
      for(const a of state.agents)row(a.name,a.status,a.id)

    }else if(key){
      const a=key==='boss'?{name:'座头鲸',status:state.running?'工作中':'待命',task:state.title}:state.agents.find(a=>a.id===key.slice(6))
      if(!a)return detail('')
      setText($('#title'),a.name)
      row('状态',a.status);row('分工',a.task||'暂无任务描述')
      if(a.running){
        if(a.progress?.call||a.progress?.writing)row('当前动作',workerAction(a))
        if(a.progress?.step)row('执行步骤','第 '+a.progress.step+' 步')
        const info=a.progress?.call&&screenText(a.progress.call)
        if(info)row(info,'')
      }
      if(a.sourceName&&a.sourceName!==a.name)row('DSH 原名',a.sourceName)
      if(a.preset)row('智能体预设',a.preset)
      if(a.id)row('会话',a.id)
      for(const task of state.tasks.filter(v=>v.ownerId===a.id&&a.id))row(task.subject,task.status==='completed'?'✓':'·')
    }
    while(items.children.length>index)items.lastChild.remove()
  }
  const monitor=document.createElement('button'),book=document.createElement('button')
  const glass=document.createElement('button')
  glass.id='glass'
  glass.setAttribute('aria-label','开关中央大屏')
  $('main').insertBefore(glass,$('#goal'))
  const terminalText=document.createElement('pre'),projection=document.createElement('span')
  terminalText.id='terminalText';terminalText.hidden=true;terminalText.append(projection)
  $('main').insertBefore(terminalText,$('#goal'))
  for(const [el,id,title] of [[monitor,'monitor','切换窗户投屏'],[book,'notebook','查看对话记录']]){
    el.id=id;el.className='hit';el.title=title;el.setAttribute('aria-label',title)
    $('main').insertBefore(el,$('#report'))
  }
  book.onclick=()=>radio(true)
  let casting=false,projectionKey,musicStart=0
  // Keep whole rows visible above the speech bubble, even with a tall composer.
  function fitProjection(){
    if(terminalText.hidden||terminalText.classList.contains("music"))return
    projection.style.fontSize=''
    if(!projection.clientHeight||projection.scrollHeight<=projection.clientHeight)return
    let low=12,high=Math.ceil(parseFloat(getComputedStyle(terminalText).fontSize))-1
    while(low<high){
      const mid=Math.ceil((low+high)/2)
      projection.style.fontSize=mid+'px'
      if(projection.scrollHeight<=projection.clientHeight)low=mid
      else high=mid-1
    }
    projection.style.fontSize=low+'px'
  }
  projection.addEventListener('scrollend',()=>alignRows(projection))
  const fitObserver=new ResizeObserver(()=>{fitProjection();alignRows(projection)})
  fitObserver.observe(terminalText)
  function syncProjection(){
    const inactive=!!game||arcade||directing||!!approvalKey
    if(power.hidden!==inactive){power.hidden=inactive;syncWindows()}
    syncSills()
    toggles[1].setAttribute('aria-pressed',String(casting))
    glass.hidden=monitor.hidden=book.hidden=inactive
    glass.setAttribute('aria-pressed',String(casting))
    monitor.setAttribute('aria-pressed',String(casting))
    terminalText.hidden=inactive||!casting
    const music=!terminalText.hidden&&!state.running&&solo()
    if(music&&!terminalText.classList.contains('music'))musicStart=clock
    terminalText.classList.toggle('music',music)
    if(!terminalText.hidden&&!deskMotion.phase)terminalText.style.opacity='0'
    if(paused||inactive||section.hidden)moveOffice(0)
    const call=currentCall()
    const detail=casting&&call?call.detail:''
    const description=casting&&call&&call.description!==detail&&call.description!==toolLabel(call.name)?call.description:''
    const key=JSON.stringify([detail,description])
    if(key!==projectionKey){
      projectionKey=key;projection.replaceChildren()
      for(const [tag,text] of [['b',detail],['small',description]]){
        if(!text)continue
        const line=document.createElement(tag);line.textContent=text;projection.append(line)
      }
      projection.scrollTop=0
      fitProjection()
    }
    if(paused&&!section.hidden)draw()
  }
  function hideTerminal(){casting=false;syncProjection()}
  glass.onclick=monitor.onclick=()=>{casting=!casting;syncProjection()}
  terminalText.onclick=ev=>{
    if(ev.target===projection&&ev.offsetX>=projection.clientWidth)return
    if(!document.getSelection()?.toString())monitor.click()
  }
  function positionSeat(el,i,x,y){
    const scale=deskScale(i),width=scale*squeeze()
    if(i===8){
      place(el,'left:'+((x-24*width)/4.8)+'%;top:'+((y-20*scale)/2.7)+'%;width:'+30*width/4.8+'%;height:'+36*scale/2.7+'%')
      return
    }
    place(el,'left:'+((x-43*width)/4.8)+'%;top:'+((y-45*scale)/2.7)+'%;width:'+17.92*width+'%;height:'+26.7*scale+'%')
  }
  function positionMonitor(){
    const [x,y]=point(8),k=deskScale(8),w=k*squeeze()
    place(monitor,'left:'+((x+leadMonitor.left*w)/4.8)+'%;top:'+((y+leadMonitor.top*k)/2.7)+'%;width:'+32*leadMonitor.scale*w/4.8+'%;height:'+26*leadMonitor.scale*k/2.7+'%')
    place(book,'left:'+((x-41*w)/4.8)+'%;top:'+((y+3*k)/2.7)+'%;width:'+16*w/4.8+'%;height:'+16*k/2.7+'%')
  }
  let previous=''
  function update(next){
    // Token streaming can cause frequent host renders with identical office data.
    const {messages,...scene}=next
    const signature=JSON.stringify(scene)
    if(signature===previous&&!demo){
      if(sameMessages(state.messages,messages))return
      const tail=messages?.at(-1)
      if(tail?.live&&state.messages?.at(-1)?.live&&tail.seq===seenReply){
        state={...state,messages}
        if(directing)history(false)
        else if(!section.hidden)speech(true)
        return
      }
    }
    previous=signature
    const wasOpen=!section.hidden
    const current=next.sessionId||next.root
    if(scope!==current||state.running&&!next.running||next.activity?.end&&next.activity.end!==state.activity?.end)casting=false
    if(scope!==current){
      sideOn.fill(false);syncWindows()
      fold()
      openedAt=Date.now();restoring=true
      seenReply=undefined;waitingReply=null;dismissedReply=null
      scope=current;notice='';directing=false
    }
    if(root!==next.root){
      endPlay()
      seats.fill(null);moves.clear();root=next.root;view=''
    }
    const old=seats.slice(), priority=next.agents.slice().sort((a,b)=>Number(b.running)-Number(a.running))
    const shown=priority.slice(0,8)
    seats.forEach((a,i)=>seats[i]=shown.find(b=>b.id===a?.id)||null)
    for(const a of shown)if(!seats.includes(a))seats[seats.indexOf(null)]=a
    // Nicknames are local to the office. Keep session IDs and the original DSH name.
    if(!demo){
      const agents=next.agents.map(a=>{
        const i=seats.indexOf(a)
        if(i<0)return a
        return seats[i]={...a,sourceName:a.name,name:fishNames[i]}
      })
      next={...next,agents}
    }
    seats.forEach((a,i)=>{if(!a)seats[i]=guests[i]})
    activeSeats=seats.flatMap((a,i)=>a.running?[i]:[])
    seats.forEach((a,i)=>{
      const prev=old[i]
      if(a?.id!==prev?.id||!a?.running)moves.delete(i)
      if(paused)moves.delete(i)
      if(!a||a.local||!wasOpen||paused||section.hidden)return
      if(prev?.running!==a.running){
        if(a.running)moves.set(i,{start:clock,arrive:a.running})
      }
    })
    // A loaded transcript is a baseline, not a new incoming reply.
    if(next.messages){
      const id=replyId(next.messages)
      const stamp=next.activity?.stop||next.messages.at(-1)?.time||next.activity?.start
      if(next.running||demo)restoring=false
      else if(seenReply===undefined||stamp&&stamp<openedAt)restoring=true
      else if(id!==seenReply||next.activity?.stop!==state.activity?.stop)restoring=false
      if(!demo&&restoring&&(next.messages.length||next.activity?.end)){
        introducing=false;greeted=true;waitingReply=null
      }
      const prior=state.messages?.at(-1),last=next.messages.at(-1)
      const finalized=prior?.live&&last&&!last.live&&!last.user&&next.root===state.root&&
        next.activity?.start===state.activity?.start&&next.activity?.hasReply
      if(finalized){
        if(dismissedReply===seenReply){dismissedReply=id;closedReplies.set(scope,id)}
        if(waitingReply===seenReply)waitingReply=id
        seenReply=id
      }
      if(id!==seenReply){
        dismissedReply=id!=null&&closedReplies.get(scope)===id?id:null
        waitingReply=!restoring&&(last?.live||seenReply!==undefined)&&dismissedReply==null?id:null
        seenReply=id
        if(waitingReply!=null){
          introducing=false;greeted=true;notice='';fold()
        }
      }
    }
    if(!next.running||scope!==(state.sessionId||state.root)||next.activity?.start!==state.activity?.start)displays[8]=makeTerminal()
    seats.forEach((a,i)=>{if(old[i]?.id!==a?.id||!a?.running)displays[i]=makeTerminal()})
    state=next
    const n=priority.filter(a=>a.running).length,total=next.tasks.length
    $('main').classList.toggle('solo',solo())
    $('#team').hidden=!priority.length
    setText($('#team'),n+' 工作中')
    $('#dock').classList.toggle('busy',n>0);$('#dock').title='鲸鱼事务所 · '+n+' 位工作中'
    headline=next.message||priority.find(a=>a.running&&a.task)?.task||next.title||'等待任务信息'
    const layer=$('#spots')
    for(let i=0;i<9;i++){
      let el=layer.children[i]
      if(!el){
        el=document.createElement('button');el.className='hit'
        layer.append(el)
      }
      const a=seats[i];el.hidden=i!==8&&!a?.running
      if(el.hidden)continue
      const [x,y]=point(i)
      positionSeat(el,i,x,y)
      if(i===8&&!el.id)el.id='radio'
      const title=a?[a.name,a.task,workerAction(a),a.status].filter(Boolean).join(' · '):'座头鲸 · 查看对话记录'
      if(el.title!==title){el.title=title;el.setAttribute('aria-label',title)}
      if(!el.onclick)el.onclick=()=>seats[i]?detail('agent:'+seats[i].id):radio(true)
    }
    positionMonitor()
    const lounge=$('#loungers')
    if(!lounge.children.length){
      const el=document.createElement('button')
      el.id='invite';el.className='slot'
      el.onclick=e=>{
        if(!arcade){openGames();return}
        const i=e.detail?hitGame(e):choice
        if(i<0)return
        if(choice===i){launch(i);return}
        selectGame(i)
      }
      lounge.append(el)
    }
    if(arcade&&!next.visible)endPlay()
    syncLounge()
    if(!next.visible){directing=false;moves.clear();view=''}
    if(view||!$('#detail').hidden)detail(view)
    render()
    if(directing)history(false)
  }
  $('#exit').title='收起办公室 · Esc';$('#exit').setAttribute('aria-label','收起办公室')
  $('#exit').onclick=()=>switchView(false)
  $('#dock').onclick=()=>switchView(true)
  $('#close').onclick=()=>detail('')
  $('#team').onclick=()=>detail('team')
  section.onkeydown=e=>{
    e.stopPropagation()
    if(e.isComposing)return
    if(arcade&&!game&&['ArrowUp','ArrowDown','Enter',' '].includes(e.key)){
      e.preventDefault()
      if(!e.repeat){
        if(e.key.startsWith('Arrow'))selectGame(1-choice)
        else launch(choice)
      }
      return
    }
    if(e.key==='Escape'&&introducing){greetDone();return}
    if(e.key==='Escape'&&casting&&!directing&&!arcade&&!view&&reader.hidden){hideTerminal();return}
    if(e.key==='Escape'&&view){detail('');return}
    if(e.key==='Escape'&&!reader.hidden){e.preventDefault();dismiss();return}

    if(e.key==='Escape'){directing?radio(false):view?detail(''):arcade?leave():$('#exit').click();return}
    if(e.key==='Tab'&&!reader.hidden){e.preventDefault();(dom.activeElement===full?$('#fold'):full).focus({preventScroll:true});return}
  }
  studioFontReady.then(()=>{if(section.isConnected){measure();fitProjection();draw()}})
  c.clearRect(-18,-20,36,36)
  const resize=new ResizeObserver(([entry])=>{
    const {width,height}=entry.contentRect
    if(width&&height){boardWidth=width;boardHeight=height;proportion=height*16/(width*9)}
    locateCabinet();positionMonitor()
    Array.from($('#spots').children).slice(0,9).forEach((el,i)=>{
      if(!el.hidden)positionSeat(el,i,...point(i))
    })
    speech()
    if((paused||game)&&!section.hidden)draw()
  });resize.observe(canvas)
  const icon=$('#mark').getContext('2d')
  c.setTransform(1,0,0,1,16,21);pet(0,0,0,1,'work');icon.drawImage(canvas,0,0,32,32,0,0,32,32)
  $('#dock canvas').getContext('2d').drawImage($('#mark'),0,0)
  $('#dock').setAttribute('aria-label','打开鲸鱼事务所')
  return {update,approval,showGoal,switchView,playing:()=>!paused&&!section.hidden&&!view&&!arcade&&!directing,step:$('#step'),dispose(){document.removeEventListener('beforeinput',handleOutside,true);document.removeEventListener('pointerdown',handleOutside,true);document.removeEventListener('keydown',handleOutside,true);resize.disconnect();fitObserver.disconnect();readerSize.disconnect();clearTimeout(noticeTimer);cancelAnimationFrame(raf);if(!section.hidden)prior?.focus();dom.replaceChildren()}}
}
