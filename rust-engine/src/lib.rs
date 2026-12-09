//! Moteur pédagogique de F. Forge — compilé en WebAssembly.
//!
//! Quatre fonctions exposées à JavaScript via `wasm-bindgen` :
//! - `analyser_code_apprenti` : validation pédagogique par moteur de règles.
//! - `simuler_tri_pas_a_pas` : enregistrement pas à pas d'un tri.
//! - `simuler_memoire_stack_heap` : état de la mémoire à chaque étape.
//! - `calculer_rang_scribe` : rang éditorial selon l'XP accumulée.
//!
//! Toutes les fonctions retournent une chaîne JSON sérialisée par `serde_json`.

use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;

// ---------------------------------------------------------------------------
// Types sérialisés
// ---------------------------------------------------------------------------

#[derive(Serialize)]
struct ResultatAnalyse {
    valide: bool,
    xp_gagne: u32,
    titre: String,
    diagnostic: String,
    conseil: String,
    criteres: Vec<Critere>,
}

#[derive(Serialize, Clone)]
struct EtapeTri {
    tableau: Vec<u32>,
    compares: Vec<usize>,
    echanges: Vec<usize>,
    tries: bool,
    comparaisons_total: usize,
    echanges_total: usize,
    explication: String,
}

#[derive(Serialize, Clone)]
struct BlocMemoire {
    nom: String,
    adresse: String,
    taille_octets: usize,
    #[serde(rename = "type")]
    type_: String,
    valeur: String,
}

#[derive(Serialize, Clone)]
struct Pointeur {
    de: String,
    vers: String,
}

#[derive(Serialize)]
struct EtatMemoire {
    etape: usize,
    titre: String,
    description: String,
    stack: Vec<BlocMemoire>,
    heap: Vec<BlocMemoire>,
    pointeurs: Vec<Pointeur>,
}

#[derive(Serialize)]
struct ResultatRang {
    rang: String,
    niveau: u32,
    xp: u32,
    xp_min_palier: u32,
    xp_max_palier: u32,
    pourcentage: f64,
    prochain_rang: String,
    xp_restant: u32,
}

// ---------------------------------------------------------------------------
// 1. Analyseur de code apprenti — moteur de règles déclaratives
// ---------------------------------------------------------------------------

#[derive(Serialize)]
struct Critere {
    ok: bool,
    libelle: String,
}

/// Règles d'une leçon, transmises en JSON par l'application.
///
/// ```json
/// {
///   "requis": ["let", "mut", "::"],
///   "interdits": [".unwrap()"],
///   "signature": "fn main",
///   "min_lignes": 2,
///   "verifier_delimiteurs": true,
///   "xp": 100,
///   "conseil": "Déclarez une variable mutable typée."
/// }
/// ```
#[derive(Deserialize, Default)]
struct Regles {
    #[serde(default)]
    requis: Vec<String>,
    #[serde(default)]
    interdits: Vec<String>,
    #[serde(default)]
    signature: String,
    #[serde(default = "min_lignes_defaut")]
    min_lignes: usize,
    #[serde(default = "delimiteurs_defaut")]
    verifier_delimiteurs: bool,
    #[serde(default = "xp_defaut")]
    xp: u32,
    #[serde(default)]
    conseil: String,
}

fn min_lignes_defaut() -> usize {
    1
}

fn delimiteurs_defaut() -> bool {
    true
}

fn xp_defaut() -> u32 {
    100
}

fn compter_caractere(code: &str, c: char) -> usize {
    code.chars().filter(|&ch| ch == c).count()
}

/// Présence d'un mot entier (délimité par des caractères non alphanumériques).
fn contient_mot(code: &str, mot: &str) -> bool {
    let mut debut = 0usize;
    while debut < code.len() {
        let Some(pos) = code[debut..].find(mot) else {
            break;
        };
        let idx = debut + pos;
        let avant_ok = if idx == 0 {
            true
        } else {
            let b = code.as_bytes()[idx - 1];
            !b.is_ascii_alphanumeric() && b != b'_'
        };
        let apres = idx + mot.len();
        let apres_ok = if apres >= code.len() {
            true
        } else {
            let b = code.as_bytes()[apres];
            !b.is_ascii_alphanumeric() && b != b'_'
        };
        if avant_ok && apres_ok {
            return true;
        }
        debut = idx + mot.len();
    }
    false
}

