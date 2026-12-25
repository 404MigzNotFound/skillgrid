// Scope is deliberately narrower than the full vendor syllabi. The first
// field is a reference topic, never a claim of exam equivalence.
const areas={
  cyber:['Security+ · identity, operational controls and continuity','CySA+ · vulnerability management and incident response','Cloud security · policy evaluation and segmentation','CISSP · risk, recovery, assessment and software development'],
  net:['Network+ · addressing, media and troubleshooting','CCNA · network access and IP connectivity','CCNP · infrastructure and automation','Enterprise lab · configuration and fault isolation'],
  trade:['SIE · products, trading and prohibited activities','CMT · indicators and chart interpretation','Derivatives · payoffs, sensitivities and portfolio risk','FRM concepts · market, credit and model risk'],
  ai:['AI Practitioner · data and model fundamentals','ML Engineer · model development and validation','Professional ML Engineer · pipelines and serving','Generative AI · retrieval, evaluation and operations'],
  music:['Initial–2 · reading and pulse','3–4 · keys, chords and compound time','5–6 · voice leading, minor scales and cadence','7–8 · harmony, scoring and aural application'],
  software:['Programming and data foundations','Application design, testing and transactions','CKAD · application deployment and service discovery','Solutions Architect · resilience, cost and performance'],
  game:['Programming, transforms and components','Physics, animation and behavior','Optimization, simulation and rendering','Replay, synchronization and gameplay integration'],
  cloud:['AZ-104 · identity, networking and storage','Terraform · planning and state. Kubernetes · workloads and access','DevOps · monitoring and release automation','CKA · troubleshooting. DevOps · recovery and drift']
}
export function objectives(course){
  return course.paths.flatMap(path=>course.levels.map((level,tier)=>{
    const rows=path.nodes.filter(n=>n.level===level)
    const projects=rows.filter(n=>n.drill?.project).map(n=>n.id)
    if(!projects.length)throw Error('Missing practical assessment '+path.id+' '+level)
    return {track:path.id,level,focus:areas[path.id][tier],projects,
      lessons:rows.map(n=>({
        id:n.id,title:n.title,objective:n.objective,prerequisites:n.requires,
        exercise:n.drill?.tool||n.drill?.instrument||n.drill?.metric||n.lab,
        apply:n.task,verify:n.drill?.rounds?.map(r=>r.context!==undefined?[r.context,r.value]:r.question)||n.transfer.task,
        transfer:n.transfer.task,relatedStudy:n.certifications
      }))}
  }))
}
