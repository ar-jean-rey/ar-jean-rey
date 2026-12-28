"""Comparer deux dossiers de captures produits par test_jeux.py."""
from pathlib import Path
import argparse
from PIL import Image, ImageChops

def comparer(avant, apres):
    jeux = sorted(p.parent.name for p in Path("jeux").glob("*/index.html"))
    assert len(jeux)==31
    for jeu in jeux:
        for largeur in (390,760,960):
            fichier = f"{jeu}-{largeur}.png"
            with Image.open(avant/fichier) as ancien, Image.open(apres/fichier) as nouveau:
                if ancien.size!=nouveau.size:
                    raise ValueError(f"{fichier} a changé de dimensions")
                ecart = ImageChops.difference(ancien.convert("RGB"), nouveau.convert("RGB"))
                if ecart.getbbox():
                    print(fichier, "modifié dans la zone",ecart.getbbox())

if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("avant",type=Path)
    cli.add_argument("apres",type=Path)
    options=cli.parse_args()
    comparer(options.avant,options.apres)
