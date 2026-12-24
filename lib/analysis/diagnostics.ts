import type {AuditIssue} from "@/types/audit";
export function category(code:number,syntax:boolean,isImport:boolean):AuditIssue["category"]{
 if(syntax)return "Syntax error";
 if([2307,7016,2688].includes(code))return "Unresolved import";
 if([2304,2552,2591,2580].includes(code))return "Missing declaration";
 if([6133,6192,6196].includes(code))return isImport?"Unused import":"Unused variable";
 if([2339,2551,2576].includes(code))return "Missing property";
 if([2345,2349,2351,2554,2555,2558,2575,2769].includes(code))return "Incorrect arguments";
 if([2305,2614,2724,1192].includes(code))return "Invalid export";
 if([7027,7028].includes(code))return "Dead Code";
 return "Type mismatch";
}
