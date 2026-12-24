// Browser-only fixture. Intercepted in tests, never copied into the site.
import {STORE} from './core.js'
export function createClient(){
  const session={user:{id:'fixture-account',email:'learner@example.invalid'}}
  const sessionKey=STORE+'.testSignedIn', rowKey=STORE+'.testCloud'
  let onChange=()=>{}
  const online=()=>localStorage.getItem(sessionKey)==='yes'
  function login(){
    localStorage.setItem(sessionKey,'yes')
    onChange('SIGNED_IN',session)
    return {data:{session}}
  }
  return {
    auth:{
      onAuthStateChange:fn=>{onChange=fn},
      getSession:()=>({data:{session:online()?session:null}}),
      signInWithPassword:login,
      signInWithOAuth:login,
      signUp:()=>({data:{session:null}}),
      signOut:()=>{
        localStorage.removeItem(sessionKey)
        onChange('SIGNED_OUT',null)
        return {data:{}}
      }
    },
    from(){
      let changes=null,expected
      return {
        select(){return this},
        insert(value){changes=value;return this},
        update(value){changes=value;return this},
        eq(field,value){if(field==='revision')expected=value;return this},
        async maybeSingle(){
          if(!online())return {error:{code:'42501'}}
          let row=JSON.parse(localStorage.getItem(rowKey))||{
            progress:{v:1,done:['net-1'],days:[],scores:{'net-1':2},checkpoints:{},misses:{}},revision:1
          }
          if(changes){
            if(expected!==row.revision)return {data:null}
            row=changes
            localStorage.setItem(rowKey,JSON.stringify(row))
          }
          return {data:row}
        }
      }
    }
  }
}
