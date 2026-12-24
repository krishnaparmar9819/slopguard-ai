import assert from "node:assert/strict";
import {dependencies} from "../lib/project";

const pkg={dependencies:{plugin:"^2",host:"~1.2.0",absent:"1",alias:"workspace:*"},
 devDependencies:{tools:"^3"},optionalDependencies:{extra:"*"},
 peerDependencies:{host:"^2"},volta:{node:"20.10.0"},engines:{node:">=18"}};
const tree={lockfileVersion:3,packages:{
 "":pkg,
 "node_modules/plugin":{version:"2.1.0",peerDependencies:{host:"1 || 2",missing:"*",extra:"1"},
  peerDependenciesMeta:{extra:{optional:true}},engines:{node:">=22"}},
 "node_modules/host":{version:"1.3.0"},
 "node_modules/tools":{version:"3.0.0-beta.1"},
 "node_modules/alias":{version:"1.0.0"}
}};
const data=JSON.stringify(pkg),lock=JSON.stringify(tree);
const results=dependencies(data,lock);
const expected={
 plugin:"Compatible range",host:"Version mismatch",absent:"Missing from lock",
 alias:"Unverified",tools:"Version mismatch",extra:"Optional absent",
 "Project · peer host":"Version mismatch","Project · Node target":"Compatible range",
 "plugin · peer host":"Compatible range","plugin · peer missing":"Missing from lock",
 "plugin · peer extra":"Optional absent","plugin · Node target":"Version mismatch"
};
for(const [key,label] of Object.entries(expected))assert.ok(results[key]?.includes(label),key);
for(const unavailable of ["","{","{}",'{"lockfileVersion":3,"packages":{}}'])
 assert.equal(dependencies(data,unavailable).plugin,"Unverified");
assert.equal(dependencies(JSON.stringify({...pkg,volta:null}),lock)["plugin · Node target"],"Unverified");
assert.equal(dependencies(data,'{"lockfileVersion":1,"dependencies":{"plugin":{"version":"2.1.0"}}}').plugin,"2.1.0 · Compatible range (^2)");
assert.equal(dependencies(data,lock.replace("2.1.0","invalid")).plugin,"Unverified");
console.log("19 compatibility assertions passed");
