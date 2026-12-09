//! Moteur pédagogique de F. Forge — compilé en WebAssembly.
//!
//! Quatre fonctions exposées à JavaScript via `wasm-bindgen` :
//! - `analyser_code_apprenti` : validation pédagogique d'un exercice.
//! - `simuler_tri_pas_a_pas` : enregistrement pas à pas d'un tri.
//! - `simuler_memoire_stack_heap` : état de la mémoire à chaque étape.
//! - `calculer_rang_scribe` : rang éditorial selon l'XP accumulée.
//!
//! Toutes les fonctions retournent une chaîne JSON sérialisée par `serde_json`.

use serde::Serialize;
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
// 1. Analyseur de code apprenti
// ---------------------------------------------------------------------------

fn compter_caractere(code: &str, c: char) -> usize {
    code.chars().filter(|&ch| ch == c).count()
}

fn syntaxe_de_base(code: &str) -> (bool, String) {
    let nettoye = code.trim();
    if nettoye.is_empty() {
        return (
            false,
            "Le code est vide : écrivez au moins une instruction.".to_string(),
        );
    }
    let accolades_ouvrantes = compter_caractere(code, '{');
    let accolades_fermantes = compter_caractere(code, '}');
    if accolades_ouvrantes != accolades_fermantes {
        return (
            false,
            format!(
                "Accolades déséquilibrées : {} ouvrante(s) contre {} fermante(s).",
                accolades_ouvrantes, accolades_fermantes
            ),
        );
    }
    let parentheses_ouvrantes = compter_caractere(code, '(');
    let parentheses_fermantes = compter_caractere(code, ')');
    if parentheses_ouvrantes != parentheses_fermantes {
        return (
            false,
            format!(
                "Parenthèses déséquilibrées : {} ouvrante(s) contre {} fermante(s).",
                parentheses_ouvrantes, parentheses_fermantes
            ),
        );
    }
    let crochets_ouvrants = compter_caractere(code, '[');
    let crochets_fermants = compter_caractere(code, ']');
    if crochets_ouvrants != crochets_fermants {
        return (
            false,
            format!(
                "Crochets déséquilibrés : {} ouvrant(s) contre {} fermant(s).",
                crochets_ouvrants, crochets_fermants
            ),
        );
    }
    if compter_caractere(code, '"') % 2 != 0 {
        return (
            false,
            "Une chaîne de caractères semble ouverte sans guillemet fermant.".to_string(),
        );
    }
    (true, "Syntaxe de base équilibrée.".to_string())
}