/// Un motif purement alphanumérique est cherché comme un mot entier ; un motif
/// contenant de la ponctuation (`&mut`, `->`, `.unwrap()`) ou commençant par un
/// chiffre (`0b`, `0x`) est cherché comme une sous-chaîne.
fn contient_motif(code: &str, motif: &str) -> bool {
    if motif.is_empty() {
        return true;
    }
    let alphanumerique = motif.chars().all(|c| c.is_alphanumeric() || c == '_');
    // Un motif qui commence par un chiffre (0b, 0x, 1_000) est un fragment de
    // littéral : on le cherche tel quel, sans exigence de frontière de mot.
    let commence_par_chiffre = motif.chars().next().map(|c| c.is_ascii_digit()).unwrap_or(false);
    if alphanumerique && !commence_par_chiffre {
        contient_mot(code, motif)
    } else {
        code.contains(motif)
    }
}

fn normaliser_espaces(texte: &str) -> String {
    texte.split_whitespace().collect::<Vec<&str>>().join(" ")
}

fn lignes_utiles(code: &str) -> Vec<&str> {
    code.lines().filter(|ligne| !ligne.trim().is_empty()).collect()
}

/// Vérifie l'équilibre des délimiteurs et des chaînes, sans analyse syntaxique.
fn equilibre_delimiteurs(code: &str) -> Result<(), String> {
    let paires = [('{', '}'), ('(', ')'), ('[', ']')];
    for (ouvrant, fermant) in paires {
        let ouverts = compter_caractere(code, ouvrant);
        let fermes = compter_caractere(code, fermant);
        if ouverts != fermes {
            return Err(format!(
                "délimiteurs {} / {} déséquilibrés ({} contre {})",
                ouvrant, fermant, ouverts, fermes
            ));
        }
    }
    if compter_caractere(code, '"') % 2 != 0 {
        return Err("chaîne de caractères ouverte sans guillemet fermant".to_string());
    }
    Ok(())
}

fn resultat_erreur(message: String) -> String {
    let resultat = ResultatAnalyse {
        valide: false,
        xp_gagne: 0,
        titre: "Règles illisibles".to_string(),
        diagnostic: message.clone(),
        conseil: "Vérifiez la définition des règles de cet exercice.".to_string(),
        criteres: vec![Critere {
            ok: false,
            libelle: message,
        }],
    };
    serde_json::to_string(&resultat).unwrap_or_else(|_| {
        "{\"valide\":false,\"xp_gagne\":0,\"titre\":\"Erreur interne\",\"diagnostic\":\"Sérialisation impossible.\",\"conseil\":\"Rechargez la page.\",\"criteres\":[]}".to_string()
    })
}

