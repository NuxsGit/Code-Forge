import type { LeconContenu } from '$lib/types/course';

/**
 * Tome II — L'Ownership & Le Modèle Mémoire (leçons 11 à 20).
 *
 * Le cœur du langage : propriété unique, déplacements, emprunts et tranches.
 * Les leçons 11 à 19 s'appuient sur le schéma mémoire Rust (étapes 1 à 7),
 * affiché en marge de la planche de code.
 */
export const contenus: Record<string, LeconContenu> = {  '11-pile-vs-tas': {
    accroche:
      "Deux zones, deux vitesses, deux contrats. La Pile grandit et rétrécit d'un seul bloc ; le Tas alloue à la demande, et c'est le propriétaire qui paie. Comprendre cette géographie, c'est comprendre pourquoi Rust parle de propriété plutôt que de pointeurs.",
    objectifs: [
      'Distinguer allocation statique (Pile) et dynamique (Tas).',
      'Décomposer une String en pointeur, longueur et capacité.',
      'Expliquer pourquoi le Tas impose une indirection.'
    ],
    codeTitle: 'PLANCHE 11 § GÉOGRAPHIE DE LA MÉMOIRE',
    codeLines: [
      'fn main() {',
      '    let x: i32 = 42;                 // Pile : 4 octets',
      '    let y: i32 = 7;                  // Pile : 4 octets',
      '    let s = String::from("forge");   // Pile : (ptr, len, cap)',
      '                                     // Tas  : les 5 octets "forge"',
      '    println!("{x} {y} {s}");',
      '',
      '    // taille du triplet sur la Pile',
      '    println!("{}", std::mem::size_of::<String>()); // 24',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'La Pile : rapide parce que prévisible',
        paragraphes: [
          "La Pile est une zone contiguë gérée par un simple registre, le pointeur de pile. Empiler revient à soustraire une taille connue à la compilation ; dépiler, à la restituer. Aucune recherche, aucune fragmentation : le coût est de quelques instructions.",
          "Chaque appel de fonction crée un cadre contenant ses paramètres et ses locales. À la sortie, le cadre est retiré d'un bloc, dans l'ordre inverse des déclarations. C'est cette discipline LIFO (dernier entré, premier sorti) qui rend la Pile si prévisible — et si limitée : sa taille est fixée au démarrage du thread."
        ],
        highlightLines: '2-3',
        memoryStep: 1
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Le Tas : libre, mais indirect',
        paragraphes: [
          "Le Tas est un vaste espace désordonné. Allouer signifie demander à l'allocateur de trouver un bloc libre assez grand ; libérer signifie le lui rendre. Les deux opérations coûtent, et la mémoire se fragmente au fil du temps.",
          "La variable qui vit sur la Pile ne contient pas les données : elle contient l'adresse du bloc sur le Tas. Ce saut supplémentaire est le prix de la souplesse — le bloc peut être déplacé, agrandi, partagé, sans que la variable change de place."
        ],
        highlightLines: '4-5',
        memoryStep: 3
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Trois mots : pointeur, longueur, capacité',
        paragraphes: [
          "Un `String`, un `Vec`, une `Box` partagent la même anatomie : un pointeur vers le Tas, une longueur (ce qui est réellement utilisé) et une capacité (ce qui est réservé). Sur une machine 64 bits, cela fait 24 octets sur la Pile, quelle que soit la taille du contenu.",
          "Cette distinction longueur/capacité explique les performances : tant que la longueur reste sous la capacité, aucun ajout ne réalloue. Quand la capacité est dépassée, le vecteur déménage vers un bloc plus grand et tous les pointeurs vers l'ancien bloc deviennent invalides."
        ],
        highlightLines: '4-9',
        memoryStep: 4
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Ce que cela change dans votre code',
        paragraphes: [
          "Préférez la Pile tant que la taille est connue : un `[i32; 4]` coûte un accès direct, sans allocateur. Passez au Tas quand la taille dépend de l'exécution, quand la valeur doit survivre à sa fonction, ou quand elle est trop grosse pour un cadre.",
          "Le Tas a aussi un coût caché : la localité. Les données éparpillées en mémoire forcent le processeur à attendre la RAM. Un `Vec` contigu reste rapide parce que ses éléments sont voisins ; une liste chaînée, non. Nous mesurerons cet effet au tome X."
        ],
        highlightLines: '1-9',
        memoryStep: 6
      }
    ],
    clinique: {
      titre: 'E0596 — modifier une valeur allouée sans mut',
      codeFaux: `fn main() {
    let v = Vec::new();
    v.push(1);
    println!("{v:?}");
}`,
      erreur: `error[E0596]: cannot borrow v as mutable, as it is not declared as mutable
 --> src/main.rs:3:5
  |
2 |     let v = Vec::new();
  |         - help: consider changing this to be mutable: mut v
3 |     v.push(1);
  |     ^ cannot borrow as mutable`,
      explication:
        "`push` prend `&mut self` : il lui faut un emprunt mutable de `v`. Or la liaison a été déclarée immuable, et le compilateur refuse de fabriquer un emprunt mutable à partir d'une valeur qui promet de ne pas changer. Le Tas n'y est pour rien : `Vec::new()` n'a encore rien alloué, c'est la capacité d'écriture qui manque.",
      correction:
        "`let mut v = Vec::new();` suffit. La mutabilité est une propriété de la liaison, pas du bloc mémoire : la même adresse sur le Tas peut être modifiée dès que le propriétaire l'autorise."
    },
    exercice: {
      id: 'lecon-11',
      titre: 'Exercice 11 — Deux mémoires, deux coûts',
      consigne:
        "Écrivez une fonction `double_pile(x: i32) -> i32` qui montre qu'un entier vit dans le cadre d'appel, puis, dans `main`, un `String::from` dont vous affichez la longueur à côté du résultat. Le moteur exige `i32`, `String::from`, `.len()` et un `println!`.",
      codeInitial: `fn double_pile(x: i32) -> i32 {
    0
}

fn main() {
    let entier = 21;
    println!("{}", entier);
}`,
      indices: [
        'Retournez x * 2 sans point-virgule final.',
        'let texte = String::from("forge"); place 24 octets sur la Pile et le contenu sur le Tas.',
        'texte.len() lit la longueur : elle vaut 5, indépendamment de la capacité réservée.'
      ],
      regles: {
        requis: ['i32', 'String::from', '.len()', 'println'],
        interdits: ['&'],
        signature: 'fn double_pile(x: i32) -> i32',
        min_lignes: 5,
        verifier_delimiteurs: true,
        xp: 120,
        conseil:
          'Comparez un i32 passé par valeur et une String dont vous lisez seulement la longueur.'
      }
    }
  },


  '12-trois-lois-ownership': {
    accroche:
      "Une valeur a un propriétaire ; il n'y en a qu'un à la fois ; quand le propriétaire sort de portée, la valeur est libérée. Trois phrases remplacent un ramasse-miettes — et expliquent la moitié des messages du compilateur.",
    objectifs: [
      'Énoncer les trois lois et les reconnaître dans un programme.',
      'Prédire à quel instant `Drop` s’exécute.',
      'Comprendre pourquoi une valeur ne peut pas avoir deux propriétaires.'
    ],
    codeTitle: 'PLANCHE 12 § LES TROIS LOIS',
    codeLines: [
      'fn main() {',
      '    let a = String::from("forge"); // a possède "forge"',
      '    let b = a;                     // la propriété se déplace : a invalide',
      '    println!("{b}");',
      '',
      '    {',
      '        let c = String::from("temporaire");',
      '        println!("{c}");           // c meurt à l’accolade',
      '    }',
      '',
      '    // println!("{b}");           // b vit encore',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Loi 1 — Chaque valeur a un propriétaire',
        paragraphes: [
          "Un propriétaire est la variable responsable de la libération. Pour une valeur sur la Pile, cette responsabilité est triviale — rien à libérer. Pour une valeur sur le Tas, elle est concrète : c'est le propriétaire qui appellera l'allocateur au bon moment, exactement une fois.",
          "Cette unicité est la réponse de Rust aux doubles libérations et aux fuites. Elle transforme une question d'exécution (« qui libère ? ») en une question de compilation (« quel nom possède ? »), vérifiable sans exécuter le programme."
        ],
        highlightLines: '2-3',
        memoryStep: 3
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Loi 2 — Un seul propriétaire à la fois',
        paragraphes: [
          "Affecter une `String` à une autre variable ne duplique pas les octets du Tas : la propriété se déplace. L'ancien nom devient invalide — non pas « vide », mais interdit d'usage, exactement comme après un déménagement. Toute tentative produit E0382.",
          "C'est une différence culturelle majeure avec les langages à références partagées. Là où d'autres comptent les références à l'exécution, Rust interdit tout simplement la situation ambiguë. Le prix : parfois un `clone`, parfois une référence. Le gain : aucune course à la libération."
        ],
        highlightLines: '3-4',
        memoryStep: 4
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Loi 3 — La portée décide de la fin',
        paragraphes: [
          "Quand le propriétaire sort de portée, `drop` est appelé automatiquement. Pour une `String`, cela rend le bloc au Tas ; pour un `File`, cela ferme le descripteur ; pour un `MutexGuard`, cela relâche le verrou. Aucune ressource n'est oubliée, et surtout aucune n'est libérée deux fois.",
          "L'ordre est déterministe : inverse de la déclaration. Deux variables `a` puis `b` sont libérées `b` puis `a`. Cet ordre est spécifié et stable, ce qui permet de s'appuyer dessus pour des ressources liées — un verrou libéré après la donnée qu'il protège, par exemple."
        ],
        highlightLines: '5-11',
        memoryStep: 6
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Ce que la loi interdit (et pourquoi c’est utile)',
        paragraphes: [
          "Deux propriétaires simultanés rendraient la libération ambiguë : qui décide, et quand ? Les langages qui l'autorisent doivent compter, ou ramasser les miettes. Rust choisit la troisième voie : un propriétaire, puis des emprunts contrôlés — l'objet du reste du tome.",
          "En pratique, vous écrirez rarement des `clone()` de confort. La plupart du temps, une fonction prendra `&T` plutôt que `T`, et la question du propriétaire ne se posera même plus. La loi 2 n'est contraignante que lorsqu'on la contredit mal."
        ],
        highlightLines: '2-4',
        memoryStep: 5
      }
    ],
    clinique: {
      titre: 'E0382 — usage d’une valeur déplacée',
      codeFaux: `fn main() {
    let a = String::from("forge");
    let b = a;
    println!("{a}");
}`,
      erreur: `error[E0382]: borrow of moved value: a
 --> src/main.rs:4:15
  |
2 |     let a = String::from("forge");
  |         - move occurs because a has type String,
  |           which does not implement the Copy trait
3 |     let b = a;
  |             - value moved here
4 |     println!("{a}");
  |               ^ value borrowed here after move`,
      explication:
        "Le déplacement a eu lieu ligne 3 : `a` n'est plus propriétaire. Le message donne les trois lignes du scénario — déclaration, déplacement, usage fautif — ce qui rend la correction évidente.",
      correction:
        "Affichez `b`, ou empruntez avant le déplacement : `let b = &a;`. Si vous avez réellement besoin de deux copies, écrivez `a.clone()` en connaissance de cause."
    },
    exercice: {
      id: 'lecon-12',
      titre: 'Exercice 12 — Suivre un déplacement',
      consigne:
        "Déclarez une `String`, déplacez-la dans une seconde variable, affichez la seconde, puis créez une nouvelle `String` dans un bloc interne et affichez-la. Le moteur exige deux `String::from`, un bloc `{`, deux `println!` et interdit `clone()`.",
      codeInitial: `fn main() {
    let a = String::from("forge");
    println!("{a}");
}`,
      indices: [
        'let b = a; déplace la propriété : n’utilisez plus a ensuite.',
        'Un bloc interne { let c = String::from("temporaire"); println!("{c}"); } montre la libération à l’accolade.',
        'Deux String::from distinctes prouvent que chaque valeur a son propriétaire.'
      ],
      regles: {
        requis: ['String::from', 'println', '{'],
        interdits: ['clone()'],
        signature: 'fn main',
        min_lignes: 5,
        verifier_delimiteurs: true,
        xp: 120,
        conseil:
          'Déplacez la première chaîne dans une seconde variable, affichez cette dernière, et créez-en une autre dans un bloc interne — sans clone.'
      }
    }
  },

  '13-semantique-deplacement': {
    accroche:
      "Affecter une String ne copie pas les lettres : la propriété se déplace, et l'ancien nom devient un fantôme. Cette leçon regarde ce qui bouge réellement en mémoire — trois mots sur la Pile, zéro octet sur le Tas.",
    objectifs: [
      'Décrire un déplacement en termes de pointeur, longueur, capacité.',
      'Reconnaître un déplacement implicite dans un appel de fonction.',
      'Éviter les déplacements inutiles grâce aux références.'
    ],
    codeTitle: 'PLANCHE 13 § CE QUI BOUGE RÉELLEMENT',
    codeLines: [
      'fn main() {',
      '    let source = String::from("forge");',
      '    let destination = source;   // 24 octets copiés, 5 non',
      '',
      '    let longueur = destination.len();',
      '    println!("{destination} ({longueur})");',
      '',
      '    let emprunt = &destination;',
      '    println!("toujours là : {emprunt}");',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Un déplacement n’est pas une copie profonde',
        paragraphes: [
          "Pour une `String`, l'affectation copie les 24 octets du triplet (pointeur, longueur, capacité) et invalide la source. Les cinq octets de `forge` ne sont pas dupliqués : ils restent à la même adresse, désormais désignés par un seul propriétaire.",
          "C'est un transfert de responsabilité, pas une duplication. Sur le plan matériel, c'est une copie de 24 octets — quasi gratuite. Sur le plan logique, c'est un changement de propriétaire, vérifié à la compilation."
        ],
        highlightLines: '1-3',
        memoryStep: 3
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Les déplacements implicites',
        paragraphes: [
          "Passer une `String` à une fonction la déplace, sans que rien ne le signale à la lecture. `afficher(s)` consomme `s`. C'est une source classique de E0382 chez les débutants, parce que l'appel ressemble à une lecture.",
          "Le compilateur, lui, ne se trompe pas : il suit chaque valeur et signale l'usage après déplacement. Prenez l'habitude de lire la signature : `fn afficher(s: String)` prend possession, `fn afficher(s: &str)` emprunte. Le type de paramètre est le contrat."
        ],
        highlightLines: '4-6',
        memoryStep: 4
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Déplacer, rendre, ou prêter',
        paragraphes: [
          "Trois stratégies existent. Déplacer : la fonction devient propriétaire, l'appelant perd l'accès. Rendre : la fonction retourne la valeur en plus de son résultat, ce qui devient vite maladroit. Prêter : l'appelant garde la propriété et la fonction reçoit une référence.",
          "En pratique, on privilégie le prêt pour la lecture, le déplacement pour la consommation réelle — un constructeur, un `into_iter()`, une conversion. Une API bien conçue indique son choix par sa signature, sans commentaire."
        ],
        highlightLines: '8-9',
        memoryStep: 5
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Reconnaître les types déplaçables',
        paragraphes: [
          "Les types qui possèdent une ressource sur le Tas — `String`, `Vec`, `Box`, `File` — ne sont pas `Copy` : les affecter déplace. Les types purement valeur — entiers, flottants, booléens, tuples de tels types, tableaux de tels types — sont `Copy` : les affecter duplique.",
          "Cette frontière est vérifiable : `fn est_copy<T: Copy>() {}`. Elle explique pourquoi `let b = a;` compile pour un `i32` et échoue pour une `String`. Ce n'est pas une incohérence du langage, c'est la conséquence directe de la responsabilité de libération."
        ],
        highlightLines: '2-3',
        memoryStep: 2
      }
    ],
    clinique: {
      titre: 'E0382 — le déplacement dans un appel de fonction',
      codeFaux: `fn consommer(texte: String) {
    println!("{texte}");
}

fn main() {
    let message = String::from("forge");
    consommer(message);
    println!("{message}");
}`,
      erreur: `error[E0382]: borrow of moved value: message
 --> src/main.rs:9:15
  |
7 |     let message = String::from("forge");
  |         ------- move occurs because message has type String,
  |                 which does not implement the Copy trait
8 |     consommer(message);
  |                ------- value moved here
9 |     println!("{message}");
  |               ^^^^^^^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable
  |
8 |     consommer(message.clone());`,
      explication:
        "L'appel a transféré la propriété au paramètre, qui est libéré à la fin de la fonction. Le compilateur propose le clone, mais la vraie question est : la fonction a-t-elle besoin de posséder, ou seulement de lire ?",
      correction:
        "Changez la signature en `fn consommer(texte: &str)` et appelez `consommer(&message)`. Le clone proposé par rustc fonctionne, mais il alloue inutilement."
    },
    exercice: {
      id: 'lecon-13',
      titre: 'Exercice 13 — Déplacer puis emprunter',
      consigne:
        "Déclarez une `String` `source`, déplacez-la dans `destination`, puis créez une référence `&destination` et affichez son contenu et sa longueur. Le moteur exige `String::from`, une affectation de déplacement, un `&` et deux `println!`.",
      codeInitial: `fn main() {
    let source = String::from("forge");
    println!("{source}");
}`,
      indices: [
        'let destination = source; réalise le déplacement des 24 octets du triplet.',
        'let emprunt = &destination; n’a besoin d’aucune copie supplémentaire.',
        'destination.len() donne 5 : longueur en octets, pas en caractères.'
      ],
      regles: {
        requis: ['String::from', '&', '.len()', 'println'],
        interdits: ['clone()'],
        signature: 'fn main',
        min_lignes: 4,
        verifier_delimiteurs: true,
        xp: 120,
        conseil:
          'Déplacez la chaîne, puis observez-la à travers une référence &destination sans cloner les données.'
      }
    }
  },
  '14-clone-vs-copy': {
    accroche:
      "Copy est une duplication bit à bit gratuite, réservée aux types sans ressource ; Clone est une copie explicite, parfois coûteuse. Les confondre coûte cher — dans un sens comme dans l'autre.",
    objectifs: [
      'Distinguer une copie implicite (`Copy`) d’un clone explicite.',
      'Comprendre pourquoi `String` n’est pas `Copy`.',
      'Choisir consciemment entre clone et emprunt.'
    ],
    codeTitle: 'PLANCHE 14 § COPIER OU CLONER',
    codeLines: [
      '#[derive(Debug, Clone, Copy)]',
      'struct Point { x: i32, y: i32 }',
      '',
      'fn main() {',
      '    let a = Point { x: 1, y: 2 };',
      '    let b = a;            // copie : a reste valide',
      '    println!("{a:?} {b:?}");',
      '',
      '    let s1 = String::from("forge");',
      '    let s2 = s1.clone();  // duplication réelle sur le Tas',
      '    println!("{s1} {s2}");',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Copy : la duplication sans conséquence',
        paragraphes: [
          "Un type est `Copy` quand le dupliquer bit à bit ne crée aucun risque : aucun pointeur possédé, aucune ressource à libérer. Entiers, flottants, booléens, `char`, références partagées, tuples et tableaux de tels types sont `Copy`. Les affecter copie, l'original reste utilisable.",
          "`Copy` est un marqueur de sûreté : le compilateur refuse de l'implémenter sur un type qui contient une `String` ou un `Vec`. La règle est mécanique — tous les champs doivent être `Copy` — et garantit qu'une copie ne peut jamais produire deux libérations."
        ],
        highlightLines: '1-6'
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Clone : une copie qui se voit',
        paragraphes: [
          "`Clone` est une méthode explicite : `s1.clone()` alloue un nouveau bloc et copie les données. Le coût est visible dans le code, ce qui est précisément l'intention. Un clone dans une boucle chaude est un problème que personne ne peut prétendre avoir subi par accident.",
          "On peut implémenter `Clone` à la main quand la copie a une sémantique particulière — réinitialiser un compteur, dupliquer un identifiant. `#[derive(Clone)]` couvre 95 % des cas : il clone chaque champ, dans l'ordre."
        ],
        highlightLines: '8-11'
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Le coût réel d’un clone',
        paragraphes: [
          "Cloner une `String` de 5 octets alloue et copie ; cloner un `Vec` de un million d'éléments de 8 octets alloue 8 Mo et les recopie. Dans une boucle imbriquée, c'est immédiatement mesurable. Le profilage, tome X, transforme cette intuition en chiffres.",
          "Il existe des cas où le clone est le choix juste : lorsque deux propriétaires distincts sont réellement nécessaires, ou lorsque le partage par référence compliquerait les lifetimes. La règle n'est pas « jamais cloner », mais « cloner en le sachant »."
        ],
        highlightLines: '9-10'
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Choisir : copier, cloner, emprunter',
        paragraphes: [
          "Si le type est `Copy`, ne réfléchissez pas : passez-le par valeur, c'est gratuit. Si le type possède une ressource et que l'appelé ne fait que lire, passez une référence. Si l'appelé doit conserver la valeur au-delà de l'appel, déplacez-la ou clonez-la explicitement.",
          "Cette hiérarchie de décisions revient dans chaque API que vous concevrez. Elle distingue le code débutant — qui clone pour faire taire le compilateur — du code expérimenté, où chaque allocation est un choix argumenté."
        ],
        highlightLines: '5-10'
      }
    ],
    clinique: {
      titre: 'E0204 — Copy impossible sur un type qui possède',
      codeFaux: `#[derive(Clone, Copy)]
struct Fiche {
    nom: String,
}

fn main() {
    let f = Fiche { nom: String::from("forge") };
    println!("{f:?}");
}`,
      erreur: `error[E0204]: the trait Copy cannot be implemented for this type
 --> src/main.rs:1:24
  |
1 | #[derive(Clone, Copy)]
  |                  ^^^^
2 | struct Fiche {
3 |     nom: String,
  |     --- this field does not implement Copy`,
      explication:
        "`Copy` exige que tous les champs soient `Copy`. `String` possède un bloc sur le Tas : la dupliquer bit à bit produirait deux propriétaires du même pointeur, donc une double libération. Le compilateur refuse par principe.",
      correction: "Retirez `Copy` et gardez `Clone` : le clone allouera explicitement, et la responsabilité restera unique."
    },
    exercice: {
      id: 'lecon-14',
      titre: 'Exercice 14 — Copie et clone côte à côte',
      consigne:
        "Déclarez une structure `Point` dérivant `Clone` et `Copy` avec deux champs `i32`, copiez-la, puis clonez une `String`. Le moteur exige `#[derive(`, `Clone`, `Copy`, `.clone()` et un `println!`.",
      codeInitial: `struct Point { x: i32, y: i32 }

fn main() {
    let a = Point { x: 1, y: 2 };
    println!("{}", a.x);
}`,
      indices: [
        'Ajoutez #[derive(Debug, Clone, Copy)] au-dessus de la structure.',
        'La copie est implicite : let b = a; laisse a utilisable.',
        'Pour la chaîne, écrivez let s2 = s1.clone(); et affichez les deux.'
      ],
      regles: {
        requis: ['#[derive(', 'Clone', 'Copy', '.clone()', 'println'],
        interdits: [],
        signature: 'struct Point',
        min_lignes: 6,
        verifier_delimiteurs: true,
        xp: 130,
        conseil:
          'Dérivez Clone et Copy sur Point, copiez par simple affectation, puis clonez explicitement une String.'
      }
    }
  },

  '15-ownership-fonctions': {
    accroche:
      "Passer une valeur à une fonction, c'est la donner. Apprendre à rendre la propriété — ou à la prêter — évite les allers-retours inutiles et les signatures qui sentent le contournement.",
    objectifs: [
      'Prédire l’effet d’un appel sur la propriété.',
      'Concevoir une fonction qui prend, prête ou rend.',
      'Récupérer une valeur déplacée sans clone.'
    ],
    codeTitle: 'PLANCHE 15 § DONNER, PRÊTER, RENDRE',
    codeLines: [
      'fn prendre(texte: String) -> usize {',
      '    texte.len()            // texte est libéré à la sortie',
      '}',
      '',
      'fn emprunter(texte: &str) -> usize {',
      '    texte.len()            // rien n’est libéré',
      '}',
      '',
      'fn main() {',
      '    let message = String::from("forge");',
      '    let n = emprunter(&message);',
      '    let m = prendre(message); // message déplacé',
      '    println!("{n} {m}");',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Le paramètre est un nouveau propriétaire',
        paragraphes: [
          "À l'appel, la valeur est déplacée dans le paramètre. Le cadre de la fonction en devient responsable, et la libère à sa sortie — sauf si elle est retournée. L'appelant ne peut plus l'utiliser : c'est E0382, avec la ligne de l'appel désignée comme le déplacement.",
          "Cette règle est uniforme : elle ne dépend ni de la taille de la fonction, ni de son contenu. Lire la signature suffit donc à savoir ce qui sera consommé. C'est une propriété rare, et précieuse, des API Rust."
        ],
        highlightLines: '1-3',
        memoryStep: 3
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Rendre la propriété',
        paragraphes: [
          "Une fonction peut retourner la valeur qu'elle a reçue : `fn identite(s: String) -> String { s }`. Le déplacement est alors compensé, et l'appelant récupère un propriétaire valide. Le compilateur optimise souvent ce va-et-vient, mais le code reste verbeux.",
          "Quand plusieurs valeurs doivent revenir, retournez un tuple, ou — mieux — acceptez une référence mutable et modifiez sur place. `fn ajouter(v: &mut Vec<i32>, x: i32)` évite deux déplacements pour un seul ajout."
        ],
        highlightLines: '1-3',
        memoryStep: 5
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Prêter : la signature comme contrat',
        paragraphes: [
          "`fn emprunter(texte: &str) -> usize` ne consomme rien : l'appelant garde son propriétaire. C'est la forme à privilégier pour toute lecture. Notez le type `&str` plutôt que `&String` : il accepte les littéraux, les tranches et les `String`, donc il est plus général.",
          "Pour une collection, préférez `&[T]` à `&Vec<T>`. Pour un objet complexe, `&T`. Cette généralité n'est pas de la coquetterie : elle permet d'appeler la fonction avec des données qui ne sont pas exactement du type possédé, sans conversion."
        ],
        highlightLines: '5-7',
        memoryStep: 4
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Concevoir la bonne signature',
        paragraphes: [
          "Trois questions, dans l'ordre : la fonction doit-elle conserver la valeur après l'appel ? Doit-elle la modifier ? Sinon, une référence partagée suffit. Oui et oui ? Une référence mutable. Doit-elle la stocker ou la transformer en un nouveau type ? Le déplacement est alors légitime.",
          "Une API qui prend `String` alors qu'elle ne fait que lire force l'appelant à cloner ou à perdre sa valeur : c'est un défaut de conception, pas une fatalité du langage. La revue de code utile consiste souvent à corriger ce seul point."
        ],
        highlightLines: '9-14',
        memoryStep: 2
      }
    ],
    clinique: {
      titre: 'E0382 — un paramètre consommé deux fois',
      codeFaux: `fn afficher(texte: String) {
    println!("{texte}");
}

fn main() {
    let message = String::from("forge");
    afficher(message);
    afficher(message);
}`,
      erreur: `error[E0382]: use of moved value: message
 --> src/main.rs:10:14
  |
8 |     afficher(message);
  |              ------- value moved here
9 |
10|     afficher(message);
  |              ^^^^^^^ value used here after move
  |
note: consider changing this parameter type in function afficher to borrow instead
  |
1 | fn afficher(texte: &str) {`,
      explication:
        "Le premier appel a déplacé la valeur dans le paramètre, libéré en fin de fonction. Le second appel utilise un nom invalide. rustc propose la correction structurelle : emprunter plutôt que posséder.",
      correction:
        "Changez la signature en `fn afficher(texte: &str)` et appelez `afficher(&message)` deux fois. Le clone fonctionnerait aussi, mais paierait deux allocations pour une lecture."
    },
    exercice: {
      id: 'lecon-15',
      titre: 'Exercice 15 — Prêter plutôt que donner',
      consigne:
        "Écrivez deux fonctions : `mesurer(texte: &str) -> usize` et `consommer(texte: String) -> String`, puis appelez-les depuis `main` en gardant la valeur initiale utilisable jusqu’au déplacement final. Le moteur exige `&str`, `.len()`, une fonction retournant `String` et deux `println!`.",
      codeInitial: `fn mesurer(texte: &str) -> usize {
    0
}

fn main() {
    let message = String::from("forge");
    println!("{}", mesurer(&message));
}`,
      indices: [
        'mesurer doit retourner texte.len() sans point-virgule final.',
        'consommer peut retourner texte.to_uppercase() : la valeur est déplacée puis rendue.',
        'Appelez mesurer(&message) avant consommer(message) : l’ordre compte.'
      ],
      regles: {
        requis: ['&str', '.len()', '-> String', 'println'],
        interdits: ['clone()'],
        signature: 'fn mesurer(texte: &str)',
        min_lignes: 6,
        verifier_delimiteurs: true,
        xp: 130,
        conseil:
          'Mesurez par emprunt (&str), puis consommez la String en la rendant : aucun clone n’est nécessaire.'
      }
    }
  },

  '16-emprunt-immuable': {
    accroche:
      "Une référence est un pointeur vérifié : elle permet de lire sans posséder. Plusieurs lecteurs simultanés sont autorisés, tant que personne n'écrit. C'est la moitié de la règle qui rend les data races impossibles.",
    objectifs: [
      'Créer et utiliser une référence `&T`.',
      'Expliquer pourquoi plusieurs lecteurs sont autorisés.',
      'Préférer `&str` et `&[T]` aux références de types possédés.'
    ],
    codeTitle: 'PLANCHE 16 § LIRE SANS POSSÉDER',
    codeLines: [
      'fn longueur(texte: &str) -> usize {',
      '    texte.len()',
      '}',
      '',
      'fn main() {',
      '    let message = String::from("forge");',
      '    let r1 = &message;',
      '    let r2 = &message;           // deux lecteurs : autorisé',
      '    println!("{} {} {}", r1.len(), r2.len(), longueur(&message));',
      '    println!("{message}");       // toujours propriétaire',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Une référence, trois garanties',
        paragraphes: [
          "`&message` produit une référence : une adresse vers la valeur, sans transfert de propriété. Trois garanties en découlent — la valeur existe pendant toute la durée de la référence, elle n'est pas modifiée pendant ce temps, et le propriétaire reste unique.",
          "Sur le plan matériel, une référence est un pointeur : huit octets sur une machine 64 bits, aucun coût à l'exécution. Sur le plan logique, c'est une promesse vérifiée à la compilation. Le mot « emprunt » décrit bien cette transaction : on rend ce qu'on a pris, et rien n'est détruit."
        ],
        highlightLines: '1-3',
        memoryStep: 5
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Plusieurs lecteurs, jamais de conflit',
        paragraphes: [
          "Autant de références partagées que vous voulez peuvent coexister : `let r1 = &message; let r2 = &message;` compile sans réserve. Aucune d'elles ne peut modifier la valeur, donc aucune ne peut observer un état intermédiaire. C'est la définition même de la sûreté en lecture.",
          "Cette règle est aussi ce qui permet à Rust d'optimiser : le compilateur sait qu'une valeur empruntée immuablement ne change pas, donc il peut la garder dans un registre ou la propager. L'immuabilité n'est pas seulement une garantie, c'est une information pour l'optimiseur."
        ],
        highlightLines: '7-8',
        memoryStep: 4
      },
      {
        id: 's3',
        numero: '§ III',
        titre: '&str plutôt que &String',
        paragraphes: [
          "`&String` impose un `String` : un littéral `\"forge\"` ne peut pas être passé. `&str` accepte les deux, parce qu'une `String` se convertit automatiquement en tranche. Écrire `&str` rend la fonction plus générale sans rien coûter.",
          "Même raisonnement pour les collections : `&[T]` plutôt que `&Vec<T>`. La règle générale est de typer le paramètre selon ce que la fonction utilise, pas selon ce que l'appelant possède. C'est l'inverse exact du réflexe « je prends le même type que ma variable »."
        ],
        highlightLines: '1-3',
        memoryStep: 5
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Durée de vie d’un emprunt',
        paragraphes: [
          "Un emprunt vit jusqu'à son dernier usage, pas jusqu'à la fin du bloc — c'est la Non-Lexical Lifetimes, active depuis Rust 2018. Cette précision évite des conflits inutiles : une référence lue une seule fois cesse d'exister juste après, ce qui libère la place pour une mutation.",
          "C'est pourquoi un `println!` placé après une mutation ne provoque pas toujours d'erreur, alors que le même `println!` placé avant en provoquerait une. L'ordre de vos lignes a un sens pour le vérificateur d'emprunts : il raisonne en flot d'exécution, pas en blocs."
        ],
        highlightLines: '9-10',
        memoryStep: 6
      }
    ],
    clinique: {
      titre: 'E0596 — modifier à travers une référence partagée',
      codeFaux: `fn ajouter(texte: &String) {
    texte.push('!');
}

fn main() {
    let message = String::from("forge");
    ajouter(&message);
    println!("{message}");
}`,
      erreur: `error[E0596]: cannot borrow *texte as mutable, as it is behind a & reference
 --> src/main.rs:2:5
  |
1 | fn ajouter(texte: &String) {
  |                  - let's change this to: &mut String
2 |     texte.push('!');
  |     ^^^^^^^^^^^^^^^ texte is a & reference, so the data it refers to
  |                     cannot be borrowed as mutable`,
      explication:
        "Une référence partagée interdit toute écriture, y compris via une méthode qui prend `&mut self`. Le compilateur propose la seule correction structurelle : passer en `&mut String` — et donc exiger une liaison mutable chez l'appelant.",
      correction:
        "`fn ajouter(texte: &mut String)` avec `let mut message = …; ajouter(&mut message);`. Si l'appelant ne peut pas être mutable, retournez une nouvelle valeur plutôt que de modifier."
    },
    exercice: {
      id: 'lecon-16',
      titre: 'Exercice 16 — Deux lecteurs simultanés',
      consigne:
        "Écrivez une fonction `longueur(texte: &str) -> usize`, créez deux références vers une même `String`, affichez leurs longueurs et la valeur d’origine. Le moteur exige `&str`, deux `&`, `.len()` et un `println!`.",
      codeInitial: `fn longueur(texte: &str) -> usize {
    0
}

fn main() {
    let message = String::from("forge");
    println!("{}", longueur(&message));
}`,
      indices: [
        'Retournez texte.len() sans point-virgule final.',
        'Deux références partagées peuvent coexister : let r1 = &message; let r2 = &message;',
        'L’appel longueur(&message) accepte une String grâce à la coercition vers &str.'
      ],
      regles: {
        requis: ['&str', '.len()', '&message', 'println'],
        interdits: ['mut'],
        signature: 'fn longueur(texte: &str)',
        min_lignes: 5,
        verifier_delimiteurs: true,
        xp: 130,
        conseil:
          'Créez deux références &message et une fonction prenant &str : aucune mutation n’est nécessaire.'
      }
    }
  },

  '17-emprunt-mutable': {
    accroche:
      "Un seul rédacteur à la fois, aucun lecteur pendant l'écriture : cette exclusivité, vérifiée à la compilation, rend les data races impossibles — sans verrou, sans coût à l'exécution.",
    objectifs: [
      'Créer une référence exclusive `&mut T`.',
      'Reconnaître et corriger E0499 et E0502.',
      'Comprendre le lien entre exclusivité et absence de data race.'
    ],
    codeTitle: 'PLANCHE 17 § L’EXCLUSIVITÉ',
    codeLines: [
      'fn ajouter(texte: &mut String, suffixe: &str) {',
      '    texte.push_str(suffixe);',
      '}',
      '',
      'fn main() {',
      '    let mut message = String::from("forge");',
      '    ajouter(&mut message, " !");',
      '    // let r = &message;',
      '    // ajouter(&mut message, " ?"); // r encore vivant : E0502',
      '    println!("{message}");',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Une seule écriture à la fois',
        paragraphes: [
          "Une référence mutable `&mut T` exige que la liaison d'origine soit elle-même `mut`, et qu'aucune autre référence — partagée ou mutable — ne soit vivante en même temps. Cette exclusivité n'est pas une politesse : c'est ce qui empêche deux threads d'écrire au même endroit.",
          "Dans un langage sans cette règle, deux écrivains peuvent produire une valeur incohérente : chacun lit, calcule, écrit, et le second écrase le premier. C'est une data race, et son comportement est indéfini. Rust la refuse à la compilation, pas à l'exécution."
        ],
        highlightLines: '1-4',
        memoryStep: 2
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'E0499 : deux emprunts mutables',
        paragraphes: [
          "`let a = &mut v; let b = &mut v;` produit E0499 : cannot borrow as mutable more than once at a time. Deux références exclusives simultanées rendraient la garantie d'exclusivité vide de sens — on ne saurait plus laquelle fait foi.",
          "En pratique, cette erreur signale souvent une boucle mal structurée : on garde une référence pendant qu'on modifie la collection. La solution consiste à terminer le premier emprunt avant d'en commencer un second, en restreignant la portée par un bloc."
        ],
        highlightLines: '7-9',
        memoryStep: 4
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'E0502 : lire pendant qu’on écrit',
        paragraphes: [
          "Prendre une référence partagée puis une référence mutable produit E0502 : cannot borrow as mutable because it is also borrowed as immutable. La lecture pourrait observer un état intermédiaire, ce que la règle interdit.",
          "La correction est presque toujours une question d'ordre : si la lecture n'a plus besoin de la valeur au moment de la mutation, déplacez-la avant. C'est exactement ce que la Non-Lexical Lifetimes permet de vérifier ligne à ligne."
        ],
        highlightLines: '8-9',
        memoryStep: 5
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Pourquoi cela vaut la peine',
        paragraphes: [
          "La contrainte paraît lourde les premières semaines, puis elle disparaît : les API bien conçues prennent `&mut self` sur des durées courtes, et les conflits deviennent rares. En échange, vous obtenez des programmes où l'absence de course n'est pas une hypothèse mais un théorème.",
          "Au tome VIII, cette même règle permettra à Rust d'autoriser le parallélisme sans peur : si deux threads ne peuvent pas détenir simultanément une référence mutable vers la même donnée, aucune synchronisation manuelle n'est nécessaire pour la sûreté."
        ],
        highlightLines: '5-11',
        memoryStep: 3
      }
    ],
    clinique: {
      titre: 'E0502 — lire puis modifier la même valeur',
      codeFaux: `fn main() {
    let mut message = String::from("forge");
    let lecture = &message;
    message.push('!');
    println!("{lecture}");
}`,
      erreur: `error[E0502]: cannot borrow \`message\` as mutable because it is also
             borrowed as immutable
 --> src/main.rs:4:5
  |
3 |     let lecture = &message;
  |                   -------- immutable borrow occurs here
4 |     message.push('!');
  |     ^^^^^^^^^^^^^^^^^ mutable borrow occurs here
5 |     println!("{lecture}");
  |               ------- immutable borrow later used here`,
      explication:
        "La référence `lecture` est encore utilisée après la mutation : le compilateur la considère donc vivante. Autoriser l'écriture ferait de `lecture` un pointeur vers un état qui a changé sous elle.",
      correction:
        "Déplacez le `println!` avant la mutation, ou terminez l'emprunt dans un bloc : `{ let lecture = &message; println!(\"{lecture}\"); } message.push('!');`."
    },
    exercice: {
      id: 'lecon-17',
      titre: 'Exercice 17 — Écrire par référence exclusive',
      consigne:
        "Écrivez `fn ajouter(texte: &mut String, suffixe: &str)` qui ajoute le suffixe, puis appelez-la deux fois depuis `main` sur la même `String` mutable. Le moteur exige `&mut`, `push_str`, une liaison `mut` et un `println!`.",
      codeInitial: `fn main() {
    let message = String::from("forge");
    println!("{message}");
}`,
      indices: [
        'La liaison doit être mutable : let mut message = String::from("forge");',
        'La fonction prend une référence exclusive : fn ajouter(texte: &mut String, suffixe: &str).',
        'Appelez ajouter(&mut message, " !") puis ajouter(&mut message, " ?") : chaque emprunt se termine avant le suivant.'
      ],
      regles: {
        requis: ['&mut', 'push_str', 'let mut', 'println'],
        interdits: [],
        signature: 'fn ajouter(texte: &mut String',
        min_lignes: 6,
        verifier_delimiteurs: true,
        xp: 140,
        conseil:
          'Déclarez la String avec let mut, prenez &mut String dans la fonction, et appelez-la deux fois avec des suffixes différents.'
      }
    }
  },

  '18-references-pendouillantes': {
    accroche:
      "Renvoyer une référence vers une variable locale : le bug classique du C, impossible en Rust. Comprendre pourquoi demande de saisir ce que le compilateur mesure exactement — une région de code, pas une durée en secondes.",
    objectifs: [
      'Identifier une référence pendouillante potentielle.',
      'Lire l’erreur E0106 et comprendre la notion de lifetime.',
      'Choisir entre retourner une valeur et retourner une référence.'
    ],
    codeTitle: 'PLANCHE 18 § LES RÉFÉRENCES QUI SURVIVENT',
    codeLines: [
      'fn creer() -> String {',
      '    String::from("forge")     // la valeur est déplacée vers l’appelant',
      '}',
      '',
      'fn premier_mot(texte: &str) -> &str {',
      '    texte.split_whitespace().next().unwrap_or("")',
      '}',
      '',
      'fn main() {',
      '    let proprietaire = creer();',
      '    let mot = premier_mot(&proprietaire);',
      '    println!("{mot}");',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Le pointeur vers un cadre disparu',
        paragraphes: [
          "Chaque appel de fonction crée un cadre sur la Pile, détruit au retour. Renvoyer une référence vers une variable locale produirait un pointeur vers une zone libérée : en C, cela compile et corrompt la mémoire ; en Rust, cela ne compile pas.",
          "Le compilateur compare la durée de vie de la référence et celle de la valeur. Si la référence peut survivre à la valeur, il refuse. C'est une vérification statique, sans exécution, sans instrumentation — et sans coût à l'exécution."
        ],
        highlightLines: '1-3',
        memoryStep: 6
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'La bonne réponse : rendre la propriété',
        paragraphes: [
          "Pour fabriquer une valeur et la renvoyer, retournez-la par valeur : `fn creer() -> String`. La propriété est transférée à l'appelant, qui décide quand la libérer. C'est la solution par défaut, et elle est presque toujours la bonne.",
          "Le coût est un déplacement de 24 octets, pas une copie du contenu. Le compilateur peut même l'élider entièrement — optimisation dite de retour par valeur. Rendre une référence vers un local n'est pas une optimisation, c'est un bug qui compile ailleurs."
        ],
        highlightLines: '1-3',
        memoryStep: 5
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Quand une référence de retour est légitime',
        paragraphes: [
          "Renvoyer `&str` est parfaitement valide quand la référence vient d'un paramètre : `fn premier_mot(texte: &str) -> &str`. La valeur empruntée appartient à l'appelant, qui la maintient vivante aussi longtemps que nécessaire.",
          "C'est exactement ce que fait `split_whitespace().next()` : la tranche retournée pointe dans la chaîne d'origine, sans copie. La règle d'élision des lifetimes permet d'écrire cette signature sans annotation, car il n'y a qu'une référence en entrée."
        ],
        highlightLines: '5-7',
        memoryStep: 7
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Lire E0106 sans paniquer',
        paragraphes: [
          "`missing lifetime specifier` signifie que le compilateur ne peut pas déterminer de qui la référence de retour emprunte. Il ne demande pas une durée en secondes : il demande un lien entre les paramètres et le retour.",
          "La réponse est une annotation `<'a>` reliant les deux, que nous détaillerons au tome VII. Retenez pour l'instant l'essentiel : si le retour emprunte un paramètre, l'annotation suit naturellement ; s'il emprunte un local, aucune annotation ne sauvera le programme."
        ],
        highlightLines: '5-9',
        memoryStep: 4
      }
    ],
    clinique: {
      titre: 'E0106 — une référence de retour sans origine',
      codeFaux: `fn premier_mot() -> &str {
    let texte = String::from("forge est ouverte");
    &texte[0..5]
}`,
      erreur: `error[E0106]: missing lifetime specifier
 --> src/main.rs:1:21
  |
1 | fn premier_mot() -> &str {
  |                     ^ expected named lifetime parameter
  |
  = help: this function's return type contains a borrowed value,
          but there is no value for it to be borrowed from`,
      explication:
        "La fonction ne reçoit aucune référence : le retour emprunterait donc une valeur locale, détruite au retour. L'absence de lifetime n'est que le symptôme ; la cause est un emprunt vers une valeur qui meurt trop tôt.",
      correction:
        "Retournez la chaîne possédée (`fn premier_mot() -> String`) ou prenez la chaîne en paramètre (`fn premier_mot(texte: &str) -> &str`)."
    },
    exercice: {
      id: 'lecon-18',
      titre: 'Exercice 18 — Emprunter un paramètre, jamais un local',
      consigne:
        "Écrivez `fn creer() -> String` qui retourne une chaîne possédée, et `fn premier_mot(texte: &str) -> &str` qui retourne le premier mot. Appelez les deux depuis `main`. Le moteur exige les deux signatures et interdit de retourner une référence depuis `creer`.",
      codeInitial: `fn creer() -> String {
    String::new()
}

fn main() {
    println!("{}", creer());
}`,
      indices: [
        'creer retourne String, pas &str : la propriété est transférée à l’appelant.',
        'premier_mot prend &str et retourne &str : l’élision relie les deux.',
        'texte.split_whitespace().next().unwrap_or("") ne copie rien.'
      ],
      regles: {
        requis: ['-> String', '&str', 'split_whitespace', 'println'],
        interdits: ['&texte[', 'to_string()'],
        signature: 'fn premier_mot(texte: &str) -> &str',
        min_lignes: 6,
        verifier_delimiteurs: true,
        xp: 160,
        conseil:
          'Rendez une String possédée depuis creer, puis empruntez-la dans premier_mot avec &str en entrée et en sortie.'
      }
    }
  },

  '19-slices': {
    accroche:
      "Une tranche est un pointeur épais : une adresse et une longueur. Elle regarde une portion de mémoire sans jamais la copier, et se transmet à travers les fonctions comme une vue sur des données qui appartiennent à quelqu'un d'autre.",
    objectifs: [
      'Créer une tranche sur une `String` et sur un tableau.',
      'Comprendre le couple pointeur + longueur.',
      'Éviter les indices hors limites UTF-8.'
    ],
    codeTitle: 'PLANCHE 19 § VUES SANS COPIE',
    codeLines: [
      'fn compter_voyelles(texte: &str) -> usize {',
      '    texte.chars().filter(|c| "aeiouy".contains(*c)).count()',
      '}',
      '',
      'fn moyenne(notes: &[u8]) -> f64 {',
      '    let somme: u32 = notes.iter().map(|n| u32::from(*n)).sum();',
      '    f64::from(somme) / notes.len() as f64',
      '}',
      '',
      'fn main() {',
      '    let phrase = String::from("forge est ouverte");',
      '    let mots: Vec<&str> = phrase.split_whitespace().collect();',
      '    println!("{} {} {:?}", compter_voyelles(&phrase), moyenne(&[12, 8, 17]), mots);',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Une adresse et une longueur',
        paragraphes: [
          "Une tranche `&[T]` ou `&str` occupe seize octets : huit pour l'adresse du premier élément, huit pour le nombre d'éléments. C'est un pointeur épais — fat pointer —, contrairement à `&T` qui n'est qu'une adresse.",
          "La longueur stockée évite au passage la recherche d'un terminateur, comme en C. Chaque accès peut vérifier ses bornes en comparant deux entiers : le coût est négligeable, et la sécurité des accès devient systématique."
        ],
        highlightLines: '5-7',
        memoryStep: 7
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Découper une String',
        paragraphes: [
          "`&phrase[0..5]` produit une `&str` sur les cinq premiers octets — pas les cinq premiers caractères. En UTF-8, un caractère accentué occupe deux octets : couper au milieu provoque une panique à l'exécution, `byte index is not a char boundary`.",
          "C'est pourquoi l'indexation directe d'une `String` est interdite. Utilisez les découpages sûrs : `split_whitespace`, `split`, `chars`, `lines`, ou `get(0..5)` qui renvoie un `Option` au lieu de paniquer."
        ],
        highlightLines: '10-12',
        memoryStep: 8
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Tranches et généricité',
        paragraphes: [
          "`fn moyenne(notes: &[u8])` accepte un tableau fixe, un `Vec`, une portion de `Vec` — sans conversion. C'est l'argument décisif en faveur de `&[T]` dans les signatures : la fonction ne se marie avec aucun conteneur particulier.",
          "Le même principe vaut pour `&str` face à `String`. Une API qui accepte une tranche est utilisable partout ; une API qui exige le type possédé force des clones ou des conversions chez l'appelant."
        ],
        highlightLines: '5-7',
        memoryStep: 5
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Tranches et emprunts',
        paragraphes: [
          "Une tranche emprunte : tant qu'elle vit, la collection d'origine ne peut pas être modifiée de façon à réallouer. C'est exactement la règle des emprunts, appliquée à une vue partielle — et c'est ce qui empêche une tranche de pointer vers un bloc libéré.",
          "La conséquence pratique : collectez les tranches après avoir fini de modifier, ou travaillez sur des indices si vous devez muter pendant le parcours. Les itérateurs du tome V résoudront élégamment la plupart de ces situations."
        ],
        highlightLines: '11-13',
        memoryStep: 6
      }
    ],
    clinique: {
      titre: 'Panique — couper une chaîne au milieu d’un caractère',
      codeFaux: `fn main() {
    let mot = String::from("été");
    let debut = &mot[0..2];
    println!("{debut}");
}`,
      erreur: `thread 'main' panicked at src/main.rs:3:17:
byte index 2 is not a char boundary; it is inside 't' (bytes 2..3) of \`été\`
note: run with \`RUST_BACKTRACE=1\` environment variable to display a backtrace`,
      explication:
        "« é » occupe deux octets en UTF-8 : l'index 2 tombe au milieu du second caractère. Le compilateur ne peut pas le vérifier, car la longueur dépend de l'exécution. D'où la panique, explicite et localisée.",
      correction:
        "Utilisez une découpe sûre : `mot.get(0..2)` renvoie `Option<&str>`, ou `mot.chars().take(2).collect::<String>()` raisonne en caractères."
    },
    exercice: {
      id: 'lecon-19',
      titre: 'Exercice 19 — Compter et moyenner par tranches',
      consigne:
        "Écrivez `fn compter_voyelles(texte: &str) -> usize` et `fn moyenne(notes: &[u8]) -> f64`, puis appelez-les depuis `main` avec une `String` et un tableau littéral. Le moteur exige `&str`, `&[u8]`, `.chars()` et `.iter()`.",
      codeInitial: `fn compter_voyelles(texte: &str) -> usize {
    0
}

fn main() {
    println!("{}", compter_voyelles("forge"));
}`,
      indices: [
        'Comptez avec texte.chars().filter(...).count().',
        'La moyenne divise la somme par notes.len() converti en f64.',
        'Passez un tableau littéral &[12, 8, 17] : la coercition vers &[u8] est automatique.'
      ],
      regles: {
        requis: ['&str', '&[u8]', '.chars()', '.iter()', 'println'],
        interdits: [],
        signature: 'fn moyenne(notes: &[u8]) -> f64',
        min_lignes: 7,
        verifier_delimiteurs: true,
        xp: 160,
        conseil:
          'Écrivez les deux signatures avec tranches, utilisez chars() pour le texte et iter() pour les notes.'
      }
    }
  },

  '20-epreuve-extracteur-mots': {
    accroche:
      "L'épreuve du tome : parcourir un texte sans jamais allouer, en n'empruntant que des tranches. Chaque mot est une vue sur la chaîne d'origine, chaque statistique un calcul sur ces vues. À la fin, vous saurez exactement qui possède quoi.",
    objectifs: [
      'Extraire des mots en tranches sans allocation.',
      'Calculer des statistiques sur des vues empruntées.',
      'Concevoir une API qui ne prend jamais possession inutilement.'
    ],
    codeTitle: 'PLANCHE 20 § CAHIER DES CHARGES DU ZÉRO-ALLOCATION',
    codeLines: [
      'fn mots(texte: &str) -> Vec<&str> {',
      '    texte',
      '        .split(|c: char| !c.is_alphanumeric())',
      '        .filter(|mot| !mot.is_empty())',
      '        .collect()',
      '}',
      '',
      'fn plus_long(texte: &str) -> &str {',
      '    mots(texte).into_iter().max_by_key(|mot| mot.len()).unwrap_or("")',
      '}',
      '',
      'fn main() {',
      '    let poeme = String::from("forge brûlante, enclume froide");',
      '    println!("{}", plus_long(&poeme));',
      '    println!("{}", mots(&poeme).len());',
      '}'
    ],
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Le cahier des charges',
        paragraphes: [
          "Objectif : analyser un texte et produire trois informations — le nombre de mots, le mot le plus long, la longueur moyenne. Contrainte forte : aucune allocation pour les mots eux-mêmes. Seuls les vecteurs de résultats ont le droit d'exister.",
          "Cette contrainte n'est pas gratuite : elle vous oblige à raisonner en tranches, donc en emprunts. À la sortie, vous saurez pourquoi `Vec<&str>` est un type parfaitement légitime, et pourquoi il ne peut pas survivre à la chaîne qu'il observe."
        ],
        highlightLines: '1-6',
        memoryStep: 7
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Découper sans copier',
        paragraphes: [
          "`split` avec un prédicat produit des tranches : chaque mot est une `&str` pointant dans le texte d'origine. Aucun octet n'est dupliqué. Le `filter` retire les fragments vides produits par les séparateurs consécutifs, et `collect` matérialise la liste.",
          "Le coût réel est celui du `Vec<&str>` : seize octets par mot, pour l'adresse et la longueur. Le texte reste unique. Si même ce vecteur vous gêne, un itérateur suffit — nous verrons comment au tome V."
        ],
        highlightLines: '1-6',
        memoryStep: 5
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Statistiques sur des vues',
        paragraphes: [
          "Compter les mots revient à compter les éléments. Trouver le plus long revient à comparer des longueurs. Calculer la moyenne demande une somme, donc une conversion explicite vers un type assez large pour éviter le débordement.",
          "Notez `max_by_key(|mot| mot.len())` : la clé est calculée à la volée, sans allocation, et `unwrap_or(\"\")` gère le texte vide sans panique. Cette combinaison — comparaison par clé, valeur de repli — est un idiome à retenir."
        ],
        highlightLines: '8-10',
        memoryStep: 4
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Extensions et pièges',
        paragraphes: [
          "Extensions : compter les occurrences d'un mot donné, produire un histogramme de longueurs, extraire la première phrase. Chacune réutilise les mêmes briques et n'ajoute aucune allocation inutile.",
          "Piège principal : retourner un `Vec<&str>` construit sur une `String` locale. Le compilateur le refuse, et il a raison — les tranches survivraient à leur propriétaire. La solution est de retourner les indices, ou de rendre la chaîne avec ses vues."
        ],
        highlightLines: '12-15',
        memoryStep: 6
      }
    ],
    clinique: {
      titre: 'E0515 — retourner une référence vers une valeur locale',
      codeFaux: `fn mots(texte: &str) -> Vec<&str> {
    let propre = texte.trim().to_string();
    propre.split_whitespace().collect()
}

fn main() {
    println!("{:?}", mots(" forge "));
}`,
      erreur: `error[E0515]: cannot return value referencing local variable \`propre\`
 --> src/main.rs:3:5
  |
2 |     let propre = texte.trim().to_string();
  |                  ------------------------ \`propre\` is borrowed here
3 |     propre.split_whitespace().collect()
  |     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ returns a value referencing data
  |                                         owned by the current function`,
      explication:
        "Le `to_string()` crée une nouvelle chaîne locale ; les tranches produites pointent dedans. Les retourner reviendrait à exporter des pointeurs vers un cadre détruit.",
      correction:
        "Travaillez directement sur le paramètre emprunté : `texte.trim().split_whitespace().collect()` retourne des tranches qui vivent aussi longtemps que `texte`."
    },
    exercice: {
      id: 'lecon-20',
      titre: 'Épreuve du Tome II — Extracteur zéro-allocation',
      consigne:
        "Écrivez `fn mots(texte: &str) -> Vec<&str>` et `fn plus_long(texte: &str) -> &str`, puis affichez le nombre de mots et le mot le plus long d’un texte. Le moteur exige les deux signatures, `split`, `Vec<&str>` et deux `println!`.",
      codeInitial: `fn mots(texte: &str) -> Vec<&str> {
    Vec::new()
}

fn plus_long(texte: &str) -> &str {
    ""
}

fn main() {
    println!("{:?}", mots("forge"));
}`,
      indices: [
        'Découpez avec texte.split(|c: char| !c.is_alphanumeric()).filter(|m| !m.is_empty()).collect().',
        'plus_long peut réutiliser mots() et max_by_key(|mot| mot.len()).',
        'N’allouez jamais pour les mots : seuls les Vec de résultats sont permis.'
      ],
      regles: {
        requis: ['fn mots', 'Vec<&str>', 'split', 'max_by_key', 'println'],
        interdits: ['String::from', 'to_string()'],
        signature: 'fn mots(texte: &str) -> Vec<&str>',
        min_lignes: 9,
        verifier_delimiteurs: true,
        xp: 250,
        conseil:
          'Découpez en tranches avec split et filtrez les vides ; réutilisez mots() dans plus_long via max_by_key, sans aucune allocation de chaîne.'
      }
    }
  }
};
