"""Extract upstream expectations as data. Does not import or run fixtures."""
import hashlib, json, pathlib, re, sys, zipfile

root = pathlib.Path(sys.argv[1])
sources = {
    "astral-sh/ruff": "c43b2afd786a3169a2dae50238f41932bfa81474",
    "python/mypy": "29081ec6a3e4964f25776bfa437a0dfd442fe844",
    "biomejs/biome": "fe187124fb362f8e52a74609199a9f3b736f55ec",
    "babel/babel": "82e6e99b5d33e4e058474c8eb1e61a7c356661c3",
    "facebook/react": "599f5cd016e136d27f191af4312be13d20284397",
}
items, archives = [], {}
for repo, sha in sources.items():
    archive = root / (repo.replace("/", "-") + "-" + sha + ".zip")
    with zipfile.ZipFile(archive) as z:
        assert z.comment.decode() == sha
        names = {n.partition("/")[2]: n for n in z.namelist()}
        def read(path):
            return z.read(names[path]).decode("utf-8")
        license_path = {"biomejs/biome":"LICENSE-MIT","babel/babel":"packages/babel-parser/LICENSE"}.get(repo,"LICENSE")
        archives[repo] = dict(revision=sha, licensePath=license_path,
            licenseHash=hashlib.sha256(z.read(names[license_path])).hexdigest(),
            zipHash=hashlib.sha256(archive.read_bytes()).hexdigest())
        def add(path, ext, bad, evidence, code=None):
            items.append(dict(repo=repo, path=path, ext=ext, bad=bad, evidence=evidence,
                              code=read(path) if code is None else code))
        for p in sorted(names):
            if repo=="astral-sh/ruff" and p.startswith("crates/ruff_python_parser/resources/") and p.endswith(".py"):
                group=p.split("/")[3:-1]
                add(p,"py",group[0]=="invalid" or group[:2]==["inline","err"],"Ruff fixtures.rs")
            if repo=="python/mypy" and re.fullmatch(r"test-data/unit/(parse(-errors|-python\d+)?|native-parser(-python\d+)?)\.test",p):
                for block in read(p).split("[case ")[1:]:
                    case, _, body=block.partition("]\n")
                    code, sep, out=body.partition("\n[out]\n")
                    if not sep or "[file " in code or "\n[" in code or "\\\n" in code: continue
                    code="\n".join(l for l in code.splitlines() if not l.startswith("--")).strip("\n")
                    if out.startswith("MypyFile:") or re.match(r"file:\d+: error:",out):
                        add(p+"#"+case,"py",not out.startswith("MypyFile:"),"mypy parser [out]",code)
            if repo=="biomejs/biome" and p.startswith("crates/biome_js_parser/tests/js_test_suite/") and p.endswith((".js",".ts",".tsx",".jsx")) and not p.endswith(".d.ts"):
                add(p,p.rsplit(".",1)[1],p.split("/")[4]=="error","Biome spec_tests.rs")
            if repo=="babel/babel" and re.fullmatch(r"packages/babel-parser/test/fixtures/(jsx|typescript|core|es\d+)/[^/]+/[^/]+/input\.(js|ts|tsx)",p):
                if "/_" in p or "no-plugin" in p or "noPlugin" in p: continue
                base=p.rsplit("/",1)[0]+"/"
                opts=base+"options.json"
                out=base+"output.json"
                ext="jsx" if "/jsx/" in p else p.rsplit(".",1)[1]
                try:
                    if opts in names and json.loads(read(opts)).get("throws"):
                        add(p,ext,True,"Babel throws")
                    elif out in names:
                        ast=json.loads(read(out))
                        if ast.get("type")=="File":
                            add(p,ext,bool(ast.get("errors")),"Babel parser AST")
                except (ValueError,UnicodeError):
                    continue
            if repo=="facebook/react" and "/__tests__/fixtures/compiler/" in p and p.endswith((".js",".jsx",".tsx")):
                expected=p.rsplit(".",1)[0]+".expect.md"
                if expected not in names: continue
                text=read(p)
                if "@flow" in text or not re.search(r"<(?:[A-Za-z][\w.:-]*(?:\s|/?>)|>)",text): continue
                snapshot=read(expected)
                if "\n## Code\n" in snapshot and "## Error" not in snapshot and text.strip() in snapshot.split("## Code")[0]:
                    add(p,"tsx" if p.endswith(".tsx") else "jsx",False,"React compiler Code snapshot")
print(json.dumps(dict(archives=archives,items=items)))
