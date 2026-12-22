export function semantic(rule:string){
 return ["TS2339","TS2551"].includes(rule)?"missing-property":rule;
}
export function classification(rule:string){
 if(rule==="TS2307")return "MISSING DEPENDENCY";
 if(["TS2304","TS7016","TS2688"].includes(rule))return "MISSING TYPE INFORMATION";
 if(/^TS(2339|2551|2345|2554|2305|2322|2724|2769)$/.test(rule))return "CONFIRMED INVALID";
 return "UNVERIFIED";
}