/// Valide le code d'un apprenti contre les règles déclaratives d'une leçon.
///
/// `lecon_num` sert uniquement au diagnostic (numéro absolu de 1 à 100).
#[wasm_bindgen]
pub fn analyser_code_apprenti(code: &str, lecon_num: u32, regles_json: &str) -> String {
    let regles: Regles = match serde_json::from_str(regles_json) {
        Ok(valeurs) => valeurs,
        Err(erreur) => {
            return resultat_erreur(format!("JSON de règles invalide : {erreur}"));
        }
    };

    let mut criteres: Vec<Critere> = Vec::new();
    let mut syntaxe_ok = true;

    // 1. Code non vide.
    let nombre_lignes = lignes_utiles(code).len();
    let non_vide = !code.trim().is_empty();
    criteres.push(Critere {
        ok: non_vide,
        libelle: if non_vide {
            format!("code présent ({nombre_lignes} ligne(s) utile(s))")
        } else {
            "le code est vide : écrivez au moins une instruction".to_string()
        },
    });
    if !non_vide {
        syntaxe_ok = false;
    }

    // 2. Équilibre des délimiteurs.
    if regles.verifier_delimiteurs && non_vide {
        match equilibre_delimiteurs(code) {
            Ok(()) => criteres.push(Critere {
                ok: true,
                libelle: "délimiteurs équilibrés ({} () []) et chaînes fermées".to_string(),
            }),
            Err(message) => {
                syntaxe_ok = false;
                criteres.push(Critere {
                    ok: false,
                    libelle: message,
                });
            }
        }
    }

    // 3. Nombre minimal de lignes utiles.
    if regles.min_lignes > 1 {
        let assez = nombre_lignes >= regles.min_lignes;
        criteres.push(Critere {
            ok: assez,
            libelle: if assez {
                format!("au moins {} ligne(s) de code", regles.min_lignes)
            } else {
                format!(
                    "{} ligne(s) utile(s) sur {} attendue(s)",
                    nombre_lignes, regles.min_lignes
                )
            },
        });
    }

    // 4. Signature attendue.
    if !regles.signature.trim().is_empty() {
        let attendu = normaliser_espaces(&regles.signature);
        let present = normaliser_espaces(code).contains(&attendu);
        criteres.push(Critere {
            ok: present,
            libelle: if present {
                format!("signature attendue « {} »", regles.signature)
            } else {
                format!("signature manquante : « {} »", regles.signature)
            },
        });
    }

    // 5. Motifs requis.
    for motif in &regles.requis {
        let present = contient_motif(code, motif);
        criteres.push(Critere {
            ok: present,
            libelle: if present {
                format!("« {motif} » présent")
            } else {
                format!("« {motif} » attendu")
            },
        });
    }

    // 6. Motifs interdits (API déconseillée pour cette leçon).
    for motif in &regles.interdits {
        let present = contient_motif(code, motif);
        criteres.push(Critere {
            ok: !present,
            libelle: if present {
                format!("« {motif} » est interdit dans cette leçon")
            } else {
                format!("aucun recours à « {motif} »")
            },
        });
    }

    let reussis = criteres.iter().filter(|c| c.ok).count();
    let total = criteres.len().max(1);
    let valide = syntaxe_ok && reussis == criteres.len() && !criteres.is_empty();

    let xp_reference = if regles.xp == 0 { 100 } else { regles.xp };
    let xp_gagne = if valide {
        xp_reference
    } else {
        let partiel = (reussis as u32)
            .saturating_mul(xp_reference)
            .checked_div(total as u32)
            .unwrap_or(0)
            .saturating_mul(6)
            / 10;
        partiel.min(xp_reference.saturating_sub(1))
    };

    let titre = if valide {
        format!("Leçon {lecon_num:02} validée par le moteur Rust")
    } else if !syntaxe_ok {
        "Syntaxe à corriger".to_string()
    } else {
        format!("Leçon {lecon_num:02} — {reussis}/{total} critères satisfaits")
    };

    let diagnostic = criteres
        .iter()
        .map(|critere| format!("{} {}", if critere.ok { "✓" } else { "✗" }, critere.libelle))
        .collect::<Vec<String>>()
        .join(" · ");

    let conseil = if valide {
        "Tous les critères sont satisfaits : estampillez la leçon pour consolider votre XP.".to_string()
    } else if !regles.conseil.trim().is_empty() {
        regles.conseil.clone()
    } else {
        "Reprenez les critères marqués ✗ un par un, puis validez à nouveau.".to_string()
    };

    let resultat = ResultatAnalyse {
        valide,
        xp_gagne,
        titre,
        diagnostic,
        conseil,
        criteres,
    };
    serde_json::to_string(&resultat).unwrap_or_else(|_| {
        "{\"valide\":false,\"xp_gagne\":0,\"titre\":\"Erreur interne\",\"diagnostic\":\"Sérialisation impossible.\",\"conseil\":\"Rechargez la page.\",\"criteres\":[]}".to_string()
    })
}

// ---------------------------------------------------------------------------
// 2. Simulateur de tri pas à pas
// ---------------------------------------------------------------------------

/// Génère un tableau pseudo-aléatoire déterministe (LCG en Rust pur).
fn generer_tableau(taille: usize) -> Vec<u32> {
    let n = taille.clamp(6, 24);
    // Générateur LCG déterministe (constantes de Knuth / MMIX).
    let mut etat: u64 = 42u64.wrapping_add((n as u64).wrapping_mul(7919));
    let mut tableau = Vec::with_capacity(n);
    for _ in 0..n {
        etat = etat
            .wrapping_mul(6364136223846793005)
            .wrapping_add(1442695040888963407);
        let valeur = (((etat >> 33) % 99) + 1) as u32;
        tableau.push(valeur);
    }
    tableau
}

