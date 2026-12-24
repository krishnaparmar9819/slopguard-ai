export function frameworkFormat(file:string){
 if(/\.astro$/i.test(file))return "Astro";
 if(/\.mdx$/i.test(file))return "MDX";
}
