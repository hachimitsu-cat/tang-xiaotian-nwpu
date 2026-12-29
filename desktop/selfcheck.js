(async()=>{
 const post=s=>chrome.webview.postMessage(s)
 const key=(code,type='keydown')=>window.dispatchEvent(new KeyboardEvent(type,{code}))
 const $=id=>document.getElementById(id)
 const click=id=>$(id).click(),pause=n=>new Promise(r=>setTimeout(r,n))
 const verify=(ok,why)=>{if(!ok)throw Error(why)}
 const frame=()=>new Promise(r=>requestAnimationFrame(r))
 const sample=async label=>{
    await pause(1800)
    let t=await frame(),start=t,frames=[]
    for(let i=0;i<4;i++){
       const code=i%2?'ArrowLeft':'ArrowRight'
       key(code)
       while(t-start<1200*(i+1)){
          const n=await frame();frames.push(n-t);t=n
       }
       key(code,'keyup')
    }
    frames.sort((a,b)=>a-b)
    const fps=(frames.length*1000/(t-start)).toFixed(1)
    post(label+' '+fps+' fps, p95 '+Math.round(frames[~~(frames.length*.95)])+'ms, '+$('game').width+'x'+$('game').height)
 }
 const teleport=id=>{key('KeyM');verify(!$('screen').hidden,'map');document.querySelector('#list [data-i="'+id+'"]').click();click('warp')}
 await pause(500)
 const gl=$('game').getContext('webgl2')
 const info=gl.getExtension('WEBGL_debug_renderer_info')
 post('adapter '+(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unknown')+' viewport '+innerWidth+'x'+innerHeight)
 key('F3');verify(!$('meter').hidden,'meter')
 await sample('east')
 key('F3')
 post('capture')
 for(let i=0;i<70&&!window.snapshotDone;i++)await pause(125)
 verify(window.snapshotDone,'preview')
 teleport(2);await sample('lake')
 key('KeyF');await pause(550);verify($('flying').textContent==='降落','jet')
 key('KeyF');key('KeyV');await pause(300);key('KeyV')
 key('Escape')
 document.querySelector('[data-action=exportSave]').click()
 document.querySelector('[data-action=quality][data-value="0"]').click()
 key('Escape')
 await sample('lake low')
 key('KeyG')
 verify($('places').options.length===226,'tour')
 $('places').value='224';$('places').dispatchEvent(new Event('change'))
 await pause(700);click('saveView')
 post('tour '+$('viewName').textContent)
 key('Escape');await pause(1200)
 verify(!gl.isContextLost(),'context')
 post('OK')
})().catch(e=>chrome.webview.postMessage('error:'+e.stack))