fn pousser_etape(
    steps: &mut Vec<EtapeTri>,
    tableau: &[u32],
    compares: Vec<usize>,
    echanges: Vec<usize>,
    tries: bool,
    comps: &mut usize,
    swaps: &mut usize,
    explication: &str,
) {
    if !compares.is_empty() {
        *comps += 1;
    }
    if !echanges.is_empty() {
        *swaps += 1;
    }
    steps.push(EtapeTri {
        tableau: tableau.to_vec(),
        compares,
        echanges,
        tries,
        comparaisons_total: *comps,
        echanges_total: *swaps,
        explication: explication.to_string(),
    });
}

fn tri_bulles(tableau: &mut Vec<u32>) -> Vec<EtapeTri> {
    let mut steps = Vec::new();
    let mut comps = 0usize;
    let mut swaps = 0usize;
    pousser_etape(
        &mut steps,
        tableau,
        vec![],
        vec![],
        false,
        &mut comps,
        &mut swaps,
        "Tableau initial généré par le moteur Rust (LCG déterministe).",
    );
    let n = tableau.len();
    for i in 0..n {
        let mut echange_fait = false;
        for j in 0..n - i - 1 {
            let a = tableau[j];
            let b = tableau[j + 1];
            if a > b {
                tableau.swap(j, j + 1);
                echange_fait = true;
                pousser_etape(
                    &mut steps,
                    tableau,
                    vec![j, j + 1],
                    vec![j, j + 1],
                    false,
                    &mut comps,
                    &mut swaps,
                    &format!(
                        "Bulles : {} > {} — échange des positions {} et {}.",
                        a, b, j, j + 1
                    ),
                );
            } else {
                pousser_etape(
                    &mut steps,
                    tableau,
                    vec![j, j + 1],
                    vec![],
                    false,
                    &mut comps,
                    &mut swaps,
                    &format!("Bulles : {} ≤ {} — ordre correct, on continue.", a, b),
                );
            }
        }
        if !echange_fait {
            break;
        }
    }
    pousser_etape(
        &mut steps,
        tableau,
        vec![],
        vec![],
        true,
        &mut comps,
        &mut swaps,
        "Tri terminé : le tableau est ordonné.",
    );
    steps
}

fn tri_insertion(tableau: &mut Vec<u32>) -> Vec<EtapeTri> {
    let mut steps = Vec::new();
    let mut comps = 0usize;
    let mut swaps = 0usize;
    pousser_etape(
        &mut steps,
        tableau,
        vec![],
        vec![],
        false,
        &mut comps,
        &mut swaps,
        "Tableau initial généré par le moteur Rust (LCG déterministe).",
    );
    for i in 1..tableau.len() {
        let mut j = i;
        while j > 0 && tableau[j - 1] > tableau[j] {
            let a = tableau[j - 1];
            let b = tableau[j];
            tableau.swap(j - 1, j);
            pousser_etape(
                &mut steps,
                tableau,
                vec![j - 1, j],
                vec![j - 1, j],
                false,
                &mut comps,
                &mut swaps,
                &format!("Insertion : {} > {} — {} glisse vers la gauche.", a, b, b),
            );
            j -= 1;
        }
        if j > 0 {
            pousser_etape(
                &mut steps,
                tableau,
                vec![j - 1, j],
                vec![],
                false,
                &mut comps,
                &mut swaps,
                &format!(
                    "Insertion : {} ≤ {} — {} reste en place.",
                    tableau[j - 1],
                    tableau[j],
                    tableau[j]
                ),
            );
        }
    }
    pousser_etape(
        &mut steps,
        tableau,
        vec![],
        vec![],
        true,
        &mut comps,
        &mut swaps,
        "Tri terminé : le tableau est ordonné.",
    );
    steps
}

