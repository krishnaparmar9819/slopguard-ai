import {readFileSync} from "node:fs";
const read=file=>JSON.parse(readFileSync(file,"utf8"));
const root=read("package.json"),lock=read("package-lock.json");
for(const name of Object.keys({...root.dependencies,...root.devDependencies})){
 const path="node_modules/"+name;
 try{
  const actual=read(path+"/package.json").version;
  const expected=lock.packages[path]?.version;
  console.log(name,actual,expected===actual&&actual?"PASS":"Unverified");
  if(!actual||expected!==actual)process.exitCode=1;
 }catch{console.log(name,"Unverified");process.exitCode=1}
}
