"""Contrasta el catálogo público de la base temporal con el catálogo de origen."""
import json
import subprocess


def catalogo(page):
    source = subprocess.check_output([
        'node', '--input-type=module', '-e',
        "import {BUILT_IN_APPS} from './functions/_lib/core.mjs';"
        "console.log(JSON.stringify(BUILT_IN_APPS.map(a=>a.id)))"
    ], text=True)
    expected = json.loads(source)
    apps = page.evaluate("""async()=> (await (await fetch('/api/apps')).json())
                            .apps.filter(a=>a.builtIn).map(a=>a.id)""")
    assert apps and len(set(apps)) == len(apps), 'Catálogo vacío o repetido'
    assert sorted(apps) == sorted(expected), set(expected) ^ set(apps)
    return apps