fn partition(
    tableau: &mut Vec<u32>,
    lo: usize,
    hi: usize,
    steps: &mut Vec<EtapeTri>,
    comps: &mut usize,
    swaps: &mut usize,
) -> usize {
    let pivot = tableau[hi];
    let mut i = lo;
    for j in lo..hi {
        let v = tableau[j];
        if v <= pivot {
            if i != j {
                tableau.swap(i, j);
                pousser_etape(
                    steps,
                    tableau,
                    vec![j, hi],
                    vec![i, j],
                    false,
                    comps,
                    swaps,
                    &format!(
                        "QuickSort : {} ≤ pivot {} — échange des positions {} et {}.",
                        v, pivot, i, j
                    ),
                );
            } else {
                pousser_etape(
                    steps,
                    tableau,
                    vec![j, hi],
                    vec![],
                    false,
                    comps,
                    swaps,
                    &format!("QuickSort : {} ≤ pivot {} — déjà en place.", v, pivot),
                );
            }
            i += 1;
        } else {
            pousser_etape(
                steps,
                tableau,
                vec![j, hi],
                vec![],
                false,
                comps,
                swaps,
                &format!("QuickSort : {} > pivot {} — on le laisse à droite.", v, pivot),
            );
        }
    }
    if i != hi {
        tableau.swap(i, hi);
        pousser_etape(
            steps,
            tableau,
            vec![i, hi],
            vec![i, hi],
            false,
            comps,
            swaps,
            &format!(
                "QuickSort : pivot {} prend sa place définitive en position {}.",
                pivot, i
            ),
        );
    } else {
        pousser_etape(
            steps,
            tableau,
            vec![i, hi],
            vec![],
            false,
            comps,
            swaps,
            &format!(
                "QuickSort : pivot {} déjà en place en position {}.",
                pivot, i
            ),
        );
    }
    i
}

fn quick_sort(
    tableau: &mut Vec<u32>,
    lo: usize,
    hi: usize,
    steps: &mut Vec<EtapeTri>,
    comps: &mut usize,
    swaps: &mut usize,
) {
    if lo < hi {
        let p = partition(tableau, lo, hi, steps, comps, swaps);
        if p > lo {
            quick_sort(tableau, lo, p - 1, steps, comps, swaps);
        }
        if p < hi {
            quick_sort(tableau, p + 1, hi, steps, comps, swaps);
        }
    }
}

fn tri_rapide(tableau: &mut Vec<u32>) -> Vec<EtapeTri> {
    let mut steps = Vec::new();
    let mut comps = 0usize;
    let mut swaps = 0usize;
    pousser_etape(
        &mut steps,
        tableau,
        vec![],
        vec![],
        false,
        &mut comps,
        &mut swaps,
        "Tableau initial généré par le moteur Rust (LCG déterministe).",
    );
    let n = tableau.len();
    if n > 1 {
        quick_sort(tableau, 0, n - 1, &mut steps, &mut comps, &mut swaps);
    }
    pousser_etape(
        &mut steps,
        tableau,
        vec![],
        vec![],
        true,
        &mut comps,
        &mut swaps,
        "Tri terminé : le tableau est ordonné.",
    );
    steps
}

#[wasm_bindgen]
pub fn simuler_tri_pas_a_pas(taille: usize, algorithme: &str) -> String {
    let mut tableau = generer_tableau(taille);
    let etapes = match algorithme {
        "insertion" => tri_insertion(&mut tableau),
        "quick" => tri_rapide(&mut tableau),
        _ => tri_bulles(&mut tableau),
    };
    serde_json::to_string(&etapes).unwrap_or_else(|_| "[]".to_string())
}

// ---------------------------------------------------------------------------
// 3. Simulateur de mémoire Stack / Heap
// ---------------------------------------------------------------------------

fn bloc(nom: &str, adresse: &str, taille_octets: usize, type_: &str, valeur: &str) -> BlocMemoire {
    BlocMemoire {
        nom: nom.to_string(),
        adresse: adresse.to_string(),
        taille_octets,
        type_: type_.to_string(),
        valeur: valeur.to_string(),
    }
}

fn pointeur(de: &str, vers: &str) -> Pointeur {
    Pointeur {
        de: de.to_string(),
        vers: vers.to_string(),
    }
}

