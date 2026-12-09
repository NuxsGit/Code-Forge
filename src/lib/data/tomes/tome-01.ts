import type { LeconContenu } from '$lib/types/course';

/**
 * Tome I — Les Fondations & Le Métal (leçons 01 à 10).
 *
 * Chaque leçon suit la méthode F. Forge : modèle mental d'abord (RAM, bits,
 * pointeurs), puis planche de code scrollytelling, clinique du compilateur et
 * exercice vérifié par le moteur de règles Rust.
 */
export const contenus: Record<string, LeconContenu> = {
  '01-comment-pense-un-ordinateur': {
    accroche:
      "Un ordinateur ne comprend ni les mots ni les images : il distingue deux tensions électriques, et rien d'autre. Toute la richesse d'un programme n'est qu'une longue conversation en base deux. Cette leçon installe le vocabulaire du cursus entier : bit, octet, adresse, complément à deux.",
    objectifs: [
      'Lire un octet en binaire et en hexadécimal sans calculatrice.',
      "Distinguer la valeur d'un nombre de sa représentation en mémoire.",
      "Reconnaître un débordement d'entier avant que rustc ne le refuse."
    ],
    codeTitle: 'PLANCHE 01 § LE MÉTAL ET SES DEUX ÉTATS',
    codeLines: [
      'fn main() {',
      '    let binaire = 0b1010_1010u8;   // 170',
      '    let hexadecimal = 0xAAu8;      // 170',
      '    let decimal = 170u8;           // 170',
      '    println!("{binaire} {hexadecimal} {decimal}");',
      '',
      '    let maximum: u8 = 255;',
      '    let enveloppe = maximum.wrapping_add(1); // 0, explicite',
      '    println!("{enveloppe}");',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Deux états, un alphabet',
        paragraphes: [
          "Un transistor est un interrupteur commandé électriquement : il laisse passer le courant ou il le bloque. Un bit est exactement cela — un choix entre deux états, notés 0 et 1. Rien dans cette définition ne parle d'addition, de texte ni de logique, et pourtant tout en découlera : en assemblant des interrupteurs, on construit des portes ET, OU, NON, puis un additionneur.",
          "Cette pauvreté est une force. Un signal électrique est bruité ; distinguer deux niveaux reste robuste, en distinguer dix ne le serait pas. C'est pourquoi les machines numériques comptent en base deux : chaque chiffre supplémentaire coûte un fil de plus. Retenez le prix exact : un chiffre binaire transporte une information élémentaire, pas davantage."
        ],
        highlightLines: '1-3'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Compter en base 2 (et en base 16)',
        paragraphes: [
          "En base dix, 407 vaut 4×100 + 0×10 + 7×1. En base deux, les poids doublent : 1, 2, 4, 8, 16, 32, 64, 128. Ainsi `0b1010_1010` vaut 128 + 32 + 8 + 2 = 170. Les groupes de quatre bits — des quartets — s'écrivent naturellement en hexadécimal : `1010` devient `A`, `1011` devient `B`, d'où `0xAA`.",
          "Rust accepte ces trois écritures dans le source : `170`, `0b1010_1010` et `0xAA` désignent le même octet, et les tirets bas sont purement cosmétiques. Ce qui change, c'est ce que l'humain perçoit : un masque de bits se lit mieux en binaire, un octet d'en-tête réseau en hexadécimal. Choisissez l'écriture pour le lecteur, pas pour la machine."
        ],
        highlightLines: '2-4'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: "L'octet, unité d'adressage",
        paragraphes: [
          "Huit bits forment un octet, et c'est l'unité que la mémoire sait adresser : chaque octet porte une adresse distincte. Un `i32` occupe donc quatre adresses consécutives, lues ensemble par le processeur. Sur une machine 64 bits, une adresse est elle-même un nombre de 64 bits — d'où le poids des pointeurs dans tout ce qui suivra.",
          "Cette granularité explique la notion de type. Le compilateur doit savoir combien d'octets lire à partir d'une adresse : un `u8` en lit un, un `f64` en lit huit. Sans le type, la même adresse pourrait désigner une infinité de valeurs différentes. Typer, c'est décider de la longueur du regard."
        ],
        highlightLines: '1-5'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Négatifs, complément à deux et débordement',
        paragraphes: [
          "Pour représenter −42 sans signe séparé, les machines utilisent le complément à deux : les valeurs négatives occupent la moitié supérieure de l'intervalle. Un `i8` va de −128 à 127, un `u8` de 0 à 255. L'asymétrie est voulue : le zéro n'a qu'une seule représentation, et il n'existe pas de −0 entier.",
          "Un débordement survient quand le résultat sort de cet intervalle. En mode debug, Rust panique ; en mode release, il enveloppe silencieusement — comportement que `wrapping_add` rend explicite. Le compilateur vous force ainsi à choisir consciemment, au lieu de subir une valeur fausse sans le savoir."
        ],
        highlightLines: '6-9'
      }
    ],
    clinique: {
      titre: 'Littéral hors plage : u8 ne contient pas 256',
      codeFaux: `fn main() {
    let octet: u8 = 256;
    println!("{octet}");
}`,
      erreur: `error: literal out of range for \`u8\`
 --> src/main.rs:2:21
  |
2 |     let octet: u8 = 256;
  |                     ^^^ the literal \`256\` does not fit into the type \`u8\`
  |
  = note: \`#[deny(overflowing_literals)]\` on by default`,
      explication:
        "Le compilateur refuse la valeur avant même de produire du code : 256 n'existe pas dans l'intervalle 0–255 d'un octet. Ce n'est pas une limite arbitraire, c'est l'arithmétique du complément à deux appliquée à huit bits, connue dès la compilation.",
      correction:
        "Élargissez le type (`let octet: u16 = 256;`) ou assumez l'enveloppement avec `255u8.wrapping_add(1)` — mais écrivez-le, ne le subissez pas."
    },
    exercice: {
      id: 'lecon-01',
      titre: 'Exercice 01 — Écrire un octet dans trois bases',
      consigne:
        "Déclarez un octet nommé `drapeau` valant `0b1100_0011`, affichez-le en décimal, puis affichez la même valeur en hexadécimal et son complément à un obtenu avec l'opérateur `!`. Le moteur vérifie la présence de `fn main`, d'un littéral binaire, d'un littéral hexadécimal, de l'opérateur `!` et d'un `println!`.",
      codeInitial: `fn main() {
    let drapeau = 0b0000_0000;
    println!("{drapeau}");
}`,
      indices: [
        '0b1100_0011 vaut 195 en décimal ; son complément à un s’obtient avec !drapeau.',
        '0xC3 est l’écriture hexadécimale du même octet : un littéral 0x suffit à satisfaire la règle.',
        'println! accepte plusieurs arguments : println!("{drapeau} {complement}");'
      ],
      regles: {
        requis: ['0b', '0x', '!', 'println'],
        interdits: [],
        signature: 'fn main',
        min_lignes: 3,
        verifier_delimiteurs: true,
        xp: 100,
        conseil:
          'Déclarez un littéral binaire, un littéral hexadécimal, puis appliquez ! à votre octet avant de l’afficher.'
      }
    }
  },

  '02-atelier-rust': {
    accroche:
      "Un fichier `.rs` n'est pas un programme : c'est un texte. Entre ce texte et un exécutable, il y a rustc, puis LLVM, puis un éditeur de liens. Cargo ne remplace rien de tout cela — il orchestre. Comprendre la chaîne évite des heures de confusion.",
    objectifs: [
      'Distinguer les rôles respectifs de rustc et de cargo.',
      'Créer, compiler et exécuter un projet en trois commandes.',
      "Lire un message d'erreur de compilation de bout en bout."
    ],
    codeTitle: "PLANCHE 02 § LA CHAÎNE D'OUTILS",
    codeLines: [
      '$ cargo new forge --bin',
      '$ cd forge',
      '$ cargo run',
      '   Compiling forge v0.1.0 (/home/scribe/forge)',
      '    Finished `dev` profile [unoptimized + debuginfo]',
      '     Running `target/debug/forge`',
      'Hello, world!',
      '',
      '$ cargo check        # type-check sans binaire',
      '$ cargo build --release',
      '$ rustc --explain E0308'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Du texte au binaire',
        paragraphes: [
          "`rustc` lit le fichier, le découpe en jetons, construit un arbre syntaxique, résout les types, vérifie les emprunts, puis abaisse le tout en MIR avant de confier la génération de code à LLVM. Chaque étape a son vocabulaire d'erreur : une accolade manquante n'est pas un problème de type, et un problème de type n'est pas un problème d'emprunt.",
          "Comprendre cet ordre évite une erreur fréquente : corriger les erreurs dans le désordre. rustc s'arrête à la première phase qui échoue ; les messages suivants peuvent donc être des conséquences. Traitez toujours la première erreur, recompilez, puis regardez la suivante."
        ],
        highlightLines: '1-7'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Cargo, chef d’orchestre',
        paragraphes: [
          "Cargo lit `Cargo.toml`, télécharge les dépendances, appelle rustc avec les bons drapeaux, range les sorties dans `target/`. `cargo check` fait tout sauf la génération de code : c'est la commande la plus rapide pour une boucle de développement, souvent dix fois plus courte que `cargo build`.",
          "`cargo run` compile puis exécute ; `cargo build --release` active les optimisations et déplace le binaire dans `target/release/`. Rappelez-vous que le mode change le comportement : en debug, les débordements paniquent ; en release, ils enveloppent. Un bug qui disparaît en release n'a pas été corrigé, il a été masqué."
        ],
        highlightLines: '8-10'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Anatomie d’un package',
        paragraphes: [
          "Un package contient `Cargo.toml`, un `Cargo.lock` (versions exactes résolues) et des sources. `src/main.rs` définit un binaire ; `src/lib.rs` définit une bibliothèque. Les deux peuvent coexister : la bibliothèque porte la logique testable, le binaire se contente d'appeler `main`.",
          "Le dossier `target/` est un cache : on peut le supprimer sans rien perdre, sinon du temps de compilation. `Cargo.lock` se versionne pour un binaire (reproductibilité) et se discute pour une bibliothèque publiée. Cette distinction reviendra au tome IV, quand nous organiserons plusieurs crates."
        ],
        highlightLines: '1-2'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Lire une erreur, pas la subir',
        paragraphes: [
          "Chaque diagnostic contient un code `E….` et souvent une suggestion. `rustc --explain E0308` ouvre une page détaillée avec des exemples complets — c'est la documentation la plus fiable qui soit, parce qu'elle est générée avec le compilateur que vous utilisez.",
          "Les avertissements méritent le même sérieux : une variable jamais utilisée, une comparaison toujours vraie, une conversion inutile. `cargo clippy` pousse l'analyse plus loin et propose des corrections idiomatiques. Prenez l'habitude de compiler sans avertissement : dans un projet qui en tolère cinquante, le cinquante-et-unième passe inaperçu."
        ],
        highlightLines: '11-11'
      }
    ],
    clinique: {
      titre: 'E0601 — un binaire sans point d’entrée',
      codeFaux: `fn demarrer() {
    println!("forgé");
}`,
      erreur: `error[E0601]: \`main\` function not found in crate \`forge\`
 --> src/main.rs:1:1
  |
  = note: consider adding a \`main\` function to \`src/main.rs\`
  = help: or add \`#![no_main]\` if you know what you are doing`,
      explication:
        "Un binaire doit exposer un point d'entrée. rustc ne devine pas : sans fn main, il n'y a rien à lancer. Le message nomme la crate, pas le fichier — ce qui déroute souvent les débutants.",
      correction:
        "Ajoutez `fn main() { demarrer(); }`, ou renommez `demarrer` en `main` si elle constitue réellement le point d'entrée."
    },
    exercice: {
      id: 'lecon-02',
      titre: 'Exercice 02 — Publier un premier binaire',
      consigne:
        "Écrivez un `main` qui déclare une constante `VERSION` de type `&str`, affiche `Forge opérationnelle` puis la version, et appelle une fonction `banniere()` que vous définirez. Le moteur exige `fn main`, une constante, un `println!` et au moins cinq lignes utiles.",
      codeInitial: `fn main() {
    println!("Forge opérationnelle");
}`,
      indices: [
        'Une constante s’écrit const VERSION: &str = "0.1.0"; en dehors de main.',
        'Appelez votre fonction depuis main : banniere();',
        'Déclarez fn banniere() { println!("— atelier ouvert —"); }'
      ],
      regles: {
        requis: ['fn main', 'const', 'println', 'fn '],
        interdits: [],
        signature: 'fn main',
        min_lignes: 5,
        verifier_delimiteurs: true,
        xp: 100,
        conseil:
          'Déclarez une constante de version, une fonction banniere, puis appelez-la depuis main avec deux affichages.'
      }
    }
  },

  '03-variables-immutabilite': {
    accroche:
      "Par défaut, une variable Rust ne varie pas. Ce n'est pas une taquinerie de langage : c'est un déplacement de la charge de la preuve, du runtime vers le compilateur. Cette leçon explique ce que l'immuabilité garantit, et ce que mut autorise exactement.",
    objectifs: [
      'Expliquer ce que `let` crée réellement : une liaison, pas une boîte.',
      'Distinguer mutation et masquage.',
      'Reconnaître l’erreur E0384 et la corriger sans désactiver la sécurité.'
    ],
    codeTitle: 'PLANCHE 03 § LIAISONS ET MUTABILITÉ',
    codeLines: [
      'fn main() {',
      '    let x = 5;',
      '    // x = 6; // error[E0384]',
      '',
      '    let mut y = 5;',
      '    y = 6;',
      '',
      '    let x = x + 1; // masquage : nouvelle liaison',
      '    println!("{x} {y}");',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Une liaison, pas une boîte',
        paragraphes: [
          "`let x = 5;` ne réserve pas une case modifiable : il établit une liaison entre le nom `x` et une valeur. Le compilateur peut alors traiter `x` comme une constante de fait, propager la valeur, et garantir à quiconque lit le code que ce nom ne bougera plus. C'est une information, pas une restriction.",
          "Cette garantie est contagieuse. Si `x` ne change pas, la fonction qui le reçoit peut le lire sans verrou, sans copie défensive, sans craindre une modification concurrente. L'immuabilité n'est donc pas une absence de fonctionnalité : c'est un invariant que l'optimiseur comme le relecteur peuvent exploiter."
        ],
        highlightLines: '1-3'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'mut, et ce qu’il autorise exactement',
        paragraphes: [
          "`let mut y = 5;` autorise `y = 6;`. Le mot-clé est visible sur la déclaration : un lecteur qui parcourt la fonction sait immédiatement quels noms sont susceptibles de changer. `mut` ne modifie ni le type ni la taille — il change ce que le vérificateur d'emprunts accepte.",
          "Attention à une confusion fréquente : `mut` autorise la réaffectation, pas le changement de type. `let mut y = 5; y = \"texte\";` reste une erreur E0308. Pour changer de type, il faut masquer la variable, ce que nous faisons deux sections plus loin."
        ],
        highlightLines: '5-6'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'L’erreur E0384, expliquée',
        paragraphes: [
          "Assigner deux fois une liaison immuable produit `cannot assign twice to immutable variable`. rustc affiche la première affectation et la tentative : c'est une carte du malentendu, pas une punition. Le compilateur vous montre où le contrat a été rompu.",
          "La correction n'est presque jamais d'ajouter `mut` partout. Le plus souvent, la variable n'a pas besoin d'exister : la valeur finale peut s'écrire en une seule expression. Ajouter `mut` est parfois juste ; l'ajouter par réflexe dissout l'information que le type portait."
        ],
        highlightLines: '2-3'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Pourquoi cela change votre code',
        paragraphes: [
          "Dans un langage où tout est mutable, chaque lecture est une question : cette valeur a-t-elle changé ? En Rust, la réponse est visible à la déclaration. Les fonctions deviennent plus courtes à comprendre, les revues de code plus rapides, et les bugs d'état partagé plus rares.",
          "Cette discipline prépare directement l'ownership : une valeur immuable peut être lue par plusieurs références sans conflit, tandis qu'une valeur mutable exige l'exclusivité. Vous venez de poser la première pierre du modèle mémoire du tome II."
        ],
        highlightLines: '8-9'
      }
    ],
    clinique: {
      titre: 'E0384 — réaffecter une variable immuable',
      codeFaux: `fn main() {
    let compteur = 0;
    compteur = compteur + 1;
    println!("{compteur}");
}`,
      erreur: `error[E0384]: cannot assign twice to immutable variable \`compteur\`
 --> src/main.rs:3:5
  |
2 |     let compteur = 0;
  |         -------- first assignment to \`compteur\`
3 |     compteur = compteur + 1;
  |     ^^^^^^^^^^^^^^^^^^^^^^^ cannot assign twice to immutable variable`,
      explication:
        "Le message ne dit pas « ajoutez mut » : il dit ce qui est violé, une seconde affectation, et il pointe la première. Le diagnostic est auto-suffisant si on le lit jusqu'au bout.",
      correction:
        "Soit `let mut compteur = 0;`, soit, souvent mieux, `let compteur = 0 + 1;` si la valeur est connue d'avance."
    },
    exercice: {
      id: 'lecon-03',
      titre: 'Exercice 03 — Une liaison mutable, une liaison stable',
      consigne:
        "Déclarez une liaison immuable `base: i32`, une liaison mutable `compteur` initialisée à `base`, puis incrémentez `compteur` trois fois avec `+=`. Affichez les deux valeurs. Le moteur exige `let`, `mut`, `i32` et au moins quatre lignes utiles.",
      codeInitial: `fn main() {
    let base: i32 = 10;
    println!("{base}");
}`,
      indices: [
        'let mut compteur: i32 = base; place la mutabilité sur la bonne liaison.',
        'compteur += 1; est équivalent à compteur = compteur + 1;',
        'Affichez les deux variables dans un seul println! pour prouver que base n’a pas bougé.'
      ],
      regles: {
        requis: ['let', 'mut', 'i32', 'println'],
        interdits: [],
        signature: 'fn main',
        min_lignes: 4,
        verifier_delimiteurs: true,
        xp: 100,
        conseil:
          'Déclarez base en i32, copiez-la dans une liaison mut, incrémentez trois fois, puis affichez les deux valeurs.'
      }
    }
  },

  '04-constantes-shadowing-portee': {
    accroche:
      "Nommer, renommer, cacher : trois gestes que Rust distingue avec précision. const, static, let et les blocs imbriqués dessinent une carte de la durée de vie des noms — et cette carte est vérifiée à la compilation, pas supposée.",
    objectifs: [
      'Choisir entre `let`, `const` et `static` selon le besoin réel.',
      'Utiliser le masquage sans perdre le lecteur.',
      "Prévoir l'instant exact où une valeur est libérée."
    ],
    codeTitle: 'PLANCHE 04 § NOMS, PORTÉES ET CONSTANTES',
    codeLines: [
      'const MAX_ESSAIS: u32 = 3;',
      'static BANNIERE: &str = "F. FORGE";',
      '',
      'fn main() {',
      '    let mesure = "42";',
      '    let mesure: u32 = mesure.parse().unwrap_or(0); // type changé',
      '    {',
      '        let mesure = mesure * 2; // masquage local',
      '        println!("intérieur : {mesure}");',
      '    }',
      '    println!("extérieur : {mesure} / {MAX_ESSAIS} / {BANNIERE}");',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'const et static : deux immuabilités différentes',
        paragraphes: [
          "`const` est remplacé par sa valeur à chaque usage : aucune adresse, aucun octet stocké, une évaluation garantie à la compilation. Son type est obligatoire, sans exception, parce qu'il n'existe aucun contexte d'inférence. Par convention, son nom s'écrit `SCREAMING_SNAKE_CASE`.",
          "`static` désigne au contraire un emplacement unique, à une adresse fixe, vivant toute la durée du programme. Utile pour une bannière partagée ou un cache global ; son type doit être `Sync` si vous voulez y accéder depuis plusieurs threads. Un `static mut` existe, mais son usage exige `unsafe` : nous y reviendrons au tome X."
        ],
        highlightLines: '1-2'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Le masquage : une nouvelle liaison, pas une mutation',
        paragraphes: [
          "`let mesure = mesure + 1;` ne modifie pas l'ancienne liaison : elle en crée une seconde, qui prend le nom. L'ancienne devient inaccessible mais continue d'exister jusqu'à la fin de la portée. C'est pour cela que le masquage peut changer le type — `let mesure: u32 = mesure.parse()...` — là où `mut` ne le peut pas.",
          "Le masquage est un outil de pipeline : on transforme une valeur par étapes successives, chaque étape portant un nom clair, sans jamais introduire de `mesure_v2`, `mesure_tmp` ou `mesure_finale`. Le danger est l'inverse : masquer cinq fois le même nom dans une fonction de cent lignes rend le débogage pénible."
        ],
        highlightLines: '5-6'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'La portée : des accolades, une frontière',
        paragraphes: [
          "Un bloc `{ … }` ouvre une portée. Une liaison née dedans meurt à l'accolade fermante ; un masquage interne disparaît en sortant, et la liaison extérieure redevient visible. Ce n'est pas une convention de style : c'est ce qui détermine quand `Drop` s'exécute.",
          "Les boucles et les fonctions créent aussi des portées. Une variable déclarée dans une boucle est recréée à chaque tour ; une variable déclarée avant la boucle persiste. Cette différence explique la plupart des bugs de compteur chez les débutants."
        ],
        highlightLines: '7-10'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Quand un nom meurt',
        paragraphes: [
          "À la fin d'une portée, Rust libère les valeurs dans l'ordre inverse de leur déclaration. Cette règle, appelée RAII, garantit qu'aucune ressource n'est oubliée : le fichier est fermé, le verrou relâché, la mémoire rendue — sans ramasse-miettes et sans incertitude sur le moment.",
          "Retenez la conséquence pratique : placer une valeur dans un bloc plus court qu'elle ne le nécessite allonge inutilement sa durée de vie, et peut provoquer des conflits d'emprunt évitables. La portée est un outil de conception, pas seulement une règle lexicale."
        ],
        highlightLines: '9-11'
      }
    ],
    clinique: {
      titre: 'Une constante sans type',
      codeFaux: `const SEUIL = 10;

fn main() {
    println!("{SEUIL}");
}`,
      erreur: `error: missing type for \`const\` item
 --> src/main.rs:1:13
  |
1 | const SEUIL = 10;
  |       -----   ^^ help: provide a type for the constant: \`: i32\``,
      explication:
        "Une constante est évaluée à la compilation : son type doit être connu sans contexte d'inférence. rustc propose la correction directement, ce qui en fait une erreur très facile à corriger — une fois qu'on a compris pourquoi.",
      correction: "`const SEUIL: i32 = 10;` — et par convention, le nom s'écrit `SEUIL` en majuscules."
    },
    exercice: {
      id: 'lecon-04',
      titre: 'Exercice 04 — Un pipeline de masquage',
      consigne:
        "Déclarez une constante `LIMITE: u32`, lisez une chaîne `\"7\"` en `u32` par masquage, doublez-la dans un bloc interne, puis affichez la valeur extérieure et la constante. Le moteur vérifie `const`, deux `let` successifs sur le même nom, une portée interne et un `println!`.",
      codeInitial: `const LIMITE: u32 = 3;

fn main() {
    let mesure = "7";
    println!("{mesure}");
}`,
      indices: [
        'Masquez mesure avec son type définitif : let mesure: u32 = mesure.parse().unwrap_or(0);',
        'Ouvrez un bloc { } et masquez à nouveau pour doubler, sans toucher à la valeur extérieure.',
        'La constante doit rester visible depuis main : déclarez-la avant la fonction.'
      ],
      regles: {
        requis: ['const', 'let', '{', 'println'],
        interdits: ['mut'],
        signature: 'fn main',
        min_lignes: 6,
        verifier_delimiteurs: true,
        xp: 100,
        conseil:
          'Enchaînez deux let sur le même nom (dont un dans un bloc), sans jamais utiliser mut, et affichez la valeur extérieure.'
      }
    }
  },

  '05-types-scalaires': {
    accroche:
      "Un type n'est pas une étiquette : c'est un contrat de taille, de plage de valeurs et d'opérations autorisées. Choisir `u8` plutôt que `i64`, c'est décider combien d'octets vous coûtez et quel comportement vous acceptez en cas de débordement.",
    objectifs: [
      "Choisir un entier d'après sa plage, et non par habitude.",
      "Comprendre l'inférence de type et les conversions explicites.",
      "Manipuler `char` sans le confondre avec un octet."
    ],
    codeTitle: 'PLANCHE 05 § LES TYPES SCALAIRES',
    codeLines: [
      'fn main() {',
      '    let petits: u8 = 255;',
      '    let signes: i64 = -9_000_000_000;',
      '    let flottant: f64 = 0.1 + 0.2;   // 0.30000000000000004',
      '    let drapeau: bool = true;',
      '    let lettre: char = \'é\';           // 4 octets, pas 1',
      '',
      '    println!("{petits} {signes} {flottant} {drapeau} {lettre}");',
      '    println!("0.1 + 0.2 == 0.3 ? {}", flottant == 0.3);',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Entiers signés, non signés, et taille',
        paragraphes: [
          "Les entiers signés vont de `i8` à `i128` ; les non signés de `u8` à `u128`, plus `isize` et `usize` dont la largeur suit l'architecture — 64 bits sur une machine moderne. Par défaut, un littéral entier non annoté est un `i32` : un compromis historique et pratique.",
          "Le choix n'est pas cosmétique. Un `u8` de 1 000 000 éléments pèse un mégaoctet ; un `u64` en pèse huit. À l'inverse, un compteur en `u8` déborde à 256. Enfin, `usize` est le type des indices et des longueurs : c'est lui que `Vec::len` renvoie, et le mélanger avec `i32` provoque des erreurs de type parfaitement justifiées."
        ],
        highlightLines: '2-3'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Flottants : IEEE-754, et ses pièges',
        paragraphes: [
          "`f32` et `f64` suivent la norme IEEE-754 : signe, exposant, mantisse. Ils ne peuvent pas représenter exactement 0,1 — seulement une approximation. D'où le résultat célèbre : `0.1 + 0.2` ne vaut pas `0.3`, mais `0.30000000000000004`. Ce n'est pas un bug de Rust, c'est l'arithmétique binaire.",
          "Conséquence directe : les flottants n'implémentent pas `Eq`, seulement `PartialEq`, et ne peuvent pas être clés de `HashMap`. Pour comparer, on teste un écart (`(a - b).abs() < 1e-9`) ; pour l'argent, on utilise des entiers en centimes. Ces réflexes évitent une famille entière de bugs silencieux."
        ],
        highlightLines: '4-4'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'bool et char : deux octets qui n’en sont pas',
        paragraphes: [
          "`bool` occupe un octet et ne connaît que deux valeurs. `char` occupe quatre octets et représente une valeur scalaire Unicode : `'é'`, `'漢'`, `'🦀'` tiennent dans un `char`, tandis qu'une lettre accentuée pèse deux octets en UTF-8 dans une `String`.",
          "Cette distinction est la source d'une confusion classique : une `String` n'est pas une collection de `char`. Elle est encodée en UTF-8, de longueur variable, et son indexation par caractère est interdite. Nous démonterons ce mécanisme au tome V, leçon 42."
        ],
        highlightLines: '5-6'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Inférence et conversions explicites',
        paragraphes: [
          "Rust infère le type d'après l'usage : `let x = 5;` puis `x as f64` suffit à fixer `x`. Les suffixes lèvent l'ambiguïté (`42u8`, `3.0f32`) sans annotation complète. Quand l'inférence échoue, le message indique les types candidats — lisez-le avant de chercher au hasard.",
          "La conversion `as` est une conversion primitive : elle tronque pour les entiers, arrondit pour les flottants, et ne signale rien. `300u32 as u8` vaut 44. Pour une conversion sûre, préférez `u8::try_from(300)`, qui renvoie un `Result` — nous y viendrons au tome VI."
        ],
        highlightLines: '7-9'
      }
    ],
    clinique: {
      titre: 'Débordement détecté à la compilation : 200 + 100 en u8',
      codeFaux: `const A: u8 = 200;
const B: u8 = 100;
const SOMME: u8 = A + B;

fn main() {
    println!("{SOMME}");
}`,
      erreur: `error: this arithmetic operation will overflow
 --> src/main.rs:3:19
  |
3 | const SOMME: u8 = A + B;
  |                   ^^^^^ attempt to compute \`200_u8 + 100_u8\`, which would overflow
  |
  = note: \`#[deny(arithmetic_overflow)]\` on by default`,
      explication:
        "Sur des constantes, rustc évalue l'expression lui-même : le dépassement est donc une erreur de compilation, refusée par défaut. Sur des liaisons `let`, le même calcul compile et n'échoue qu'à l'exécution — panique en debug, enroulement silencieux en release (300 devient 44).",
      correction:
        "Élargissez le type (`const SOMME: u16 = u16::from(A) + u16::from(B);`) ou traitez explicitement le dépassement avec `a.checked_add(b)`, qui renvoie `None` au lieu de mentir."
    },
    exercice: {
      id: 'lecon-05',
      titre: 'Exercice 05 — Un inventaire de types',
      consigne:
        "Déclarez un `u8` saturé à 255, un `i32` négatif, un `f64` valant 0,1 + 0,2 et un `char` accentué, puis affichez-les. Le moteur exige les quatre annotations de type, un `println!` et interdit `as` (conversion implicite masquée).",
      codeInitial: `fn main() {
    let petit = 255;
    println!("{petit}");
}`,
      indices: [
        'Annotez explicitement : let petit: u8 = 255; et let signe: i32 = -7;',
        'Le char s’écrit avec des apostrophes : let lettre: char = \'é\';',
        'Le moteur refuse as : utilisez u16::from(petit) si vous voulez élargir.'
      ],
      regles: {
        requis: ['u8', 'i32', 'f64', 'char', 'println'],
        interdits: [' as '],
        signature: 'fn main',
        min_lignes: 4,
        verifier_delimiteurs: true,
        xp: 120,
        conseil:
          'Quatre annotations de type explicites (u8, i32, f64, char), un affichage, et aucune conversion as.'
      }
    }
  },

  '06-types-composes': {
    accroche:
      "Deux façons de grouper des valeurs, deux contrats : le tuple accepte des types différents, le tableau impose un type unique et une taille fixe connue à la compilation. Cette différence décide de leur place en mémoire.",
    objectifs: [
      'Déstructurer un tuple en une seule ligne.',
      'Comprendre pourquoi la taille d’un tableau fait partie de son type.',
      'Parcourir un tableau avec `.iter()` plutôt qu’avec un index manuel.'
    ],
    codeTitle: 'PLANCHE 06 § TUPLES ET TABLEAUX',
    codeLines: [
      'fn main() {',
      '    let point: (i32, i32, &str) = (3, -4, "origine");',
      '    let (x, y, etiquette) = point;',
      '',
      '    let notes: [u8; 5] = [12, 8, 17, 9, 15];',
      '    let zeros = [0u8; 3];              // [0, 0, 0]',
      '',
      '    let somme: u32 = notes.iter().map(|n| *n as u32).sum();',
      '    println!("{x} {y} {etiquette} {somme} {zeros:?}");',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Le tuple : un groupement hétérogène',
        paragraphes: [
          "Un tuple associe des valeurs de types différents, dans un ordre fixe. `(i32, i32, &str)` occupe en mémoire la somme de ses composants, alignée selon la plus contraignante : trois champs ici, mais la taille exacte relève du compilateur. L'accès se fait par `.0`, `.1`, ou par déstructuration.",
          "Le tuple est parfait pour retourner plusieurs valeurs d'une fonction sans créer de type nommé. Dès qu'il dépasse trois champs, ou dès qu'il traverse une frontière d'API, préférez une `struct` : le nom des champs est une documentation que le tuple ne fournit pas."
        ],
        highlightLines: '2-3'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Le tableau : taille dans le type',
        paragraphes: [
          "`[u8; 5]` signifie cinq octets, pas « jusqu'à cinq ». La longueur fait partie du type : un `[u8; 5]` et un `[u8; 6]` sont deux types distincts, incompatibles. C'est ce qui permet au compilateur de connaître la taille exacte sur la pile, sans allocation.",
          "Un tableau vit sur la pile, dans le cadre de la fonction. Un `Vec`, lui, vit sur le tas et peut grandir — nous le verrons au tome V. La syntaxe `[0u8; 3]` crée un tableau de trois zéros : pratique, et strictement équivalent à `[0, 0, 0]` mais plus lisible pour de grandes tailles."
        ],
        highlightLines: '5-6'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Parcourir sans se tromper',
        paragraphes: [
          "`notes[i]` vérifie l'indice à l'exécution et panique hors bornes. `notes.iter()` produit une référence vers chaque élément, sans vérification répétée, et exprime l'intention : on parcourt tout, dans l'ordre. `.enumerate()` ajoute l'indice quand il est réellement utile.",
          "C'est le premier contact avec les itérateurs, qui reviendront longuement au tome V. Retenez dès maintenant le réflexe : si vous écrivez `for i in 0..notes.len()`, demandez-vous si `for note in &notes` ne dit pas la même chose plus simplement."
        ],
        highlightLines: '8-8'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Ordre mémoire et alignement',
        paragraphes: [
          "Les champs d'un tuple sont stockés dans l'ordre déclaré, mais le compilateur insère parfois des octets de remplissage pour respecter l'alignement. Un `(u8, u32)` peut occuper huit octets et non cinq : trois octets de bourrage, invisibles, mais bien présents dans les compteurs mémoire.",
          "C'est pourquoi l'ordre des champs d'une `struct` peut changer son empreinte. Nous mesurerons ce phénomène au tome X avec `std::mem::size_of`, et nous verrons que réordonner les champs est une optimisation gratuite et parfois spectaculaire."
        ],
        highlightLines: '2-2'
      }
    ],
    clinique: {
      titre: 'E0308 — deux tableaux, deux types',
      codeFaux: `fn main() {
    let notes: [u8; 5] = [12, 8, 17, 9, 15];
    let copie: [u8; 6] = notes;
    println!("{copie:?}");
}`,
      erreur: `error[E0308]: mismatched types
 --> src/main.rs:3:26
  |
2 |     let notes: [u8; 5] = [12, 8, 17, 9, 15];
  |                ------- expected due to this
3 |     let copie: [u8; 6] = notes;
  |                           ^^^^^ expected an array with a fixed size of 6 elements,
  |                                 found one with 5 elements`,
      explication:
        "La longueur fait partie du type : `[u8; 5]` et `[u8; 6]` ne sont pas compatibles. Ce n'est pas une conversion manquante, c'est une incompatibilité de types — et c'est ce qui garantit qu'aucun débordement de tableau n'est possible à la compilation.",
      correction:
        "Alignez les deux tailles, ou passez à une collection dynamique : `let copie: Vec<u8> = notes.to_vec();`."
    },
    exercice: {
      id: 'lecon-06',
      titre: 'Exercice 06 — Point et notes',
      consigne:
        "Déclarez un tuple `(i32, i32)` représentant un point, déstructurez-le, puis déclarez un tableau de cinq notes `u8`, calculez-en la somme avec `.iter()` et affichez le tout. Quartes lignes utiles minimum, `fn main` obligatoire.",
      codeInitial: `fn main() {
    let point = (0, 0);
    let notes: [u8; 5] = [10, 12, 14, 8, 16];
    println!("{point:?} {notes:?}");
}`,
      indices: [
        'Déstructurez : let (x, y) = point;',
        'Sommez sans index : notes.iter().map(|n| *n as u32).sum::<u32>()',
        'Affichez x, y et la somme dans un même println! pour prouver la cohérence.'
      ],
      regles: {
        requis: ['let (', '[u8; 5]', '.iter()', 'println'],
        interdits: ['[0]', '[1]'],
        signature: 'fn main',
        min_lignes: 4,
        verifier_delimiteurs: true,
        xp: 120,
        conseil:
          'Déstructurez le tuple avec let (x, y) = point; et parcourez le tableau avec .iter() plutôt qu’avec des indices.'
      }
    }
  },

  '07-anatomie-fonction': {
    accroche:
      "Une fonction Rust est une expression : sa dernière ligne décide de tout. Comprendre la différence entre instruction et expression, c'est comprendre la moitié de la syntaxe du langage — et la raison d'être des points-virgules.",
    objectifs: [
      'Distinguer expression et instruction.',
      'Écrire une fonction qui retourne une valeur sans `return` explicite.',
      'Lire une signature comme un contrat de types.'
    ],
    codeTitle: 'PLANCHE 07 § FONCTIONS ET EXPRESSIONS',
    codeLines: [
      'fn carre(n: i64) -> i64 {',
      '    n * n          // expression finale, sans point-virgule',
      '}',
      '',
      'fn division(a: i32, b: i32) -> Option<i32> {',
      '    if b == 0 {',
      '        None',
      '    } else {',
      '        Some(a / b)',
      '    }',
      '}',
      '',
      'fn main() {',
      '    println!("{} {:?}", carre(7), division(9, 3));',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Instruction ou expression ?',
        paragraphes: [
          "Une instruction effectue une action et ne produit pas de valeur ; une expression en produit une. `let x = 5;` est une instruction. `5` est une expression. `if`, `match`, un bloc `{ … }` sont aussi des expressions — c'est pourquoi `let y = if ok { 1 } else { 2 };` compile.",
          "Le point-virgule transforme une expression en instruction, en jetant sa valeur. D'où l'erreur classique : écrire `n * n;` dans une fonction qui retourne `i64` produit `mismatched types: expected i64, found ()`. Le `()` est le type de l'absence de valeur — le prix du point-virgule de trop."
        ],
        highlightLines: '1-3'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Signature : un contrat lisible',
        paragraphes: [
          "`fn carre(n: i64) -> i64` déclare un nom, un paramètre typé, un type de retour. Les types de paramètres ne sont jamais inférés : une fonction est une frontière d'API, et le compilateur refuse de deviner ce que l'appelant pourrait vouloir.",
          "Le type de retour peut être omis uniquement s'il vaut `()`. Une fonction sans retour explicite retourne `()` ; une fonction dont le corps ne se termine jamais — `panic!`, `loop {}` — a le type `!`, dit « never type », compatible avec tout type de retour."
        ],
        highlightLines: '5-11'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'return existe, mais on s’en passe',
        paragraphes: [
          "`return` termine immédiatement la fonction et reste utile pour une sortie anticipée. Dans le cas nominal, la dernière expression suffit et se lit mieux : pas de mot-clé, pas de variable intermédiaire, une seule règle de lecture. Les deux styles sont valides ; choisissez la clarté.",
          "Une fonction peut aussi avoir plusieurs points de sortie exprimés par `if/else` en position d'expression. Veillez alors à ce que toutes les branches produisent le même type : le compilateur vérifie chacune d'elles, y compris celles que vous croyez inaccessibles."
        ],
        highlightLines: '6-10'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Fonctions et pile d’appels',
        paragraphes: [
          "Chaque appel empile un cadre : paramètres, variables locales, adresse de retour. À la sortie, le cadre est dépilé d'un bloc, ce qui rend l'appel peu coûteux. C'est pourquoi préférer une fonction courte à une copie de code n'est pas seulement une question de style.",
          "Les paramètres sont passés par valeur — donc déplacés ou copiés selon leur type. Pour éviter une copie, on passe une référence : `&str` plutôt que `String`, comme nous le verrons à la leçon 16. Ce choix est visible dans la signature, et c'est précisément l'intérêt."
        ],
        highlightLines: '13-15'
      }
    ],
    clinique: {
      titre: 'E0308 — le point-virgule de trop',
      codeFaux: `fn carre(n: i64) -> i64 {
    n * n;
}

fn main() {
    println!("{}", carre(4));
}`,
      erreur: `error[E0308]: mismatched types
 --> src/main.rs:1:24
  |
1 | fn carre(n: i64) -> i64 {
  |    -----            ^^^ expected \`i64\`, found \`()\`
2 |     n * n;
  |          - help: remove this semicolon to return this value`,
      explication:
        "Le point-virgule transforme l'expression `n * n` en instruction : sa valeur est jetée, le corps vaut `()`, incompatible avec `i64`. rustc indique exactement le caractère à supprimer.",
      correction: "Retirez le point-virgule final : `n * n` devient l'expression de retour de la fonction."
    },
    exercice: {
      id: 'lecon-07',
      titre: 'Exercice 07 — Une fonction qui calcule',
      consigne:
        "Écrivez une fonction `somme_carres(a: i64, b: i64) -> i64` qui retourne la somme des carrés de ses paramètres, sans `return` ni point-virgule final, puis appelez-la depuis `main`. Le moteur exige la signature complète, une expression finale et un `println!`.",
      codeInitial: `fn somme_carres(a: i64, b: i64) -> i64 {
    0
}

fn main() {
    println!("{}", somme_carres(3, 4));
}`,
      indices: [
        'La dernière expression doit être a * a + b * b, sans point-virgule.',
        'La signature doit correspondre exactement à somme_carres(a: i64, b: i64) -> i64.',
        'N’utilisez pas return : l’expression finale suffit.'
      ],
      regles: {
        requis: ['fn somme_carres', '-> i64', 'a * a', 'b * b', 'println'],
        interdits: ['return'],
        signature: 'fn somme_carres(a: i64, b: i64) -> i64',
        min_lignes: 4,
        verifier_delimiteurs: true,
        xp: 120,
        conseil:
          'Respectez la signature au caractère près, terminez par l’expression a * a + b * b et n’utilisez pas return.'
      }
    }
  },

  '08-embranchements-logiques': {
    accroche:
      "Le conditionnel Rust n'est pas une instruction : c'est une valeur. Les deux branches doivent produire le même type, et le compilateur vérifie chacune d'elles — y compris celle que vous pensez impossible.",
    objectifs: [
      "Utiliser `if` en position d'expression.",
      'Écrire des conditions lisibles avec `&&`, `||` et la négation.',
      'Reconnaître une branche manquante avant la compilation.'
    ],
    codeTitle: 'PLANCHE 08 § EMBRANCHEMENTS',
    codeLines: [
      'fn mention(note: u8) -> &\'static str {',
      '    if note >= 16 {',
      '        "très bien"',
      '    } else if note >= 14 {',
      '        "bien"',
      '    } else if note >= 10 {',
      '        "passable"',
      '    } else {',
      '        "insuffisant"',
      '    }',
      '}',
      '',
      'fn main() {',
      '    let note = 15;',
      '    println!("{} — {}", note, mention(note));',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'if est une expression',
        paragraphes: [
          "`let statut = if note >= 10 { \"reçu\" } else { \"ajourné\" };` compile parce que les deux branches produisent un `&str`. Une branche qui renvoie `i32` et l'autre `f64` provoque E0308 : le type de l'expression conditionnelle doit être unique et connu à la compilation.",
          "Cette contrainte a un effet secondaire utile : pas de valeur par défaut implicite. Dans un langage où `if` sans `else` renvoie une valeur par défaut, il faut se souvenir de cette valeur. Ici, l'absence de branche est visible — quand elle est permise, c'est que le résultat est `()`."
        ],
        highlightLines: '2-10'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Des conditions qui se lisent',
        paragraphes: [
          "`&&` et `||` court-circuitent : la partie droite n'est évaluée que si nécessaire. Cette propriété n'est pas une optimisation facultative, c'est un contrat de sûreté — `if i < v.len() && v[i] > 0` est correct uniquement parce que la seconde moitié est protégée par la première.",
          "L'ordre des opérandes a donc un sens. Placez d'abord la condition la moins coûteuse ou la plus restrictive ; surtout, ne comptez jamais sur l'évaluation de la partie droite quand la gauche est fausse. Ce réflexe évite des paniques que le compilateur ne peut pas prévenir."
        ],
        highlightLines: '2-7'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'else if et la pyramide',
        paragraphes: [
          "Les chaînes `else if` sont correctes, mais elles deviennent vite une pyramide difficile à lire et à tester. Dès qu'il y a plus de trois cas, `match` — tome III, leçon 26 — exprime la même logique de façon exhaustive et vérifiée.",
          "Autre piège : l'ordre des conditions. `if note >= 10` placé avant `if note >= 16` rend la seconde inatteignable. Le compilateur ne signale pas toujours cette redondance ; clippy, lui, détecte certaines de ces situations."
        ],
        highlightLines: '3-9'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Conditions composées et booléens nommés',
        paragraphes: [
          "Quand une condition dépasse une ligne, nommez-la : `let est_majeur = age >= 18;` puis `if est_majeur && a_signe { … }`. Le nom documente l'intention et le message d'erreur devient lisible en cas de bug.",
          "Les booléens ne sont pas des entiers en Rust : `if 1 { }` ne compile pas. Cette rigidité supprime une classe entière d'erreurs de conversion, au prix d'une comparaison explicite — un échange que vous ne regretterez pas."
        ],
        highlightLines: '14-15'
      }
    ],
    clinique: {
      titre: 'E0308 — deux branches, deux types',
      codeFaux: `fn main() {
    let note = 15;
    let statut = if note >= 10 { "reçu" } else { 0 };
    println!("{statut}");
}`,
      erreur: `error[E0308]: \`if\` and \`else\` have incompatible types
 --> src/main.rs:3:43
  |
3 |     let statut = if note >= 10 { "reçu" } else { 0 };
  |                                  ------          ^ expected \`&str\`, found integer
  |                                  |
  |                                  expected because of this`,
      explication:
        "Une expression conditionnelle produit un seul type : les deux branches doivent s'accorder. Ici l'une renvoie une chaîne, l'autre un entier — le compilateur nomme les deux et désigne l'origine de l'attente.",
      correction:
        "Rendez les branches homogènes : `if note >= 10 { \"reçu\" } else { \"ajourné\" }`. Si le type diffère réellement, transformez plutôt en `match` sur une énumération."
    },
    exercice: {
      id: 'lecon-08',
      titre: 'Exercice 08 — Une mention, quatre cas',
      consigne:
        "Écrivez une fonction `mention(note: u8) -> &'static str` qui retourne `très bien`, `bien`, `passable` ou `insuffisant` selon des seuils 16, 14 et 10. Le moteur exige la signature, deux `else if`, un `else` et un appel depuis `main`.",
      codeInitial: `fn mention(note: u8) -> &'static str {
    "insuffisant"
}

fn main() {
    println!("{}", mention(15));
}`,
      indices: [
        'La signature exacte contient le lifetime : fn mention(note: u8) -> &\'static str.',
        'Ordonnez les seuils du plus grand au plus petit, avec else if note >= 14 puis else if note >= 10.',
        'Terminez par else { "insuffisant" } pour couvrir tous les cas.'
      ],
      regles: {
        requis: ['fn mention', "-> &'static str", 'else if', 'else', 'println'],
        interdits: [],
        signature: 'fn mention(note: u8)',
        min_lignes: 6,
        verifier_delimiteurs: true,
        xp: 120,
        conseil:
          'Respectez la signature avec &\'static str et enchaînez les seuils 16, 14, 10 avant un else final.'
      }
    }
  },

  '09-art-de-repeter': {
    accroche:
      "Trois boucles, trois intentions : répéter jusqu'à une condition, tester avant chaque tour, ou parcourir un domaine borné. Choisir la mauvaise boucle n'est pas une faute de style — c'est souvent la source d'un décalage d'indice.",
    objectifs: [
      "Récupérer une valeur depuis `loop` grâce à `break`.",
      'Choisir entre `while` et `for` selon le contrat de sortie.',
      'Utiliser `continue`, `break` et les étiquettes à bon escient.'
    ],
    codeTitle: 'PLANCHE 09 § BOUCLES ET CONTRÔLE',
    codeLines: [
      'fn main() {',
      '    let mut compteur = 0;',
      '    let resultat = loop {',
      '        compteur += 1;',
      '        if compteur == 3 {',
      '            break compteur * 10;',
      '        }',
      '    };',
      '',
      '    for i in 0..5 {',
      '        if i % 2 == 0 { continue; }',
      '        println!("impair : {i}");',
      '    }',
      '    println!("résultat : {resultat}");',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'loop : la boucle qui rend une valeur',
        paragraphes: [
          "`loop { … }` répète indéfiniment. Particularité décisive : `break valeur;` fait de la boucle entière une expression qui produit cette valeur. C'est le moyen idiomatique d'écrire « cherche jusqu'à trouver, puis rends le résultat ».",
          "Une boucle `loop` sans `break` atteignable a le type `!` : le compilateur sait qu'elle ne se termine pas, et accepte donc qu'elle soit utilisée partout. C'est exactement ce que fait `main` dans un serveur : boucler pour toujours est un contrat, pas un oubli."
        ],
        highlightLines: '3-8'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'while : tester avant d’entrer',
        paragraphes: [
          "`while condition { … }` évalue la condition avant chaque tour, y compris le premier. Si la condition est fausse dès le départ, le corps ne s'exécute jamais. C'est le bon outil quand la condition de sortie dépend d'un état complexe, non d'un simple compteur.",
          "Oublier de faire évoluer l'état testé produit une boucle infinie. Rust ne l'interdit pas — un programme peut légitimement boucler — mais le compilateur signale les variables jamais modifiées dans la boucle, ce qui attrape la majorité des cas."
        ],
        highlightLines: '10-13'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'for : parcourir sans index',
        paragraphes: [
          "`for i in 0..5` parcourt 0, 1, 2, 3, 4 — la borne haute est exclue, ce qui donne naturellement les longueurs exactes. `0..=5` inclut 5. Pour parcourir une collection, `for element in &collection` évite tout indice et tout risque de dépassement.",
          "Les étiquettes (`'externe: loop`) permettent de sortir d'une boucle imbriquée sans drapeau auxiliaire. Utilisées avec parcimonie, elles simplifient réellement certaines recherches dans un tableau à deux dimensions."
        ],
        highlightLines: '10-13'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'break, continue et coût cache',
        paragraphes: [
          "`continue` saute à l'itération suivante ; `break` sort. Les deux sont des outils de clarté quand ils évitent d'imbriquer tout le corps dans un `if`. À l'inverse, un `break` au milieu d'une boucle longue oblige le lecteur à chercher la sortie : documentez-la par un commentaire.",
          "Sur le plan matériel, parcourir un tableau dans l'ordre est bien plus rapide que dans le désordre : le préchargeur lit des lignes de cache de 64 octets. Une boucle `for` sur un `Vec` est donc souvent plus rapide qu'une boucle `while` avec accès aléatoire, à travail égal."
        ],
        highlightLines: '11-12'
      }
    ],
    clinique: {
      titre: 'E0308 — un break qui ne rend rien',
      codeFaux: `fn main() {
    let resultat: i32 = loop {
        break;
    };
    println!("{resultat}");
}`,
      erreur: `error[E0308]: mismatched types
 --> src/main.rs:2:24
  |
2 |     let resultat: i32 = loop {
  |         --------        ^^^^ expected \`i32\`, found \`()\`
3 |         break;
  |         ----- evaluates to \`()\`
  |
help: give it a value to break with
  |
3 |         break 0;
  |               +`,
      explication:
        "Un `break` nu termine la boucle avec la valeur `()`. Si l'expression `loop` doit produire un `i32`, il faut fournir cette valeur au `break`. rustc propose même la syntaxe exacte.",
      correction: "Écrivez `break 0;` — ou, si la valeur n'a pas de sens, déclarez `let () = loop { break; };` et n'affectez pas le résultat."
    },
    exercice: {
      id: 'lecon-09',
      titre: 'Exercice 09 — Boucler avec intention',
      consigne:
        "Écrivez un `loop` qui incrémente un compteur et s'arrête à 5 en rendant la valeur `compteur * 2`, puis une boucle `for` sur `0..10` qui ignore les pairs avec `continue`. Le moteur exige `loop`, `break`, `for`, `continue` et un `println!`.",
      codeInitial: `fn main() {
    let mut compteur = 0;
    println!("{compteur}");
}`,
      indices: [
        'Le loop doit produire une valeur : let valeur = loop { … break compteur * 2; };',
        'for i in 0..10 { if i % 2 == 0 { continue; } println!("{i}"); }',
        'Le compteur doit être mutable : let mut compteur = 0;'
      ],
      regles: {
        requis: ['loop', 'break', 'for', 'continue', 'println', 'mut'],
        interdits: [],
        signature: 'fn main',
        min_lignes: 6,
        verifier_delimiteurs: true,
        xp: 150,
        conseil:
          'Combinez un loop avec break porteur de valeur, puis un for avec continue pour filtrer les pairs.'
      }
    }
  },

  '10-epreuve-convertisseur-binaire': {
    accroche:
      "Une épreuve d'atelier ne s'apprend pas : elle s'assemble. Vous allez réunir tout le tome — types, fonctions, conditions, boucles, constantes — dans un seul binaire qui lit, convertit et calcule. Sans filet, mais avec le compilateur comme relecteur.",
    objectifs: [
      'Concevoir un petit programme complet à partir de zéro.',
      'Découper un problème en fonctions testables.',
      'Produire une sortie lisible, alignée et vérifiable.'
    ],
    codeTitle: 'PLANCHE 10 § CAHIER DES CHARGES DU CONVERTISSEUR',
    codeLines: [
      'const BASE: u32 = 2;',
      '',
      'fn en_binaire(mut valeur: u32) -> String {',
      '    if valeur == 0 { return "0".to_string(); }',
      '    let mut chiffres = String::new();',
      '    while valeur > 0 {',
      '        chiffres.insert(0, if valeur % BASE == 0 { \'0\' } else { \'1\' });',
      '        valeur /= BASE;',
      '    }',
      '    chiffres',
      '}',
      '',
      'fn main() {',
      '    for n in [0u32, 5, 42, 255] {',
      '        println!("{n:>3} → 0b{}", en_binaire(n));',
      '    }',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Le cahier des charges',
        paragraphes: [
          "Objectif : un binaire qui reçoit une liste d'entiers, affiche leur écriture binaire sur une colonne alignée, puis calcule leur somme et la moyenne. Contraintes : pas de dépendance externe, une constante `BASE`, une fonction de conversion, une boucle de traitement.",
          "Le programme tient en une trentaine de lignes. C'est volontaire : l'épreuve mesure l'assemblage, pas la quantité. Chaque construction du tome I doit apparaître au moins une fois, et chaque fonction doit avoir une responsabilité unique."
        ],
        highlightLines: '1-1'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Découper avant de coder',
        paragraphes: [
          "Trois fonctions suffisent : `en_binaire(valeur: u32) -> String`, `somme(valeurs: &[u32]) -> u32`, et `main`. La première convertit, la deuxième agrège, la troisième orchestre et affiche. Cette séparation rend chaque morceau vérifiable isolément.",
          "Notez le choix `&[u32]` : la fonction d'agrégation emprunte une tranche, donc accepte aussi bien un tableau fixe qu'un `Vec`. C'est le premier signe d'une API bien pensée — nous formaliserons cela au tome II."
        ],
        highlightLines: '3-11'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'L’algorithme de conversion',
        paragraphes: [
          "La conversion repose sur deux opérations : `valeur % 2` donne le chiffre de poids faible, `valeur /= 2` décale vers la droite. En répétant jusqu'à zéro et en insérant chaque chiffre en tête, on obtient l'écriture binaire correcte, sans bibliothèque.",
          "Le cas `0` est particulier : la boucle ne s'exécute pas et produirait une chaîne vide. C'est exactement le genre de cas limite qu'un test unitaire — tome IV, leçon 39 — doit couvrir. Ici, un `if valeur == 0 { return \"0\".to_string(); }` suffit."
        ],
        highlightLines: '3-11'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Afficher proprement, puis étendre',
        paragraphes: [
          "`println!(\"{n:>3} → 0b{}\", en_binaire(n))` aligne les nombres sur trois colonnes. Les spécificateurs de format sont un langage à part entière : largeur, alignement, remplissage, précision. Une sortie lisible est déjà une forme de qualité logicielle.",
          "Extensions possibles, à faire sans aide : ajouter l'hexadécimal, accepter les arguments de la ligne de commande (`std::env::args`), calculer la parité de chaque valeur, ou afficher un histogramme en caractères. Chacune réutilise exactement les mêmes briques."
        ],
        highlightLines: '13-17'
      }
    ],
    clinique: {
      titre: 'E0369 — additionner des types incompatibles',
      codeFaux: `fn somme(valeurs: &[u32]) -> u32 {
    valeurs.iter().map(|v| *v).sum() + 1u64
}

fn main() {
    println!("{}", somme(&[1, 2, 3]));
}`,
      erreur: `error[E0308]: mismatched types
 --> src/main.rs:2:45
  |
2 |     valeurs.iter().map(|v| *v).sum() + 1u64
  |     --------------------------------   ^^^^ expected \`u32\`, found \`u64\`
  |     |
  |     expected because of this expression`,
      explication:
        "rustc infère le type de `sum()` d'après le contexte : ici `u32`, parce que la fonction retourne `u32`. Ajouter un littéral `u64` force une incompatibilité. Le message pointe l'expression attendue en premier.",
      correction:
        "Supprimez le suffixe (`+ 1`) ou, si l'élargissement est voulu, changez le type de retour en `u64` et convertissez la somme avec `u64::from`."
    },
    exercice: {
      id: 'lecon-10',
      titre: 'Épreuve du Tome I — Convertisseur binaire',
      consigne:
        "Écrivez le programme complet : une constante `BASE`, une fonction `en_binaire(valeur: u32) -> String`, une boucle `for` sur un tableau de valeurs, un affichage aligné. Le moteur exige `const`, la signature exacte, `while`, `for` et deux `println!`.",
      codeInitial: `fn en_binaire(valeur: u32) -> String {
    String::new()
}

fn main() {
    println!("{}", en_binaire(42));
}`,
      indices: [
        'La conversion s’écrit avec while valeur > 0, valeur % 2 et valeur /= 2.',
        'Insérez chaque chiffre en tête avec chiffres.insert(0, ...).',
        'Parcourez un tableau de valeurs avec for n in [0u32, 5, 42, 255] et affichez sur trois colonnes avec {n:>3}.'
      ],
      regles: {
        requis: ['const', 'fn en_binaire', 'while', 'for', 'insert', 'println'],
        interdits: [],
        signature: 'fn en_binaire(valeur: u32) -> String',
        min_lignes: 10,
        verifier_delimiteurs: true,
        xp: 250,
        conseil:
          'Assemblez la constante BASE, la conversion par while, l’agrégation par for et deux affichages : le programme doit produire une colonne alignée.'
      }
    }
  }
};
