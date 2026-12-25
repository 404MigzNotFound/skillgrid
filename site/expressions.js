// Closed arithmetic grammar. Never pass learner input to eval, the DOM or a shell.
export function arithmetic(source,x){
  if(typeof source!=='string'||source.length>120)return NaN
  const tokens=source.match(/\d+(?:\.\d+)?|[^\s]/g)||[]
  let i=0
  function atom(){
    const token=tokens[i++]
    if(token==='x')return x
    if(token==='-')return -atom()
    if(token==='('){
      const value=expression()
      return tokens[i++]===')'?value:NaN
    }
    return /^\d/.test(token)?Number(token):NaN
  }
  function product(){
    let result=atom()
    while(['*','/'].includes(tokens[i])){
      const op=tokens[i++],v=atom()
      result=op==='*'?result*v:result/v
    }
    return result
  }
  function expression(){
    let result=product()
    while(['+','-'].includes(tokens[i]))result+=(tokens[i++]==='+'?1:-1)*product()
    return result
  }
  const result=expression()
  return i===tokens.length&&Number.isFinite(result)&&Math.abs(result)<=1e6?result:NaN
}

export function query(min,sql){
  const m=/^\s*select\s+(sum|count|max)\s*\(amount\)\s+from\s+orders\s+where\s+amount\s*(>=|>|=)\s*:min\s*;?\s*$/i.exec(sql)
  if(!m)return ['Check SQL','Use SUM, COUNT or MAX over amount, with =, > or >= and :min.']
  const hits=[2,4,6,6,8,12].filter(x=>m[2]==='='?x===min:m[2]==='>'?x>min:x>=min)
  const values={count:hits.length,max:Math.max(...hits),sum:hits.reduce((a,b)=>a+b,0)}
  return [values[m[1].toLowerCase()],'Matching amounts · '+hits.join(', '),hits]
}
