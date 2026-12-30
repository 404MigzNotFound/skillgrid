// Synchronous entry point for non-browser consumers and curriculum checks.
import {practiceExperiment} from './bench.js'
import {drill} from './drills.js'
import {simulator} from './simulators.js'
import {practiceWorkshop} from './workshop-task.js'
import {practiceMusic} from './music.js'
import {practiceApplied} from './applied-ai-labs.js'
export function exercise(n){
  switch(n.drill.kind){
    case 'experiment': return ui=>practiceExperiment(ui,n)
    case 'workshop': return ui=>practiceWorkshop(ui,n)
    case 'music': return ui=>practiceMusic(ui,n)
    case 'applied': return ui=>practiceApplied(ui,n)
    case 'tune': return ui=>simulator(ui,n.lab)
    default: return drill(n)
  }
}
