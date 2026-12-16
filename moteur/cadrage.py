"""Cadrage du visage : partage haut/bas, carte aux coins arrondis, tête entière. Fonctions pures (aucun accès au disque).

Zones : guide.json « zones »: {"haut": 960} = 960 px pour la scène, le reste pour le visage. Sans ce champ : l'ancien partage 1150 / 770
(les anciennes vidéos se remontent à l'identique). Les nouveaux guides écrivent zones: {"haut": 960} (50/50).
Visage : visage {z, yf} = largeur de l'image en multiple de 1080 (z=1 : pleine largeur) et ordonnée où se pose le repère (cx, cy).
Si z < 1 (image plus petite que la largeur), elle est posée dans une carte aux coins arrondis, marge latérale égale, fond de page autour.
visage.marge_v (facultatif) : marge haute et basse de la carte, plus fine que la marge latérale, pour une tête filmée de près.
Tête : tete {cheveux, menton} = distance en pixels de la prise entre le repère (cx, cy) et le haut des cheveux / le menton ;
sert à vérifier que la tête reste entière avec au moins 40 px d'air au-dessus des cheveux."""

HAUT_ANCIEN = 1150
HAUT_DEFAUT = 960  # défaut des nouveaux guides (50/50)
RAYON = 36
AIR_MIN = 40  # air minimal au-dessus des cheveux (px)
FOND_PAGE = "0xF8FAFC"
H = 1920


def haut(clip):
    """Hauteur de la zone scène : guide « zones.haut », sinon l'ancien partage (1150)."""
    z = clip.get("zones")
    return int(z["haut"]) if z and "haut" in z else HAUT_ANCIEN


def en_carte(clip):
    """Vrai si l'image du visage est plus petite que la largeur : elle va dans une carte arrondie."""
    return round(1080 * clip["visage"]["z"] / 2) * 2 < 1080


def cadre(clip):
    """Rectangle de la carte du visage {x, y, w, h, r} (pixels du cadre 1080 x 1920), ou None si l'image est pleine largeur."""
    if not en_carte(clip):
        return None
    sw = round(1080 * clip["visage"]["z"] / 2) * 2
    marge = (1080 - sw) // 2
    mv = int(clip["visage"].get("marge_v", marge))  # marge haute et basse de la carte (défaut : égale à la marge latérale)
    y0 = haut(clip) + mv
    return {"x": marge, "y": y0, "w": sw, "h": H - mv - y0, "r": RAYON}


def geometrie(clip, m):
    """Placement de l'image de la prise sur le calque 1080 x 1920 pour un morceau m ({cx, cy, plein}). Retourne un dict :
    mode (plein, partage, carte), s (échelle), sw, sh, yc (ordonnée où tombe le repère), et les mesures du filtre ffmpeg."""
    W, Ht = clip["largeur"], clip["hauteur"]
    plein = bool(m.get("plein"))
    z, yf = (clip["plein"]["z"], clip["plein"]["yf"]) if plein else (clip["visage"]["z"], clip["visage"]["yf"])
    sw = round(1080 * z / 2) * 2
    s = sw / W
    sh = round(Ht * s / 2) * 2
    if not plein and sw < 1080:  # carte
        c = cadre(clip)
        iy = round(yf - m["cy"] * s)
        iy = max(min(iy, c["y"]), c["y"] + c["h"] - sh)  # l'image couvre toute la carte
        coupe = c["y"] - iy
        return {"mode": "carte", "s": s, "sw": sw, "sh": sh, "yc": iy + m["cy"] * s, "cadre": c,
                "crop": (sw, min(c["h"], sh - coupe), 0, coupe), "pad": (c["x"], c["y"])}
    x, y = round(540 - m["cx"] * s), round(yf - m["cy"] * s)
    if plein and clip.get("zones") and sh >= H:
        y = min(max(y, H - sh), 0)  # plein écran (nouveaux guides) : l'image couvre tout le cadre, jamais de bande noire
    gauche = min(max(-x, 0), sw - 1080)
    haut_coupe, haut_marge = max(-y, 0), max(y, 0)
    h = min(sh - haut_coupe, H - haut_marge)
    return {"mode": "plein" if plein else "partage", "s": s, "sw": sw, "sh": sh, "yc": y + m["cy"] * s,
            "crop": (1080, h, gauche, haut_coupe), "pad": (0, haut_marge)}


def filtre(clip, m, hdr_sdr=""):
    """Filtre ffmpeg qui pose l'image de la prise sur le calque 1080 x 1920 (partage, plein écran ou carte)."""
    g = geometrie(clip, m)
    cw, ch, cx, cy = g["crop"]
    px, py = g["pad"]
    pre = hdr_sdr + "," if clip.get("hdr") and hdr_sdr else ""
    fond = FOND_PAGE if g["mode"] == "carte" else "0x0A0A0A"
    return f"{pre}scale={g['sw']}:{g['sh']}:flags=lanczos,crop={cw}:{ch}:{cx}:{cy},pad=1080:1920:{px}:{py}:color={fond}"


def morceau_plein(m):
    """Un morceau se place en plein écran pour le plan de fin (plein_ecran) comme pour un moment plein (plein)."""
    return bool(m.get("plein_ecran") or m.get("plein"))


def verifier_tete(clip):
    """Avertissements si la tête est coupée : moins de 40 px d'air au-dessus des cheveux (zone visage), menton hors cadre ou collé au bord.
    Sans champ « tete » dans le guide : aucune vérification."""
    t = clip.get("tete")
    if not t:
        return []
    avert, hz = [], haut(clip)
    for i, m in enumerate(clip["morceaux"]):
        plein = morceau_plein(m)
        g = geometrie(clip, {"cx": m["cx"], "cy": m["cy"], "plein": plein})
        s, yc = g["s"], g["yc"]
        cheveux, menton = yc - t["cheveux"] * s, yc + t["menton"] * s
        limite = 0 if plein else (g["cadre"]["y"] if g["mode"] == "carte" else hz) + AIR_MIN
        nom = f"morceau {i + 1} ({m['debut']:.2f}-{m['fin']:.2f}{', plein écran' if plein else ''})"
        if cheveux < limite:
            avert.append(f"{nom} : tête coupée ou moins de {AIR_MIN} px d'air : cheveux à y={cheveux:.0f}, la zone visage commence à y={limite - AIR_MIN:.0f}")
        if menton > H:
            avert.append(f"{nom} : menton coupé par le bas (y={menton:.0f} > {H})")
        elif menton > H - 20:
            avert.append(f"{nom} : menton collé au bord du bas (y={menton:.0f})")
    return avert


def proposer_cadrage(tete, largeur, zone_haut, air=60, bas=40):
    """Cadrage {z, yf} qui montre la tête entière dans la zone visage, avec `air` px au-dessus des cheveux et `bas` px sous le menton.
    z est plafonné à 1 (pleine largeur) : plus petit, l'image passe en carte arrondie."""
    ht = tete["cheveux"] + tete["menton"]
    z = 1.0
    for _ in range(4):
        sw = round(1080 * z / 2) * 2
        marge = (1080 - sw) // 2 if sw < 1080 else 0
        dispo = H - zone_haut - 2 * marge - air - bas
        s_max = dispo / ht
        z = min(s_max * largeur / 1080, 1.0)
    z = round(z, 3)
    s = round(1080 * z / 2) * 2 / largeur
    sw = round(1080 * z / 2) * 2
    marge = (1080 - sw) // 2 if sw < 1080 else 0
    return {"z": z, "yf": round(zone_haut + marge + air + tete["cheveux"] * s)}
