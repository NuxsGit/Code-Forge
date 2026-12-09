import type { Chapter } from '$lib/types/course';

/**
 * Contenu éditorial et technique complet des 4 chapitres du Tome I.
 * Chaque chapitre associe un scrollytelling synchronisé (lignes de code
 * illuminées + étapes mémoire du moteur Rust) à un exercice interactif.
 */
export const COURSES: Chapter[] = [
  {
    slug: 'fondations-memoire',
    numero: 'I',
    numeroArabe: 1,
    titre: 'Variables, Types & Mémoire',
    theme: 'Stack & Heap',
    resume: 'Comment la machine range vos données : la Pile rapide et le Tas dynamique.',
    accroche:
      "Avant d'écrire la moindre boucle, il faut comprendre où vivent vos données. Ce chapitre ouvre le capot de la machine : vous verrez, étape par étape, comment une variable devient quatre octets sur la Pile, comment une chaîne s'étire sur le Tas, et pourquoi Rust vous oblige à déclarer vos intentions. Tout est visualisé en temps réel par le moteur Rust compilé dans votre navigateur.",
    dureeLecture: '12 min',
    xp: 250,
    codeTitle: 'PLANCHE I § MÉMOIRE STACK & HEAP',
    codeLines: [
      '// Chapitre I — Variables, Types & Mémoire',
      'let x: i32 = 42;              // 4 octets sur la Stack',
      'let y: i32 = 7;               // 4 octets sur la Stack',
      'let s = String::from("forge"); // Stack : ptr / len / cap',
      'let v = vec![1, 2, 3, 4];      // Stack : ptr / len / cap',
      'let r = &x;                    // emprunt : 8 octets',
      'let mut compteur: i32 = 0;     // mutabilité explicite',
      'compteur = compteur + x + y;   // réaffectation autorisée',
      'println!("{s} {r} {v:?}");     // affichage'
    ],
    exercice: {
      id: 'chap1-vars',
      titre: 'Exercice I — Déclarer une variable mutable typée',
      consigne:
        "Dans l'éditeur ci-dessous, déclarez une variable mutable typée qui comptera les visites de l'atelier. Le moteur Rust vérifie cinq critères : le mot-clé let, le mot-clé mut, une annotation de type, une initialisation avec = et un point-virgule final. Corrigez le code initial puis validez.",
      codeInitial:
        '// À vous de jouer : déclarez un compteur mutable\nlet mut compteur = 0;\nprintln!("{compteur}");',
      indices: [
        'Ajoutez une annotation de type après le nom de la variable, par exemple : i32.',
        'Le point-virgule termine chaque instruction : vérifiez la dernière ligne.',
        'Sans mut, Rust refuse toute réaffectation : c\u2019est voulu, c\u2019est sûr.'
      ]
    },
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Quatre octets sur la Pile',
        paragraphes: [
          "Lorsque le processeur exécute `let x: i32 = 42;`, il réserve quatre octets sur la Pile — la Stack. La Pile est un espace de mémoire ordonné, comme une pile d'assiettes : chaque nouvelle variable est posée sur le dessus, et l'adresse de x est connue dès la compilation. C'est pour cela que les variables de taille fixe sont si rapides : le compilateur calcule tout à l'avance, sans jamais chercher.",
          "Remarquez l'annotation `: i32` : elle indique que x occupera exactement 4 octets et contiendra un entier signé. Sans elle, le compilateur devrait deviner — et Rust refuse de deviner. Cette exigence, qui semble tatillonne au premier regard, élimine toute une classe de bugs : plus de variables qui changent de taille en silence, plus de surprises à l'exécution.",
          "Un entier `42` n'est pas stocké « tel quel » : il occupe quatre octets, soit trente-deux bits, dont la représentation binaire est `00000000 00000000 00000000 00101010`. L'ordre de ces octets en mémoire dépend de l'architecture — petit-boutiste sur x86 et ARM, c'est-à-dire l'octet de poids faible en premier. Retenez surtout le mécanisme : chaque variable reçoit une adresse, et cette adresse décroît à chaque nouvel empilement, car la Pile grandit vers le bas. À la sortie du bloc, tous les emplacements sont libérés d'un seul coup, dans l'ordre inverse : c'est le dépilage, gratuit et instantané."
        ],
        highlightLines: '1-3',
        memoryStep: 1
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Le Tas : quand la taille est inconnue',
        paragraphes: [
          "Une chaîne de caractères comme `\"forge\"` n'a pas de taille connue à la compilation : elle peut contenir cinq lettres ou cinq mille. Rust la range donc sur le Tas — le Heap —, un espace de mémoire libre et désordonné, alloué à l'exécution. Sur la Pile, la variable `s` ne contient que trois mots : un pointeur vers le Tas, une longueur et une capacité.",
          "Le schéma de droite montre cette séparation : la Pile conserve le pointeur, le Tas conserve les lettres. Cette architecture a un prix — un accès indirect, une allocation dynamique — mais elle offre une liberté totale : la chaîne peut grandir, rétrécir, se déplacer. C'est le compromis fondamental de tout langage moderne : la Pile pour la vitesse, le Tas pour la souplesse.",
          "Cette séparation a un coût mesurable. Allouer sur le Tas demande un appel à l'allocateur, qui doit chercher un emplacement libre et tenir des comptes ; libérer demande un autre appel. Pour amortir ce prix, un `Vec` ne réalloue pas à chaque ajout : il double sa capacité, si bien qu'une suite d'ajouts coûte en moyenne un temps constant par élément. C'est aussi pourquoi deux nombres cohabitent sur la Pile : `len`, le nombre d'éléments réellement utilisés, et `cap`, la place réservée. Quand `len` atteint `cap`, le vecteur déménage vers un bloc plus grand — et tous les pointeurs vers l'ancien bloc deviennent invalides."
        ],
        highlightLines: '4-5',
        memoryStep: 3
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Emprunter sans copier',
        paragraphes: [
          "La ligne `let r = &x;` crée un emprunt : `r` est un pointeur de huit octets qui désigne `x`, sans le copier. C'est le cœur de la philosophie Rust : on peut partager l'accès à une donnée sans jamais la dupliquer, et le compilateur vérifie que cet emprunt reste sûr — jamais deux propriétaires, jamais d'accès après libération.",
          "Observez le pointeur `r → x` dans le schéma : il relie la Pile à elle-même. L'emprunt est gratuit à l'exécution — huit octets, un saut — mais il est vérifié à la compilation. C'est ainsi que Rust obtient la vitesse du C sans ses fuites de mémoire : la sécurité est prouvée avant même que le programme ne tourne.",
          "Cette discipline a un nom : la règle d'aliasing. Soit plusieurs références en lecture, soit une seule en écriture, jamais les deux en même temps. Le compilateur vérifie cette règle sans rien exécuter : aucune vérification à l'exécution, aucun compteur de références, aucun ramasse-miettes. Le coût est entièrement reporté sur la compilation. C'est le pari de Rust, et c'est pourquoi un emprunt `&x` reste un simple mot de huit octets, aussi rapide qu'un pointeur en C, mais garanti valide par construction."
        ],
        highlightLines: '6-7',
        memoryStep: 5
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'La mutabilité explicite',
        paragraphes: [
          "Par défaut, une variable Rust est immuable : `let compteur = 0;` interdit toute réaffectation. Pour modifier, il faut écrire `let mut compteur: i32 = 0;` — le mot-clé `mut` rend l'intention visible dans le code. Cette discipline protège contre les mutations accidentelles, première source de bugs dans les grands programmes.",
          "À la fin du bloc, tout est dépilé : la Pile se vide, le Tas est libéré par le compteur de références. Aucune fuite, aucun pointeur pendant. Vous venez de voir le cycle de vie complet d'une donnée — de sa naissance sur la Pile à sa libération propre. C'est cette rigueur qui fait de Rust le langage des systèmes critiques.",
          "L'immuabilité par défaut n'est pas une brimade, c'est une aide à la lecture. Quand vous parcourez un fichier et voyez `let total = 0;`, vous savez que cette valeur ne changera jamais : aucune ligne plus bas ne peut la modifier. Un `let mut total = 0;` annonce au contraire une variable de travail, modifiée dans une boucle. Rust autorise aussi le masquage — `let total = total + 1;` crée une nouvelle variable, l'ancienne devenant inaccessible — ce qui permet de transformer une valeur par étapes sans jamais la muter."
        ],
        highlightLines: '8-9',
        memoryStep: 6
      }
    ]
  },
  {
    slug: 'runes-logique',
    numero: 'II',
    numeroArabe: 2,
    titre: 'Logique Booléenne & Boucles',
    theme: 'Contrôle de flux',
    resume: 'Tables de vérité, évaluation paresseuse et boucles bornées : le squelette du raisonnement.',
    accroche:
      "Un programme est une machine à décider : à chaque instant, il choisit une branche, répète un geste, ignore un cas. Ce chapitre vous donne les trois outils de ce raisonnement — les conditions booléennes, les opérateurs logiques et les boucles — puis les assemble dans un filtre algorithmique complet, décomposé pas à pas devant vous.",
    dureeLecture: '11 min',
    xp: 250,
    codeTitle: 'PLANCHE II § CONTRÔLE DE FLUX',
    codeLines: [
      '// Chapitre II — Logique & Boucles',
      'let notes = vec![12, 7, 18, 9, 15];',
      'let mut valides = 0;',
      'for note in &notes {',
      '    if note >= 10 && note <= 20 {',
      '        valides += 1;',
      '    } else {',
      '        continue; // on ignore cette note',
      '    }',
      '}',
      'println!("{valides} notes valides");'
    ],
    exercice: {
      id: 'chap2-loop',
      titre: 'Exercice II — Filtrer avec une boucle et une condition',
      consigne:
        "Complétez le filtre ci-dessous : parcourez les notes avec une boucle, comptez celles qui sont comprises entre 10 et 20 avec une condition composée, et gérez le cas contraire avec else ou continue. Le moteur Rust vérifie la boucle, le if, un opérateur logique, une comparaison et une branche else/break/continue.",
      codeInitial:
        '// À vous de jouer : comptez les notes valides\nlet notes = vec![12, 7, 18, 9, 15];\nlet mut valides = 0;\nfor note in &notes {\n    if note >= 10 {\n        valides += 1;\n    }\n}\nprintln!("{valides}");',
      indices: [
        'Combinez deux comparaisons avec && : note >= 10 && note <= 20.',
        'Ajoutez une branche else (ou un continue) pour les notes hors intervalle.',
        'L\u2019évaluation paresseuse : si la première condition est fausse, la seconde n\u2019est même pas testée.'
      ]
    },
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Vrai ou faux : les tables de vérité',
        paragraphes: [
          "Toute condition Rust est une valeur booléenne : `true` ou `false`. Les opérateurs `&&` (et), `||` (ou) et `!` (non) combinent ces valeurs selon des tables de vérité que vous devez connaître par cœur : `true && false` vaut `false`, `true || false` vaut `true`, `!true` vaut `false`. Ces trois règles suffisent à exprimer n'importe quelle décision.",
          "La comparaison `note >= 10` produit elle-même un booléen. Le programme ne raisonne jamais sur des nombres bruts, mais sur des propositions : « cette note est-elle valide ? » La réponse — vrai ou faux — choisit la branche à suivre. C'est la logique propositionnelle, vieille de deux mille ans, qui pilote votre code moderne.",
          "Deux lois méritent d'être mémorisées, car elles simplifient toutes les conditions : les lois de De Morgan. La négation d'un « et » est un « ou » de négations — `!(a && b)` équivaut à `!a || !b` — et réciproquement, `!(a || b)` équivaut à `!a && !b`. Elles évitent les doubles négations illisibles et se vérifient en deux lignes de table de vérité. Notez enfin qu'en Rust `&&` et `||` portent sur des booléens, tandis que `&` et `|` opèrent bit à bit sur des entiers : confondre les deux produit des programmes qui compilent mais mentent."
        ],
        highlightLines: '1-3',
        memoryStep: 0
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'L\u2019évaluation paresseuse',
        paragraphes: [
          "Rust évalue `a && b` de façon paresseuse : si `a` est faux, le résultat est faux sans même tester `b`. De même, `a || b` est vrai dès que `a` est vrai. Cette optimisation n'est pas un détail : elle permet d'écrire des gardes sûres comme `note != 0 && 100 / note > 2`, où la division n'est jamais tentée quand `note` vaut zéro.",
          "Dans notre filtre, `note >= 10 && note <= 20` teste d'abord la borne inférieure. Pour une note de 7, la première comparaison échoue et la seconde est sautée : le processeur économise un test. À l'échelle d'un million de notes, ces économies comptent — et elles rendent le code plus lisible, car l'ordre des conditions devient une documentation.",
          "Le court-circuit n'est pas un détail d'implémentation, c'est un contrat. Il permet d'écrire des gardes sûres : dans `if i < v.len() && v[i] == cible`, la seconde moitié n'est évaluée que si l'indice est valide. Inverser l'ordre des termes provoquerait une panique. C'est aussi une optimisation gratuite : la partie droite peut coûter cher, elle n'est payée que si nécessaire. Un bon réflexe consiste à placer en tête la condition la moins coûteuse ou la plus restrictive."
        ],
        highlightLines: '5-6',
        memoryStep: 2
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Boucler sans se perdre',
        paragraphes: [
          "La boucle `for note in &notes` parcourt chaque élément du vecteur exactement une fois, sans index manuel à gérer. C'est la forme la plus sûre de boucle : impossible de dépasser la fin du tableau, impossible d'oublier d'incrémenter le compteur. Le compilateur le garantit par construction.",
          "À chaque passage, `note` reçoit un emprunt vers l'élément courant — aucune copie, aucun coût. Le corps de la boucle décide : incrémenter le compteur, ou passer au suivant. La boucle `while`, elle, répète tant qu'une condition reste vraie : puissante, mais dangereuse si la condition ne change jamais. Préférez `for` dès que le nombre de passages est connu.",
          "Deux notations voisines, un comportement différent : `0..n` engendre les entiers de `0` inclus à `n` exclu, tandis que `0..=n` inclut `n`. La borne exclue est le choix par défaut de Rust, car elle rend les longueurs exactes : `for i in 0..v.len()` visite chaque case sans jamais déborder. Pour une boucle dont on ne connaît pas le nombre d'itérations à l'avance, `while` reste le bon outil, à condition que la condition de sortie dépende d'un état réellement modifié dans le corps."
        ],
        highlightLines: '4-5',
        memoryStep: 4
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Break, continue et la clarté',
        paragraphes: [
          "Le mot-clé `continue` saute immédiatement au passage suivant : dans notre filtre, les notes hors intervalle sont ignorées sans bruit. `break`, lui, quitte la boucle entièrement — utile dès qu'une condition de sortie est atteinte, par exemple la première note parfaite.",
          "Ces deux mots sont des outils de clarté : ils évitent les conditions imbriquées à trois niveaux qui rendent le code illisible. Un bon programmeur lit son code comme une partition : chaque branche a un rôle, chaque sortie est visible. Le filtre complet — boucle, condition composée, branche else — tient en dix lignes et se comprend d'un coup d'œil.",
          "`break` et `continue` sont des outils de clarté, pas des raccourcis. `continue` évite d'imbriquer tout le corps d'une boucle dans un `if` ; `break` sort dès que la réponse est connue — inutile de parcourir un million d'éléments pour trouver celui qui est en première position. Rust ajoute les étiquettes, `'externe: loop`, qui permettent de sortir d'une boucle imbriquée sans drapeau auxiliaire. Souvent, la version itérative correspondante — `v.iter().filter(...).take(1)` — exprime la même intention plus directement."
        ],
        highlightLines: '7-10',
        memoryStep: 6
      }
    ]
  },
  {
    slug: 'atelier-structures',
    numero: 'III',
    numeroArabe: 3,
    titre: 'Tableaux, Slices & Références',
    theme: 'Mémoire contiguë',
    resume: 'Pourquoi les données contiguës flattent le cache CPU, et comment emprunter sans copier.',
    accroche:
      "Pourquoi un tableau de quatre entiers tient-il dans seize octets parfaitement alignés ? Pourquoi le processeur adore-t-il les données contiguës ? Ce chapitre relie la géographie de la mémoire aux performances réelles : arithmétique d'index, cache CPU et emprunts de référence, visualisés adresse par adresse.",
    dureeLecture: '13 min',
    xp: 250,
    codeTitle: 'PLANCHE III § MÉMOIRE CONTIGUË',
    codeLines: [
      '// Chapitre III — Tableaux & Références',
      'let t = [10, 20, 30, 40];   // 4 cases contiguës',
      'let premier = &t[0];        // emprunt, pas de copie',
      'let total: i32 = t.iter().sum();',
      'for (i, case_) in t.iter().enumerate() {',
      '    println!("t[{i}] = {case_}");',
      '}'
    ],
    exercice: {
      id: 'chap3-array',
      titre: 'Exercice III — Emprunter un tableau contigu',
      consigne:
        "Créez un tableau de quatre entiers, empruntez son premier élément avec &, puis parcourez-le avec .iter() ou .len(). Le moteur Rust vérifie les crochets, l'emprunt &, un accès par index ou itérateur, une déclaration let et un point-virgule.",
      codeInitial:
        '// À vous de jouer : empruntez un tableau\nlet t = [10, 20, 30, 40];\nprintln!("{t:?}");',
      indices: [
        'Empruntez le premier élément : let premier = &t[0];',
        'Parcourez le tableau avec t.iter() ou mesurez-le avec t.len().',
        'L\u2019emprunt & ne copie rien : il désigne, il ne possède pas.'
      ]
    },
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Seize octets sans trou',
        paragraphes: [
          "Un tableau `[10, 20, 30, 40]` occupe seize octets contigus : quatre entiers de quatre octets, posés côte à côte sans le moindre espace perdu. Le schéma de droite montre les adresses : `t[0]` à `0x55a0_1040`, `t[1]` exactement quatre octets plus loin. Cette contiguïté n'est pas un hasard — c'est une stratégie de performance.",
          "Le processeur lit la mémoire par blocs de 64 octets (les lignes de cache). Quand les données sont contiguës, un seul chargement alimente plusieurs accès : le cache « précharge » les voisins. Quand elles sont dispersées, chaque accès coûte un voyage complet. Les tableaux contigus sont donc naturellement plus rapides — la géographie de la mémoire devient une géographie de la vitesse.",
          "Un `[i32; 4]` occupe seize octets sur la Pile, sans intermédiaire : le tableau et ses données ne font qu'un. Un `Vec<i32>` fait le contraire : vingt-quatre octets sur la Pile décrivent un bloc situé sur le Tas. Cette différence explique la vitesse de parcours. Le processeur ne lit pas la mémoire octet par octet, mais par lignes de cache de soixante-quatre octets : seize entiers consécutifs tiennent dans une seule ligne, donc un seul transfert. Une liste chaînée, elle, promène le processeur d'adresse en adresse, avec une attente à chaque saut."
        ],
        highlightLines: '1-2',
        memoryStep: 7
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'L\u2019arithmétique d\u2019index',
        paragraphes: [
          "Accéder à `t[2]` n'est pas une recherche : c'est un calcul. L'adresse de `t[i]` vaut l'adresse de base plus `i` multiplié par la taille d'un élément — ici, quatre octets. Le compilateur traduit `t[2]` en une seule addition, exécutée en une fraction de nanoseconde. C'est pour cela que les tableaux sont en temps constant : O(1), quel que soit l'index.",
          "Cette simplicité a un prix : la taille est figée à la compilation. Un tableau `[i32; 4]` ne peut jamais contenir cinq éléments. Pour une taille dynamique, on utilise un vecteur `Vec` — mais le principe reste identique : des octets contigus, un pointeur, un calcul d'adresse.",
          "Voici l'adresse exacte de `v[i]` : `base + i × 4`, puisque chaque `i32` mesure quatre octets. Pas de recherche, pas de parcours : un calcul et une lecture. Ce prix modique a une contrepartie, la vérification de borne. Un accès direct `v[i]` provoque une panique si `i` dépasse la longueur ; la méthode `v.get(i)` renvoie un `Option<&i32>`, ce qui oblige à traiter explicitement le cas absent. Choisissez selon le contexte : la panique est acceptable si l'indice est prouvé valide, l'`Option` s'impose si la valeur vient de l'extérieur."
        ],
        highlightLines: '2-3',
        memoryStep: 7
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'Emprunter, ne pas copier',
        paragraphes: [
          "La ligne `let premier = &t[0];` crée un emprunt vers le premier élément. Aucune copie n'est effectuée : `premier` est un pointeur de huit octets qui désigne `t[0]`. Si le tableau contenait des millions d'éléments, l'emprunt resterait gratuit — huit octets, un saut, zéro duplication.",
          "C'est la différence fondamentale entre posséder et emprunter. Posséder, c'est détenir la donnée et gérer sa libération. Emprunter, c'est obtenir un accès temporaire vérifié par le compilateur. Rust impose cette distinction dans le code lui-même : le symbole `&` rend chaque emprunt visible, et donc auditable.",
          "Une tranche — un slice — n'est pas une copie : c'est une vue. `&v[1..3]` contient deux mots, un pointeur vers la première case et une longueur, soit seize octets, quelle que soit la taille de la portion observée. On parle de pointeur épais. Passer une tranche à une fonction évite donc de déplacer des données, tout en bornant strictement ce que la fonction peut lire. Ainsi `fn somme(t: &[i32]) -> i32 { t.iter().sum() }` accepte aussi bien un `Vec` qu'un tableau fixe, sans copie et sans connaître le type d'origine."
        ],
        highlightLines: '3-4',
        memoryStep: 5
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Itérateurs : parcourir sans indexer',
        paragraphes: [
          "L'itérateur `t.iter()` visite chaque élément dans l'ordre, sans jamais exposer d'index. Combiné à `enumerate()`, il fournit l'index et la valeur ensemble : `for (i, case_) in t.iter().enumerate()`. Le compilateur optimise cette boucle jusqu'à égaler la vitesse du code indexé manuel — sans les risques de dépassement.",
          "La méthode `.sum()` illustre la puissance des itérateurs : `t.iter().sum()` additionne tout le tableau en une expression, sans boucle visible. Les itérateurs sont paresseux — ils ne calculent rien tant qu'on ne les consomme pas — et composables : on enchaîne `filter`, `map`, `sum` comme des maillons. C'est la programmation fonctionnelle au service de la performance système.",
          "Les itérateurs ne sont pas une abstraction coûteuse : le compilateur les réduit à la boucle équivalente, si bien que `.iter().sum()` et un `for` manuel produisent le même code machine. Le gain est ailleurs, dans l'intention. `.iter()` prête chaque élément, `.iter_mut()` le prête mutablement, `.enumerate()` joint l'indice à la valeur. En les enchaînant — `v.iter().filter(|x| **x > 10).count()` — on décrit ce que l'on veut obtenir plutôt que la mécanique pour y parvenir, et le vérificateur d'emprunts contrôle chaque maillon."
        ],
        highlightLines: '5-7',
        memoryStep: 7
      }
    ]
  },
  {
    slug: 'forge-algorithmes',
    numero: 'IV',
    numeroArabe: 4,
    titre: 'Algorithmes de Tri & Complexité',
    theme: 'Notation Big-O',
    resume: 'O(1), O(log n), O(n), O(n²) : l\u2019intuition mathématique derrière la performance.',
    accroche:
      "Trier mille éléments prend une fraction de seconde ; en trier un million peut prendre une éternité. Ce chapitre vous donne la notation Big-O — le langage des algorithmes — puis vous fait regarder trois tris fonctionner pas à pas, exécutés en direct par le moteur Rust : bulles, insertion et QuickSort.",
    dureeLecture: '14 min',
    xp: 250,
    codeTitle: 'PLANCHE IV § ALGORITHMIQUE',
    codeLines: [
      '// Chapitre IV — Algorithmes de Tri',
      'fn tri_bulles(t: &mut [i32]) {',
      '    let n = t.len();',
      '    for i in 0..n {',
      '        for j in 0..n - i - 1 {',
      '            if t[j] > t[j + 1] {',
      '                t.swap(j, j + 1);',
      '            }',
      '        }',
      '    }',
      '}'
    ],
    exercice: {
      id: 'chap4-algo',
      titre: 'Exercice IV — Écrire une fonction de tri',
      consigne:
        "Définissez une fonction fn qui parcourt un tableau et compare ses éléments pour les ordonner. Le moteur Rust vérifie la définition fn, un type de retour -> ou un return, une boucle for/while, une condition if et une comparaison ou un échange (len(), swap, <, >).",
      codeInitial:
        '// À vous de jouer : esquissez un tri\nfn tri(t: &mut [i32]) {\n    let n = t.len();\n    for i in 0..n {\n        // comparez et échangez ici\n    }\n}',
      indices: [
        'Ajoutez un type de retour, par exemple -> () ou -> i32.',
        'Comparez deux éléments avec if t[j] > t[j + 1].',
        'Échangez avec t.swap(j, j + 1) : c\u2019est le geste atomique du tri.'
      ]
    },
    sections: [
      {
        id: 's1',
        numero: '§ I',
        titre: 'Big-O : mesurer sans compter',
        paragraphes: [
          "La notation Big-O décrit comment le temps d'un algorithme grandit avec la taille des données. O(1) signifie un temps constant — lire `t[5]` coûte toujours pareil. O(n) signifie linéaire — parcourir tout le tableau coûte proportionnellement à sa taille. O(n²) signifie quadratique — doubler les données quadruple le temps.",
          "Cette abstraction est libératrice : elle permet de comparer des algorithmes sans les exécuter. Un tri en O(n²) est élégant pour dix éléments, catastrophique pour un million. Un tri en O(n log n) reste rapide à toutes les échelles. Choisir un algorithme, c'est d'abord choisir sa courbe de croissance.",
          "La notation Big-O ne mesure pas des secondes, mais la croissance. Doubler la taille d'un tableau ne change presque rien en `O(1)` ou `O(log n)`, double le travail en `O(n)`, le multiplie par un peu plus de deux en `O(n log n)`, et le quadruple en `O(n²)`. C'est cette dernière colonne qui décide du sort d'un programme : un tri en `O(n²)` sur un million d'éléments demande mille milliards d'opérations, hors de portée, quand un tri en `O(n log n)` s'en acquitte en quelques dizaines de millions."
        ],
        highlightLines: '1-3',
        memoryStep: 0
      },
      {
        id: 's2',
        numero: '§ II',
        titre: 'Le tri à bulles : O(n²) en images',
        paragraphes: [
          "Le tri à bulles compare chaque paire de voisins et échange les désordres : le plus grand élément « bulle » vers la fin à chaque passage. Pour n éléments, il effectue environ n²/2 comparaisons — la courbe quadratique dans toute sa splendeur. Le banc d'essai ci-dessous le montre pas à pas : chaque barre rouge est une comparaison, chaque barre verte un échange.",
          "Sa seule vertu est pédagogique : il est simple, correct et visuellement limpide. Mais à n = 1000, il faut un demi-million de comparaisons. C'est la leçon du Big-O : la simplicité du code ne compense pas la croissance du temps. Regardez les compteurs du banc d'essai — ils racontent l'histoire mieux que n'importe quelle formule.",
          "Comptons précisément. Pour `n` éléments, le tri à bulles effectue au plus `n(n − 1) / 2` comparaisons : pour douze valeurs, soixante-six. Ce nombre explique la courbe quadratique. L'algorithme est stable — deux éléments égaux gardent leur ordre relatif — et travaille en place, sans allocation. Sa seule optimisation sérieuse consiste à noter qu'un passage complet sans échange prouve que le tableau est déjà trié : le meilleur cas devient alors linéaire, ce que le simulateur montre lorsque vous choisissez un petit tableau presque ordonné."
        ],
        highlightLines: '4-9',
        memoryStep: 4
      },
      {
        id: 's3',
        numero: '§ III',
        titre: 'QuickSort : diviser pour régner',
        paragraphes: [
          "QuickSort choisit un pivot, range tout ce qui lui est inférieur à sa gauche et tout ce qui lui est supérieur à sa droite, puis recommence récursivement sur chaque moitié. En moyenne, il est en O(n log n) : chaque niveau de récursion divise le problème par deux, et il y a log n niveaux.",
          "Le banc d'essai le démontre : là où les bulles comparent des centaines de paires, QuickSort n'en compare qu'une poignée. La récursion est la clé — le problème se réduit à chaque appel, jusqu'aux cas triviaux d'un ou deux éléments. C'est l'algorithme par défaut de la plupart des bibliothèques standard, et il tient en vingt lignes.",
          "Le QuickSort choisit un pivot, place à sa gauche tout ce qui est plus petit, à sa droite tout ce qui est plus grand, puis recommence sur chaque moitié. En moyenne, la profondeur de récursion vaut `log₂ n` et le coût total `O(n log n)`. Mais le pire cas est `O(n²)` : si le pivot est systématiquement le plus petit élément — tableau déjà trié, pivot choisi en dernière position —, la partition ne coupe rien. D'où les parades classiques : pivot médian de trois, tirage aléatoire, ou bascule vers un tri par insertion en dessous d'une vingtaine d'éléments."
        ],
        highlightLines: '1-2',
        memoryStep: 6
      },
      {
        id: 's4',
        numero: '§ IV',
        titre: 'Choisir le bon outil',
        paragraphes: [
          "Le tri par insertion, en O(n²) comme les bulles, excelle sur les données presque triées : il ne déplace que les éléments mal placés. QuickSort domine sur les grands volumes aléatoires. Aucun algorithme n'est universellement meilleur — tout dépend des données, de leur taille et de leur distribution.",
          "C'est le dernier enseignement du Tome I : un programmeur ne choisit pas un algorithme pour sa beauté, mais pour sa courbe. Vous savez désormais lire une complexité, visualiser une exécution et prédire un temps. Estampillez ce chapitre, puis relevez le défi final : écrivez votre propre fonction de tri et laissez le moteur Rust la valider.",
          "Aucun algorithme n'est bon partout. Le tri par insertion est imbattable sur de très petits tableaux, à cause de sa simplicité ; le tri par fusion garantit `O(n log n)` et la stabilité, au prix d'un tableau auxiliaire ; le tri par comptage atteint `O(n + k)` quand les valeurs sont de petits entiers ; les bibliothèques standard combinent plusieurs de ces approches. La leçon n'est pas de mémoriser un classement, mais de mesurer : la complexité indique la tendance, le profil réel décide."
        ],
        highlightLines: '2-10',
        memoryStep: 7
      }
    ]
  }
];
