import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";

const check=(code:string,ext="jsx")=>{
 const file="component."+ext;
 return verify({[file]:code},file,"react",code);
};
const pairs=[
 ["duplicate attribute","<Badge tone='muted' tone='bright' />","<Badge {...defaults} tone='bright' />"],
 ["duplicate typed attribute","<Badge<string> value='a' value='b' />","<Badge<string> value='a' title='b' />","tsx"],
 ["fragments","const view=<><Item/></Box>","const view=<><Item/><hr /></>"],
 ["nested elements","const v=<main><i/></aside>","const v=<main><i/></main>"],
 ["closing trivia","const v=<Box></Other>","const v=<Box / /*gap*/ >"],
 ["member access","const v=<Panel/>.","const v=<Panel/>.props"],
 ["empty attribute","<Icon size={} />","<Icon size={0} />"],
 ["comment attribute","<Icon title={/*empty*/} />","<Icon>{/*empty*/}</Icon>"],
 ["child expression","<div>{left, right}</div>","<div>{[left, right]}</div>"],
 ["super context","const v=<span>{super()}</span>","const v=<span>{load()}</span>"],
 ["adjacent roots","const el=<X/><Y/>","const el=<><X/><Y/></>"],
 ["spread","<List {...} />","<List {...settings} />"],
 ["arrow parameters","const F=<T,>(n:T,n:T)=> <Tag/>","const F=<T,>(n:T)=> <Tag/>","tsx"],
 ["strict bindings","'use strict';const F=<T,>(eval:T)=><Tag/>","const F=<T,>(item:T)=><Tag/>","tsx"],
 ["generic component","const v=<View<Map<string,number> />","const v=<View<Map<string,number>> />","tsx"],
 ["function type argument","<Grid<<A>(v:A) => void>","<Grid<<A>(v:A) => void> />","tsx"],
 ["component props","function Card({id}:){return <i/>}","function Card({id}:{id:number}){return <i/>}","tsx"]
];
for(const [name,bad,good,ext] of pairs){
 assert.equal(check(bad,ext).verification?.syntax,"FAILED",name+" invalid");
 assert.equal(check(good,ext).verification?.syntax,"PASSED",name+" valid");
}
const typed=check("const Label=(name:string)=><b>{name}</b>");
assert.equal(typed.verification?.syntax,"PASSED");
assert.equal(typed.verification?.types,"FAILED");
assert(typed.issues.some(i=>i.rule==="TS8010"));
assert.equal(check("import helper = require('./lib');").verification?.syntax,"FAILED");
assert.equal(check("const bad: number='oops'; const el=<i/>","tsx").verification?.syntax,"PASSED");
assert.equal(check("const icon=<b>&#x110000;</b>").verification?.syntax,"PASSED");
assert.equal(check("// @flow\nconst App=()=> <main/>").verification?.syntax,"UNSUPPORTED");
console.log(pairs.length+" JSX/TSX grammar pairs and source mode safeguards passed");
for(const ext of ["astro","mdx"]){
 const source="<Widget value={42} />";
 const file="component."+ext;
 const result=verify({[file]:source},file,"react",source);
 assert.equal(result.verification?.syntax,"UNSUPPORTED");
 assert.equal(result.coverage,"UNSUPPORTED");
 assert.equal(result.refactoredCode,source);
}
