from pathlib import Path
import json,re
catalogue={}
for site in sorted(Path('jeux').glob('*/index.html')):
    dossier=site.parent
    fichiers={str(p) for p in dossier.iterdir() if p.is_file()}
    for url in re.findall(r'(?:src|href)="([^"]+)"',site.read_text()):
        if ':' in url: continue
        fichier,_,query=url.partition('?')
        p=(dossier/fichier).resolve().relative_to(Path.cwd())
        assert p.is_file(),p
        fichiers.discard(str(p))
        fichiers.add(str(p)+('?' + query if query else ''))
    catalogue[dossier.name]={'fichiers':sorted(fichiers),'octets':sum(Path(x.split('?')[0]).stat().st_size for x in fichiers)}
assert len(catalogue)==31
Path('fichiers.json').write_text(json.dumps(catalogue,indent=2)+'\n')
