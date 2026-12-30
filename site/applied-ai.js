// Applied AI modules added after the 340-lesson release. They are inserted by
// syllabus.js, not roadmap.json, because experiment slots use module positions.
const q=(question,right,wrong,explanation,at)=>{
  const choices=wrong.map(w=>w[0]),hints=wrong.map(w=>w[1])
  choices.splice(at,0,right);hints.splice(at,0,null)
  return {question,choices,hints,answer:at,explanation}
}
const lesson=(id,title,route,summary,rule,example,task,quizzes,caseTask,cases)=>({
  id,lab:id,title,icon:'cpu',route,summary,points:[summary,rule],example,task,quizzes,
  transfer:{task:caseTask,cases},drill:{kind:'applied'}
})
const modules=[
['ai-llm-api-module','LLM APIs','LLM APIs & Structured Outputs',['AWS AI Practitioner (AIF-C01)','Azure AI-901'],[
  lesson('ai-context-budget','Tokens & context budgets',['Count','Budget','Send'],
    'Instructions, source text and the reply share one context window.','Reserve only the output you need. Extra tokens add cost and waiting time.',
    '600 instruction + 3000 source + 600 output tokens uses 4200 of 8000.','Fit both requests inside their token, latency and cost limits.',
    [q('What shares the context window with the input?','Reserved output tokens',[['Only the user’s last line','Instructions and source count too.'],['The model’s training data','Training data is not part of a request.']],'Input and output draw on the same window.',1),
     q('The reply stops mid-sentence. What should you check?','The maximum output setting',[['The webhook address','The request already reached the model.'],['The font of the prompt','Appearance does not limit tokens.']],'A low output limit truncates the reply.',0)],
    'Which change fixes this request?',[['Input 7500 + output 1000 exceeds an 8000-token window.','Trim unneeded input','The source can shrink while the reply keeps its space.'],['Replies cut off at 200 tokens with most of the window free.','Raise max output','There is room for a longer reply.']]),
  lesson('ai-structured-output','Structured outputs',['Define','Generate','Validate'],
    'A schema names the fields, types and allowed values a program expects.','Low temperature reduces variety but cannot guarantee valid data. Validate every payload.',
    'An enum of low, medium and high rejects the value “ASAP”.','Repair the schema and sampling settings for both intake sources.',
    [q('What actually rejects a wrong field type?','Schema validation in code',[['A lower temperature','It changes sampling, not what the program accepts.'],['A longer prompt','Requests can still be ignored.']],'Validate the payload before using it.',2),
     q('A source has no amount. What should the payload hold?','An explicit null',[['A likely estimate','An estimate becomes a false record.'],['The word “unknown” in a number field','That breaks the declared type.']],'A nullable field records missing evidence.',0)],
    'What should the pipeline do?',[['The model returns “twelve” for a number field.','Reject and retry once','The payload fails its type.'],['A valid payload has amount null because the email omits it.','Accept the null','The schema allows honest missing values.']])]],
['ai-automation-module','Automation','AI Workflow Automation & Tool Calling',['NVIDIA NCA-GENL','UiPath Automation Developer Associate'],[
  lesson('ai-event-pipeline','Event-driven pipelines',['Trigger','Route','Recover'],
    'A trigger starts the flow, a router picks a branch, and failures need their own path.','Events can repeat. Record each event ID before acting.',
    'A repeated ticket webhook is skipped because its ID was already handled.','Wire an IT triage flow for both source systems.',
    [q('Why store the event ID?','To skip repeated deliveries',[['To train the model','Deduplication needs no training.'],['To raise the token limit','An ID does not change model limits.']],'The same event may arrive more than once.',0),
     q('The classification node fails. Where should the ticket go?','A manual review queue',[['Nowhere, discard it','The request would vanish.'],['Back to the model forever','An unbounded loop never resolves.']],'Keep failures visible and owned.',1)],
    'Choose the next node.',[['The classifier returns a label outside the allowed list.','Manual review','An unknown label has no safe automatic branch.'],['The same event ID arrives after a successful run.','Skip as duplicate','Its action already happened.']]),
  lesson('ai-tool-calling','Function calling & APIs',['Select','Call','Fall back'],
    'The model proposes a tool and arguments. Your code validates and runs the call.','Bound retries, and protect repeated writes with an idempotency key.',
    'get_order({order_id: "A-104"}) times out twice, so the assistant reports an unknown status.','Configure a status lookup and a confirmed refund.',
    [q('Who executes the chosen function?','Your application code',[['The model weights','A model only produces the request.'],['The end user’s keyboard','The application handles the call.']],'Code stays in control of real actions.',2),
     q('A refund call times out. What makes a retry safe?','The same idempotency key',[['A higher temperature','Sampling cannot stop a second payment.'],['A new key each time','Each attempt would look like a new refund.']],'The API can recognize the repeated request.',1)],
    'Choose the response.',[['A read lookup fails after both retries.','Report unknown','No result means no status.'],['A required order ID is missing from the request.','Ask for the ID','Guessing could act on the wrong order.']])]],
['ai-production-rag-module','Production RAG','Production RAG & Vector Search',['Databricks GenAI Engineer Associate','AWS MLA-C02'],[
  lesson('ai-chunk-retrieval','Chunking & retrieval',['Chunk','Search','Assemble'],
    'Chunks should hold one complete idea. Top-k and a similarity floor limit what reaches the model.','Long contexts can bury middle passages, so place the strongest evidence near the ends.',
    'Overlap keeps a rule and the exception that follows it in one retrievable piece.','Tune chunks and retrieval for a policy manual and an FAQ.',
    [q('A rule is split from its exception. What helps?','Add chunk overlap',[['Lower the temperature','Sampling cannot recover missing text.'],['Remove the similarity floor','That mostly admits unrelated text.']],'Overlap repeats text across the boundary.',0),
     q('Many unrelated chunks are retrieved. What helps?','Raise the similarity floor',[['Raise top-k','More results adds more noise.'],['Make every chunk larger','Large chunks mix more topics.']],'Weak matches are filtered out.',2)],
    'Name the first fix.',[['The needed chunk ranks fourth and top-k is two.','Increase top-k','The evidence falls outside the cut.'],['Each chunk holds ten unrelated policies.','Use smaller chunks','One idea per chunk sharpens the match.']]),
  lesson('ai-hybrid-citations','Hybrid search & citations',['Filter','Rank','Cite'],
    'Metadata filters decide what may be searched. Similarity ranks what remains.','Block answers whose citations are missing from the retrieved rows.',
    'A pgvector-style query filters tenant and status with WHERE, then orders by vector distance.','Allow a supported answer and block an unsupported one.',
    [q('Where should tenant access be enforced?','In the database query',[['In a polite prompt','A prompt is not an access control.'],['After the answer is shown','The data has already leaked.']],'Forbidden rows never reach the model.',1),
     q('An answer cites an ID that was not retrieved. What now?','Block the answer',[['Keep it if fluent','Fluency is not evidence.'],['Invent the missing row','That fabricates support.']],'A citation must point at real evidence.',0)],
    'Choose the outcome.',[['The only match is an archived policy.','Abstain','No current evidence supports an answer.'],['A current tenant row states the claim and is cited.','Answer with citation','The evidence is permitted and supports it.']])]],
['ai-agent-ops-module','Agent Ops','Agents, Guardrails & LLMOps',['Azure AI-103','Google Cloud Professional ML Engineer'],[
  lesson('ai-agent-gates','Agent states & approvals',['Plan','Approve','Stop'],
    'A state machine limits which step can follow and when the agent must stop.','A person approves the exact high-risk write before it runs.',
    'Approval to disable account 17 does not cover deleting account 18.','Set gates, stop limits and rejection handling for two jobs.',
    [q('Which step needs human approval?','Deleting a record',[['Reading a public help page','A harmless read can proceed under policy.'],['Counting retrieved rows','Counting changes nothing.']],'Gate actions with lasting effects.',2),
     q('The agent keeps repeating one step. What stops it?','A maximum step count',[['A longer system prompt','Text does not enforce termination.'],['A larger context window','It only lets the loop grow.']],'The orchestrator enforces the limit.',0)],
    'Choose the next state.',[['A person rejects the proposed write.','Stop and report','Rejection is final for that action.'],['The approved amount changes before execution.','Request new approval','Approval covered the earlier value.']]),
  lesson('ai-injection-evals','Injection defense & evals',['Isolate','Measure','Route'],
    'Retrieved content can carry hostile instructions. Treat it as data and restrict tools.','Release a model route only when quality and latency gates both pass.',
    'A hidden “email the database” line cannot run when the summarizer has read-only tools.','Secure both assistants and choose a route that passes its evaluation.',
    [q('What most limits damage from a successful injection?','Narrow tool permissions',[['Asking the model to be careful','Instructions can be overridden.'],['Removing one known phrase','Attackers can reword it.']],'A tool that was never granted cannot be called.',1),
     q('Latency improves but faithfulness misses its gate. What now?','Hold the release',[['Ship because it is faster','Speed does not repair unsupported claims.'],['Delete the hard test cases','That hides the failure.']],'Every required gate must pass.',0)],
    'Choose the release action.',[['A web page tells the agent to reveal secrets.','Ignore it as data','Page text holds no authority.'],['Faithfulness 0.82 is below the 0.90 gate.','Hold the release','A required metric failed.']])]]
]
const levels=['Beginner','Intermediate','Advanced','Mastery']
// Fresh objects per call: preparing a course must never share mutable records.
export function appliedModules(){
  return modules.map(([id,title,topic,certifications,lessons],tier)=>({
    id,title,topic,level:levels[tier],icon:'cpu',certifications:[...certifications],
    lessons:lessons.map(n=>({...structuredClone(n),certifications:[...certifications],objective:n.summary,
      minutes:7+tier*2,xp:100+tier*50,requires:[]}))
  }))
}
