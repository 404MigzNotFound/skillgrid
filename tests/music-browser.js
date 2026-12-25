import assert from 'node:assert/strict'

export async function checkIslands(page){
  const find=s=>page.locator(s).first()
  const click=s=>find(s).click()
  const key=value=>'.studio [data-play="'+value+'"]'
  for(const [name,burst] of [['boat','splash'],['house','glint'],['lighthouse','glint'],['tower','echo']]){
    const prop=find('.active [data-prop="'+name+'"]')
    // Moving boats don't settle for Playwright's default stability check.
    const box=await prop.boundingBox()
    await page.mouse.click(box.x+box.width/2,box.y+box.height/2)
    assert.ok(await prop.locator('.'+burst).count(),'No reaction from '+name)
  }
  // Verify the Web Audio horn itself, including the default muted state.
  await page.evaluate(()=>{
    const horn=document.querySelector('.active [data-prop=boat]')
    const toggle=document.querySelector('.stats [data-sound]')
    const proto=OscillatorNode.prototype,start=proto.start
    let voices=0
    proto.start=function(...args){voices++;return start.apply(this,args)}
    try{
      horn.click()
      if(voices!==0)throw Error('Horn played with sound disabled')
      toggle.click()
      const before=voices
      horn.click()
      if(voices-before!==3)throw Error('Missing horn voices')
      toggle.click()
    }finally{proto.start=start}
  })
  await click('button.profile')
  assert.equal(await page.locator('[data-avatar]').count(),10)
  await click('[data-avatar="4"]')
  await click('[data-action=close]')
  await page.reload()
  await click('button.profile')
  assert.equal(await find('[data-avatar="4"]').getAttribute('aria-pressed'),'true')
  await click('[data-action=close]')
  await click('[data-path=music]')
  await page.waitForSelector('.studio .piano')
  assert.deepEqual(await page.locator('.district .landmark:last-child').evaluateAll(landmarks=>landmarks.map(el=>el.dataset.prop)),
    ['vinyl studio','amphitheater','amphitheater','vinyl studio'])
  assert.equal(await page.locator('.piano button').count(),25)
  await click('.studio [data-sound]')
  assert.equal(await find('.stats [data-sound]').getAttribute('aria-pressed'),'true')
  await click(key(61))
  assert.equal(await find('.grand [data-hear]').getAttribute('data-hear'),'61')
  await click('.lit-note')
  await click('[data-acc="1"]')
  assert.equal(await find('.key-name').innerText(),'G major')
  await find('[data-picker=Duration]').selectOption('Eighth')
  await click('[data-rhythm]')
  await page.evaluate(()=>{
    const note=document.querySelector('.lit-note')
    const stem=note.querySelector('path[stroke-width="2.8"]')
    const answer=!stem?4:stem.getAttribute('d').includes('q')?.5:note.querySelector('ellipse').getAttribute('fill')==='currentColor'?1:2
    document.querySelector('[data-beats="'+(answer===1?2:1)+'"]').click()
    if(!document.querySelector('.beat-choices .try-again'))throw Error('Missing rhythm retry')
    document.querySelector('[data-beats="'+answer+'"]').click()
    if(document.querySelector('.beat-choices'))throw Error('Incorrect rhythm duration')
  })
  await click('[data-source=keys]')
  await find('[data-picker=Guide]').selectOption('Minor triad')
  assert.equal(await page.locator('.piano button.guide').count(),7)
  await click(key(60))
  await page.keyboard.press('w')
  assert.match(await find('.heard').innerText(),/2 semitones/)
  await click('[data-chord]')
  const chord=()=>find('.chord-id').innerText()
  await click('.studio [data-clear]')
  for(const m of [60,64,72])await click(key(m))
  assert.equal(await page.locator('.chord-id').count(),0)
  await click(key(67))
  assert.match(await chord(),/^C .*C major$/)
  await click(key(60))
  assert.match(await chord(),/^C\/E /)
  await page.keyboard.press('ArrowRight')
  assert.equal(await find('.piano button').getAttribute('data-play'),'60')
  assert.match(await chord(),/^C\/E /)
  for(let i=0;i<2;i++)await click('[data-shift="1"]')
  await click(key(108))
  assert.ok(await find('[data-shift="1"]').isDisabled())
  await click('.studio [data-clear]')
  for(let i=0;i<6;i++)await click('[data-shift="-1"]')
  await click(key(21))
  assert.ok(await find('[data-shift="-1"]').isDisabled())
  await click('[data-shift="0"]')
  assert.equal(await find('.piano button').getAttribute('data-play'),'48')
  for(const instrument of ['guitar','uke']){
    await click('[data-source='+instrument+']')
    await click(key('0:3'))
    assert.equal(await find(key('0:3')).getAttribute('aria-pressed'),'true')
    await click('[data-strum=up]')
    await click('[data-strum=down]')
    assert.match(await find('.heard').innerText(),/↑ ↓/)
    await click('[data-clear]')
    assert.equal(await find(key('0:0')).getAttribute('aria-pressed'),'true')
    if(instrument==='guitar'){
      await click('[data-mute="0"]')
      for(const fret of ['1:3','2:2','4:1'])await click(key(fret))
    }else await click(key('3:3'))
    assert.match(await chord(),/^C .*C major$/)
  }
  await click('[data-source=pads]')
  await click(key('kick'))
  await page.keyboard.press('2')
  assert.match(await find('.heard').innerText(),/Kick.*Snare/)
  const kit=await find('.drums svg').boundingBox()
  await page.mouse.click(kit.x+kit.width*251/520,kit.y+kit.height*55/314)
  assert.match(await find('.heard').innerText(),/Kick.*Snare.*Tom$/)
  await click('.stats [data-sound]')
  assert.equal(await find('.studio [data-sound]').getAttribute('aria-pressed'),'false')
  await click('[data-path=cyber]')
  console.log('PASS landmarks, portraits, sound controls, staff, piano, guitar, ukulele and drums')
}

export async function checkBonus(page,earned){
  await page.setViewportSize({width:1280,height:800})
  const click=s=>page.locator(s).first().click()
  await click('[data-page=flask]')
  await click('[data-path=music]')
  await click('.tier summary')
  await click('[data-tier="0"]')
  await click('[data-lab="music-1"]')
  for(let i=0;i<2;i++){
    await click('[data-timed]')
    for(const key of ['q','e','t']){
      await page.keyboard.press(key)
      await click('#lab [data-act=check]')
    }
    assert.match(await page.locator('.prize-text').innerText(),i?/already earned/:/15 XP/)
    await click('dialog [data-action=close]')
    assert.equal((await page.locator('.stats .xp').innerText()).trim(),(earned+15)+' XP')
  }
  console.log('PASS a three-step combo awards the speed bonus exactly once')
}