#[wasm_bindgen]
pub fn simuler_memoire_stack_heap(etape: usize) -> String {
    let etat = match etape {
        1 => EtatMemoire {
            etape: 1,
            titre: "Une variable sur la Pile".to_string(),
            description:
                "let x: i32 = 42; — x vit sur la Stack, à adresse fixe connue à la compilation."
                    .to_string(),
            stack: vec![bloc("x", "0x7ff0_fff8", 4, "i32", "42")],
            heap: vec![],
            pointeurs: vec![],
        },
        2 => EtatMemoire {
            etape: 2,
            titre: "Deux variables empilées".to_string(),
            description:
                "let y: i32 = 7; — la Stack grandit vers le bas : y est empilé au-dessus de x."
                    .to_string(),
            stack: vec![
                bloc("y", "0x7ff0_fff0", 4, "i32", "7"),
                bloc("x", "0x7ff0_fff8", 4, "i32", "42"),
            ],
            heap: vec![],
            pointeurs: vec![],
        },
        3 => EtatMemoire {
            etape: 3,
            titre: "Une chaîne : pointeur sur la Pile, données sur le Tas".to_string(),
            description:
                "let s = String::from(\"forge\"); — s ne contient que trois mots (ptr, len, cap) sur la Stack ; les 5 lettres vivent sur le Heap."
                    .to_string(),
            stack: vec![
                bloc(
                    "s",
                    "0x7ff0_ffd8",
                    24,
                    "String (ptr, len, cap)",
                    "ptr → 0x55a0_1000 · len 5 · cap 5",
                ),
                bloc("y", "0x7ff0_fff0", 4, "i32", "7"),
                bloc("x", "0x7ff0_fff8", 4, "i32", "42"),
            ],
            heap: vec![bloc(
                "forge",
                "0x55a0_1000",
                5,
                "[u8]",
                "« f o r g e »",
            )],
            pointeurs: vec![pointeur("s", "0x55a0_1000")],
        },
        4 => EtatMemoire {
            etape: 4,
            titre: "Un vecteur : 16 octets contigus sur le Tas".to_string(),
            description:
                "let v = vec![1, 2, 3, 4]; — v est un triplet (ptr, len, cap) sur la Stack ; les 4 entiers occupent 16 octets contigus sur le Heap."
                    .to_string(),
            stack: vec![
                bloc(
                    "v",
                    "0x7ff0_ffb8",
                    24,
                    "Vec<i32> (ptr, len, cap)",
                    "ptr → 0x55a0_1020 · len 4 · cap 4",
                ),
                bloc(
                    "s",
                    "0x7ff0_ffd8",
                    24,
                    "String (ptr, len, cap)",
                    "ptr → 0x55a0_1000 · len 5 · cap 5",
                ),
                bloc("y", "0x7ff0_fff0", 4, "i32", "7"),
                bloc("x", "0x7ff0_fff8", 4, "i32", "42"),
            ],
            heap: vec![
                bloc("v", "0x55a0_1020", 16, "[i32] × 4", "[1, 2, 3, 4]"),
                bloc("forge", "0x55a0_1000", 5, "[u8]", "« f o r g e »"),
            ],
            pointeurs: vec![
                pointeur("v", "0x55a0_1020"),
                pointeur("s", "0x55a0_1000"),
            ],
        },
        5 => EtatMemoire {
            etape: 5,
            titre: "Un emprunt : un pointeur vers la Pile".to_string(),
            description:
                "let r = &x; — r est un pointeur de 8 octets sur la Stack qui désigne x. Aucune copie : on emprunte, on ne possède pas."
                    .to_string(),
            stack: vec![
                bloc("r", "0x7ff0_ffb0", 8, "&i32", "→ 0x7ff0_fff8 (x)"),
                bloc(
                    "v",
                    "0x7ff0_ffb8",
                    24,
                    "Vec<i32> (ptr, len, cap)",
                    "ptr → 0x55a0_1020 · len 4 · cap 4",
                ),
                bloc(
                    "s",
                    "0x7ff0_ffd8",
                    24,
                    "String (ptr, len, cap)",
                    "ptr → 0x55a0_1000 · len 5 · cap 5",
                ),
                bloc("y", "0x7ff0_fff0", 4, "i32", "7"),
                bloc("x", "0x7ff0_fff8", 4, "i32", "42"),
            ],
            heap: vec![
                bloc("v", "0x55a0_1020", 16, "[i32] × 4", "[1, 2, 3, 4]"),
                bloc("forge", "0x55a0_1000", 5, "[u8]", "« f o r g e »"),
            ],
            pointeurs: vec![
                pointeur("r", "x @ 0x7ff0_fff8"),
                pointeur("v", "0x55a0_1020"),
                pointeur("s", "0x55a0_1000"),
            ],
        },
        6 => EtatMemoire {
            etape: 6,
            titre: "Fin du bloc : tout est dépilé".to_string(),
            description:
                "Fin du bloc : la Stack est dépilée, le Heap est libéré par le compteur de références. La mémoire est rendue au système."
                    .to_string(),
            stack: vec![],
            heap: vec![],
            pointeurs: vec![],
        },
        7 => EtatMemoire {
            etape: 7,
            titre: "Un tableau : quatre cases contiguës".to_string(),
            description:
                "let t = [10, 20, 30, 40]; — les 4 entiers se suivent sans trou : t[1] est exactement 4 octets après t[0]. Le processeur adore cette contiguïté."
                    .to_string(),
            stack: vec![bloc(
                "t",
                "0x7ff0_ffc0",
                24,
                "[i32; 4]",
                "ptr → 0x55a0_1040 · len 4",
            )],
            heap: vec![bloc(
                "t[0..4]",
                "0x55a0_1040",
                16,
                "4 × i32 contigus",
                "0x55a0_1040: 10 · 0x55a0_1044: 20 · 0x55a0_1048: 30 · 0x55a0_104c: 40",
            )],
            pointeurs: vec![pointeur("t", "0x55a0_1040")],
        },
        _ => EtatMemoire {
            etape: 0,
            titre: "Programme démarré".to_string(),
            description:
                "Aucune variable n'est encore allouée : la Stack est vide, le Heap attend."
                    .to_string(),
            stack: vec![],
            heap: vec![],
            pointeurs: vec![],
        },
    };
    serde_json::to_string(&etat).unwrap_or_else(|_| {
        "{\"etape\":0,\"titre\":\"Programme démarré\",\"description\":\"État initial.\",\"stack\":[],\"heap\":[],\"pointeurs\":[]}".to_string()
    })
}