fn contient(code: &str, motif: &str) -> bool {
    code.contains(motif)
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

#[wasm_bindgen]
pub fn analyser_code_apprenti(code: &str, exercice_id: &str) -> String {
    let (syntaxe_ok, message_syntaxe) = syntaxe_de_base(code);
    // (condition remplie, libellé pédagogique)
    let mut controles: Vec<(bool, String)> = Vec::new();
    let mut conseil_par_defaut = "Relisez la consigne et comparez votre code à l'exemple corrigé du chapitre.".to_string();

    match exercice_id {
        "chap1-vars" => {
            conseil_par_defaut =
                "Déclarez une variable mutable typée, par exemple : let mut compteur: i32 = 0;"
                    .to_string();
            controles.push((contient_mot(code, "let"), "mot-clé « let » présent".to_string()));
            controles.push((
                contient_mot(code, "mut"),
                "mot-clé « mut » présent (mutabilité explicite)".to_string(),
            ));
            controles.push((
                contient(code, ":"),
                "annotation de type présente (ex. : i32, String, f64)".to_string(),
            ));
            controles.push((
                contient(code, "="),
                "initialisation avec « = » présente".to_string(),
            ));
            controles.push((
                contient(code, ";"),
                "point-virgule de fin d'instruction présent".to_string(),
            ));
        }
        "chap2-loop" => {
            conseil_par_defaut =
                "Bouclez avec for ou while, filtrez avec if, et combinez vos conditions avec && ou ||."
                    .to_string();
            controles.push((
                contient_mot(code, "for") || contient_mot(code, "while"),
                "boucle « for » ou « while » présente".to_string(),
            ));
            controles.push((contient_mot(code, "if"), "condition « if » présente".to_string()));
            controles.push((
                contient(code, "&&") || contient(code, "||"),
                "opérateur logique « && » ou « || » présent".to_string(),
            ));
            controles.push((
                contient(code, "==")
                    || contient(code, "!=")
                    || contient(code, "<=")
                    || contient(code, ">=")
                    || contient(code, "<")
                    || contient(code, ">"),
                "comparaison (==, !=, <, >, <=, >=) présente".to_string(),
            ));
            controles.push((
                contient_mot(code, "else")
                    || contient_mot(code, "break")
                    || contient_mot(code, "continue"),
                "branche « else », « break » ou « continue » présente".to_string(),
            ));
        }
        "chap3-array" => {
            conseil_par_defaut =
                "Créez un tableau contigu [1, 2, 3], empruntez-le avec & et parcourez-le avec .iter()."
                    .to_string();
            controles.push((
                contient(code, "[") && contient(code, "]"),
                "crochets [ ] de tableau présents".to_string(),
            ));
            controles.push((
                contient(code, "&"),
                "emprunt de référence « & » présent".to_string(),
            ));
            controles.push((
                contient(code, ".iter()")
                    || contient(code, ".len()")
                    || contient(code, "[0]")
                    || contient(code, ".get("),
                "accès par index, .iter() ou .len() présent".to_string(),
            ));
            controles.push((contient_mot(code, "let"), "déclaration « let » présente".to_string()));
            controles.push((
                contient(code, ";"),
                "point-virgule de fin d'instruction présent".to_string(),
            ));
        }
        "chap4-algo" => {
            conseil_par_defaut =
                "Définissez une fonction fn tri(...) qui parcourt le tableau et compare les éléments."
                    .to_string();
            controles.push((
                contient_mot(code, "fn"),
                "définition de fonction « fn » présente".to_string(),
            ));
            controles.push((
                contient(code, "->") || contient_mot(code, "return"),
                "type de retour « -> » ou « return » présent".to_string(),
            ));
            controles.push((
                contient_mot(code, "for") || contient_mot(code, "while"),
                "boucle de parcours « for » ou « while » présente".to_string(),
            ));
            controles.push((contient_mot(code, "if"), "condition « if » présente".to_string()));
            controles.push((
                contient(code, "len()") || contient(code, "swap") || contient(code, "<") || contient(code, ">"),
                "comparaison ou échange (len(), swap, <, >) présent".to_string(),
            ));
        }
        _ => {
            conseil_par_defaut =
                "Exercice inconnu : vérifiez l'identifiant transmis par la page.".to_string();
            controles.push((false, "identifiant d'exercice inconnu".to_string()));
        }
    }

    let controles_reussis = controles.iter().filter(|(ok, _)| *ok).count();
    let valide = syntaxe_ok && controles_reussis == controles.len() && !controles.is_empty();

    let xp_gagne: u32 = if valide {
        100
    } else {
        let partiel = (controles_reussis as u32) * 10 + if syntaxe_ok { 10 } else { 0 };
        partiel.min(90)
    };

    let titre = if valide {
        "Exercice validé par le moteur Rust".to_string()
    } else if !syntaxe_ok {
        "Syntaxe à corriger".to_string()
    } else {
        "Analyse en cours — quelques points à ajuster".to_string()
    };

    let mut lignes: Vec<String> = Vec::new();
    lignes.push(message_syntaxe);
    for (ok, libelle) in &controles {
        let marque = if *ok { "✓" } else { "✗" };
        lignes.push(format!("{} {}", marque, libelle));
    }
    let diagnostic = lignes.join(" · ");

    let conseil = if valide {
        "Parfait : tous les critères pédagogiques sont remplis. Estampillez le chapitre pour consolider votre XP.".to_string()
    } else {
        conseil_par_defaut
    };

    let resultat = ResultatAnalyse {
        valide,
        xp_gagne,
        titre,
        diagnostic,
        conseil,
    };
    serde_json::to_string(&resultat).unwrap_or_else(|_| {
        "{\"valide\":false,\"xp_gagne\":0,\"titre\":\"Erreur interne\",\"diagnostic\":\"Sérialisation impossible.\",\"conseil\":\"Rechargez la page.\"}".to_string()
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
        (750, "Rédacteur Technique"),
        (1500, "Maître d'Atelier"),
        (2500, "Architecte Émérite"),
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
