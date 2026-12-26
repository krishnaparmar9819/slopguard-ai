import ts from "typescript";

type Report=(rule:string,at:number,title:string,fix:string)=>void;

// TypeScript erases these assertions. Restrict this correction to identifiers
// that the checker already proves are non-null primitive values at this point.
export function primitiveAssertionFix(unit:ts.SourceFile,checker:ts.TypeChecker,report:Report){
 const edits:{start:number;end:number}[]=[];
 function visit(node:ts.Node){
  if(ts.isNonNullExpression(node)&&ts.isIdentifier(node.expression)&&
    unit.text.slice(node.expression.end,node.end)==="!"){
   const type=checker.getTypeAtLocation(node.expression);
   if(type.flags&(ts.TypeFlags.NumberLike|ts.TypeFlags.StringLike|ts.TypeFlags.BooleanLike)){
    report("redundant-assertion",node.expression.end,"Unnecessary non-null assertion",
     "Remove the assertion on this primitive and recheck the inferred type.");
    edits.push({start:node.expression.end,end:node.end});
   }
  }
  ts.forEachChild(node,visit);
 }
 visit(unit);
 if(!edits.length)return;
 let text=unit.text;
 for(const edit of edits.sort((a,b)=>b.start-a.start))text=text.slice(0,edit.start)+text.slice(edit.end);
 return text;
}