// ---------------------------------------------------------------------------
// 4. Rang éditorial du scribe
// ---------------------------------------------------------------------------

#[wasm_bindgen]
pub fn calculer_rang_scribe(xp: u32) -> String {
    let paliers: [(u32, &str); 5] = [
        (0, "Lecteur Apprenti"),
        (250, "Typographe Junior"),
        (500, "Rédacteur Technique"),
        (750, "Maître d'Atelier"),
        (1000, "Architecte Émérite"),
    ];
    let mut idx = 0usize;
    for (i, (seuil, _)) in paliers.iter().enumerate() {
        if xp >= *seuil {
            idx = i;
        }
    }
    let (min, rang) = paliers[idx];
    let est_max = idx + 1 >= paliers.len();
    let (max, prochain) = if est_max {
        (xp, "Rang maximal atteint".to_string())
    } else {
        (paliers[idx + 1].0, paliers[idx + 1].1.to_string())
    };
    let pourcentage = if est_max {
        100.0
    } else {
        ((xp - min) as f64 / (max - min) as f64 * 100.0).clamp(0.0, 100.0)
    };
    let xp_restant = if est_max { 0 } else { max - xp };
    let resultat = ResultatRang {
        rang: rang.to_string(),
        niveau: (idx + 1) as u32,
        xp,
        xp_min_palier: min,
        xp_max_palier: max,
        pourcentage,
        prochain_rang: prochain,
        xp_restant,
    };
    serde_json::to_string(&resultat).unwrap_or_else(|_| {
        "{\"rang\":\"Lecteur Apprenti\",\"niveau\":1,\"xp\":0,\"xp_min_palier\":0,\"xp_max_palier\":250,\"pourcentage\":0.0,\"prochain_rang\":\"Typographe Junior\",\"xp_restant\":250}".to_string()
    })
}

// ---------------------------------------------------------------------------
// Tests natifs — le moteur doit se vérifier sans navigateur ni WebAssembly
// ---------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    const REGLES: &str = r#"{
        "requis": ["String::from", "&str", ".len()"],
        "interdits": ["clone()"],
        "signature": "fn mesurer(texte: &str)",
        "min_lignes": 4,
        "verifier_delimiteurs": true,
        "xp": 130,
        "conseil": "Mesurez par emprunt : aucun clone n'est nécessaire."
    }"#;

    const SOLUTION: &str = r#"fn mesurer(texte: &str) -> usize {
    texte.len()
}

