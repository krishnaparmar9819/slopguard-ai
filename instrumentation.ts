export async function register(){
 if(process.env.NEXT_RUNTIME!=="nodejs")return;
 const {pythonSyntaxStatus}=await import("./lib/analysis/python-syntax");
 const status=pythonSyntaxStatus();
 if(status.version)console.info("Python syntax checker ready · CPython "+status.version);
 else console.warn("Limited Python coverage · "+status.reason+" Using Lezer.");
}
