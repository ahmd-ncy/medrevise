# Construit la version publiée de MedRevise. À lancer après chaque modification : python3 build.py (sous Windows : python build.py)
# - index.html : version publiée (un seul fichier JS et un seul CSS, compressés) ;
# - dev.html   : version de développement (les modules un par un, non compressés) ;
# - sw.js      : fonctionnement hors connexion, avec la liste des fichiers de la version.
# Outils nécessaires : node avec terser et esbuild (npm i terser esbuild), cherchés dans TOOLS ou dans le PATH.
import os, re, hashlib, subprocess, glob, shutil

R = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.environ.get("MR_TOOLS", "/home/claude/mr/node_modules/.bin")


def tool(name):
    # cherché dans TOOLS, puis dans node_modules du projet, puis dans le PATH ;
    # sous Windows, les outils installés par npm se lancent par leur version .cmd
    names = ([name + ".cmd"] if os.name == "nt" else []) + [name]
    for d in (TOOLS, os.path.join(R, "node_modules", ".bin")):
        for n in names:
            p = os.path.join(d, n)
            if os.path.exists(p):
                return p
    return shutil.which(name)


# lecture et écriture en UTF-8 avec des fins de ligne Unix, quel que soit le système
def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def write(path, text):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


P = lambda *a: os.path.join(R, *a)
js = sorted(f for f in os.listdir(P("js")) if f.endswith(".js") and f != "00-version.js")

# numéro de version : empreinte du code et des styles
h = hashlib.sha1()
for f in js:
    h.update(read(P("js", f)).encode("utf-8"))
h.update(read(P("css", "app.css")).encode("utf-8"))
APPV = h.hexdigest()[:7]
write(P("js", "00-version.js"),
    '// Généré par build.py : numéro de la version publiée.\nconst APPV = "%s";\n' % APPV
)
js = sorted(js + ["00-version.js"])

# politique de sécurité du contenu
cfg = read(P("js", "00-config.js"))
sb = re.search(r'SB_URL = "([^"]+)"', cfg).group(1)
csp = (
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
    "font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self' "
    + sb + " " + sb.replace("https", "wss") + " data: blob:; "
    "worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'; manifest-src 'self'"
)

# fichiers compressés
for old in glob.glob(P("app.*.min.js")) + glob.glob(P("css", "app.*.min.css")):
    os.remove(old)
bundle = "\n;\n".join(read(P("js", f)) for f in js)
JSF, CSSF = "app.%s.min.js" % APPV, "css/app.%s.min.css" % APPV
write(P("_bundle.js"), bundle)
subprocess.run([tool("terser"), P("_bundle.js"), "-c", "-m", "--comments", "false", "-o", P(JSF)], check=True)
os.remove(P("_bundle.js"))
subprocess.run([tool("esbuild"), P("css", "app.css"), "--minify", "--log-level=warning", "--outfile=" + P(CSSF)], check=True)


def page(css, scripts):
    return (
        """<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<base href="/">
<meta http-equiv="Content-Security-Policy" content=\"""" + csp + """\">
<meta name="referrer" content="no-referrer">
<title>MedRevise</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="MedRevise : révise la médecine, méthodiquement. Cours, QCM notés comme au concours, flashcards, atlas 3D et planning.">
<meta name="theme-color" content="#0b1430">
<link rel="canonical" href="https://medrevise.fr/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MedRevise">
<meta property="og:title" content="MedRevise · Révisions de médecine">
<meta property="og:description" content="Cours, QCM notés comme au concours, flashcards, atlas 3D et planning jusqu’au concours.">
<meta property="og:url" content="https://medrevise.fr/">
<meta property="og:image" content="https://medrevise.fr/icons/icon-512.png">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="MedRevise">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icons/favicon.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="preload" href="fonts/inter-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/inter-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>html{background:#0b1430}</style>
<link rel="stylesheet" href=\"""" + css + """\">
</head>
<body>
<header id="top"></header>
<main id="app"></main>
<script src="vendor/supabase.js"></script>
""" + "".join('<script src="%s"></script>\n' % s for s in scripts) + """</body>
</html>
"""
    )


write(P("index.html"), page(CSSF, [JSF]))
# GitHub Pages sert 404.html pour toute adresse inconnue (/cours, /planning…) : l'app lit l'adresse et affiche la bonne page
write(P("404.html"), page(CSSF, [JSF]))
write(P("dev.html"), page("css/app.css", ["js/" + f for f in js]))

# service worker : fichiers gardés pour le hors connexion (pdf.js est mis en cache au premier usage)
files = ["./", "index.html", "manifest.webmanifest", CSSF, JSF, "vendor/supabase.js"] + \
    ["fonts/" + f for f in sorted(os.listdir(P("fonts")))] + ["icons/" + f for f in sorted(os.listdir(P("icons")))]
sw = read(P("sw.template.js")).replace("__VERSION__", APPV).replace(
    "__FILES__", ",\n  ".join('"%s"' % f for f in files))
write(P("sw.js"), sw)
print("version", APPV, "·", os.path.getsize(P(JSF)) // 1024, "Ko de JS,", os.path.getsize(P(CSSF)) // 1024, "Ko de CSS")