fn main() {
    let message = String::from("forge");
    println!("{}", mesurer(&message));
}"#;

    fn analyser(code: &str) -> serde_json::Value {
        let sortie = analyser_code_apprenti(code, 15, REGLES);
        serde_json::from_str(&sortie).expect("la sortie doit être un JSON valide")
    }

    #[test]
    fn la_solution_valide_rapporte_l_xp_plein() {
        let sortie = analyser(SOLUTION);
        assert_eq!(sortie["valide"], serde_json::Value::Bool(true));
        assert_eq!(sortie["xp_gagne"].as_u64(), Some(130));
        let criteres = sortie["criteres"].as_array().expect("critères présents");
        assert!(criteres
            .iter()
            .all(|critere| critere["ok"] == serde_json::Value::Bool(true)));
    }

    #[test]
    fn un_motif_interdit_bloque_la_validation() {
        let code = SOLUTION.replace("texte.len()", "texte.clone().len()");
        assert!(code.contains("clone()"));
        let sortie = analyser(&code);
        assert_eq!(sortie["valide"], serde_json::Value::Bool(false));
        let xp = sortie["xp_gagne"].as_u64().expect("xp numérique");
        assert!(xp > 0 && xp < 130, "XP partiel attendu, obtenu {xp}");
    }

    #[test]
    fn un_litteral_binaire_se_lit_0b() {
        assert!(contient_motif("let masque = 0b1010_1010;", "0b"));
        assert!(!contient_motif("let masque = 170;", "0b"));
        assert!(contient_motif("let teinte = 0xFF;", "0x"));
    }

    #[test]
    fn les_identifiants_se_cherchent_en_mot_entier() {
        assert!(contient_motif("let mut total = 0;", "mut"));
        assert!(!contient_motif("let immutable = 1;", "mut"));
        assert!(!contient_motif("let commutateur = true;", "mut"));
    }

    #[test]
    fn un_code_vide_est_refuse_et_ne_paie_presque_rien() {
        let sortie = analyser("");
        assert_eq!(sortie["valide"], serde_json::Value::Bool(false));
        assert_eq!(sortie["titre"], serde_json::Value::from("Syntaxe à corriger"));
        let xp = sortie["xp_gagne"].as_u64().expect("xp numérique");
        assert!(xp < 20, "un code vide ne peut pas rapporter {xp} XP");
    }

    #[test]
    fn un_delimiteur_ouvert_invalide_le_code() {
        let code = "fn main() {\n    println!(\"forge\");\n";
        let sortie = analyser(code);
        assert_eq!(sortie["valide"], serde_json::Value::Bool(false));
        assert_eq!(sortie["titre"], serde_json::Value::from("Syntaxe à corriger"));
    }

    #[test]
    fn un_json_de_regles_illisible_est_signale() {
        let sortie = analyser_code_apprenti(SOLUTION, 15, "{ pas du json }");
        let valeur: serde_json::Value = serde_json::from_str(&sortie).expect("JSON valide");
        assert_eq!(valeur["valide"], serde_json::Value::Bool(false));
        assert_eq!(valeur["titre"], serde_json::Value::from("Règles illisibles"));
    }

    #[test]
    fn le_rang_progresse_par_paliers() {
        let sortie = calculer_rang_scribe(520);
        let valeur: serde_json::Value = serde_json::from_str(&sortie).expect("JSON valide");
        assert_eq!(valeur["niveau"].as_u64(), Some(3));
        assert_eq!(valeur["rang"], serde_json::Value::from("Rédacteur Technique"));
    }

    #[test]
    fn le_tri_est_deterministe_et_trie() {
        let premier = simuler_tri_pas_a_pas(8, "quick");
        let second = simuler_tri_pas_a_pas(8, "quick");
        assert_eq!(premier, second, "même entrée, mêmes étapes");

        let etapes: serde_json::Value = serde_json::from_str(&premier).expect("JSON valide");
        let liste = etapes.as_array().expect("tableau d'étapes");
        assert!(!liste.is_empty());
        let dernier = liste.last().expect("dernière étape");
        let tableau: Vec<u64> = dernier["tableau"]
            .as_array()
            .expect("tableau")
            .iter()
            .map(|valeur| valeur.as_u64().expect("entier"))
            .collect();
        assert!(tableau.windows(2).all(|paire| paire[0] <= paire[1]));
    }

    #[test]
    fn le_schema_memoire_couvre_les_huit_jalons() {
        for etape in 0..8 {
            let sortie = simuler_memoire_stack_heap(etape);
            let valeur: serde_json::Value = serde_json::from_str(&sortie).expect("JSON valide");
            assert_eq!(valeur["etape"].as_u64(), Some(etape as u64));
            assert!(!valeur["titre"].as_str().unwrap_or("").is_empty());
        }
    }
}
