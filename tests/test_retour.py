"""Essai de restauration dans un index Git temporaire. Aucun fichier de travail n'est écrasé."""
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import subprocess
import sys

def verifier(version):
    with TemporaryDirectory() as dossier:
        env={**os.environ,"GIT_INDEX_FILE":str(Path(dossier)/"index")}
        def git(*args):
            return subprocess.check_output(["git",*args],text=True,env=env).strip()
        cible=git("rev-parse","--verify",version+"^{tree}")
        git("read-tree",cible)
        assert git("write-tree")==cible
        assert git("ls-files","jeux/*/index.html").count("index.html")==31
        print("Version restaurable dans un index séparé",cible)

if __name__=="__main__":
    verifier(sys.argv[1])
