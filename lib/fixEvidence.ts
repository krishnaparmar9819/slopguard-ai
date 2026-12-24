import type {Verification} from "@/types/audit";

// Evidence belongs to one exact revision. Never infer behavior from a score.
export function fixEvidence(v?:Verification,edited=false){
  if(edited)return {label:"Unverified edit",detail:"Verify the edited candidate to refresh the evidence.",eligible:false};
  if(!v)return {label:"Unverified",detail:"No verification record available.",eligible:false};
  const eligible=v.changed===true&&v.status==="PARTIALLY VERIFIED"&&
    v.decision==="eligible-for-review"&&v.syntax==="PASSED"&&v.types==="PASSED"&&
    v.resolved.length>0&&!v.introduced.length&&!v.unknown?.length&&!v.warning&&
    v.downstreamRegressions===0&&v.tests!=="FAILED";
  const label=v.syntax==="UNSUPPORTED"?"Unsupported analysis":
    v.changed===false?v.decision==="no-change"?"No fix needed":"No fix proposed":
    v.tests==="FAILED"?"Behavior checks failed":
    v.syntax==="FAILED"||v.types==="FAILED"||v.introduced.length?"Static checks failed":
    v.types==="UNSUPPORTED"?"Unverified · types unsupported":
    v.unknown?.length||v.types==="PARTIALLY VERIFIED"?"Unverified · missing context":
    eligible?"Static checks passed":"Unverified · review required";
  const compiler=v.compilerDiagnostics===undefined?"Compiler evidence unavailable":
    v.compilerDiagnostics+" compiler diagnostics in file · "+v.downstreamRegressions+" new downstream diagnostics";
  const behavior=v.tests==="PASSED"?"Recorded behavior tests passed":
    "Behavior unverified · tests "+v.tests;
  return {label,eligible,detail:(v.typeChecker?v.typeChecker+" · ":"")+compiler+" · "+behavior};
}
