import type { Difficulte, LeconMeta, TomeMeta } from '$lib/types/course';

/**
 * Programme intégral du cursus F. Forge : 10 tomes, 100 leçons.
 *
 * Ce fichier ne contient que les métadonnées (légères) : les pages d'accueil
 * et de sommaire peuvent ainsi afficher et filtrer les 100 leçons sans
 * télécharger le contenu pédagogique. Le texte des leçons vit dans
 * `src/lib/data/tomes/tome-XX.ts` et n'est chargé que pour la page consultée.
 */

interface Graine {
  slug: string;
  titre: string;
  sousTitre: string;
  duree: string;
  difficulte: Difficulte;
  resume: string;
  tags: string[];
}

interface GraineTome {
  romain: string;
  titre: string;
  sousTitre: string;
  description: string;
  lecons: Graine[];
}

const GRAINES: GraineTome[] = [
  {
    romain: 'I',
    titre: 'Les Fondations & Le Métal',
    sousTitre: 'bits, outils, types et contrôle',
    description:
      "Avant la moindre abstraction, il faut comprendre la machine : deux états électriques, des octets alignés, et un compilateur qui refuse de deviner. Ce tome installe l'atelier, les types, les fonctions et les boucles — avec, à chaque leçon, un regard sur ce qui se passe réellement dans la RAM.",
    lecons: [
      {
        slug: '01-comment-pense-un-ordinateur',
        titre: 'Comment pense un ordinateur',
        sousTitre: 'Bits, Octets & Mémoire',
        duree: '12 min',
        difficulte: 'Débutant',
        resume:
          "Du transistor au bit : une machine ne connaît que deux états, et pourtant tout le reste en découle. Nous comptons en base 2, en base 16, et nous voyons enfin combien d'octets pèse chacun de nos nombres.",
        tags: ['binaire', 'octets', 'hexadécimal']
      },
      {
        slug: '02-atelier-rust',
        titre: "L'Atelier Rust",
        sousTitre: 'Installation, rustc, Cargo & premier binaire',
        duree: '10 min',
        difficulte: 'Débutant',
        resume:
          "Installer la chaîne d'outils, comprendre ce que fait réellement rustc entre le fichier source et l'exécutable, et faire naître votre premier programme avec Cargo.",
        tags: ['cargo', 'rustc', 'outillage']
      },
      {
        slug: '03-variables-immutabilite',
        titre: 'Variables & Immutabilité par défaut',
        sousTitre: 'let vs mut',
        duree: '11 min',
        difficulte: 'Débutant',
        resume:
          "Pourquoi Rust interdit par défaut de modifier une variable, ce que le compilateur vous apprend en refusant, et comment l'immuabilité change votre manière de concevoir un programme.",
        tags: ['let', 'mut', 'immuabilité']
      },
      {
        slug: '04-constantes-shadowing-portee',
        titre: 'Constantes, Shadowing & Portée',
        sousTitre: 'Scopes et masquage',
        duree: '11 min',
        difficulte: 'Débutant',
        resume:
          "const, static, masquage et blocs imbriqués : nommer les choses sans jamais les trahir, et comprendre à quel instant une variable cesse d'exister.",
        tags: ['const', 'shadowing', 'portée']
      },
      {
        slug: '05-types-scalaires',
        titre: 'Types Scalaires',
        sousTitre: 'Entiers signés/non signés, flottants, bool, char UTF-8',
        duree: '13 min',
        difficulte: 'Débutant',
        resume:
          "Choisir un i32 plutôt qu'un u8 n'est pas un détail de style : c'est décider de la place occupée, du comportement en cas de débordement, et de la portée de vos calculs.",
        tags: ['types', 'entiers', 'utf-8']
      },
      {
        slug: '06-types-composes',
        titre: 'Types Composés',
        sousTitre: 'Tuples & tableaux de taille fixe',
        duree: '10 min',
        difficulte: 'Débutant',
        resume:
          "Deux façons de grouper des valeurs : le tuple, dont les cases peuvent différer, et le tableau, dont toutes les cases partagent le même type et la même taille.",
        tags: ['tuple', 'tableau', 'mémoire']
      },
      {
        slug: '07-anatomie-fonction',
        titre: "Anatomie d'une Fonction",
        sousTitre: 'Paramètres, expressions vs instructions',
        duree: '11 min',
        difficulte: 'Débutant',
        resume:
          "Une fonction Rust est une expression : sa dernière ligne décide de tout. Comprendre la différence entre instruction et expression, c'est comprendre la moitié de la syntaxe.",
        tags: ['fn', 'retour', 'expressions']
      },
      {
        slug: '08-embranchements-logiques',
        titre: 'Embranchements Logiques',
        sousTitre: 'if, else et expressions conditionnelles',
        duree: '10 min',
        difficulte: 'Débutant',
        resume:
          "Le conditionnel n'est pas une instruction mais une valeur : les deux branches doivent produire le même type, et le compilateur vérifie chacune d'elles.",
        tags: ['if', 'booléen', 'contrôle']
      },
      {
        slug: '09-art-de-repeter',
        titre: "L'Art de Répéter",
        sousTitre: 'loop, valeurs de retour, while et for',
        duree: '12 min',
        difficulte: 'Débutant',
        resume:
          "Trois boucles, trois intentions : répéter jusqu'à une condition, tester avant chaque tour, ou parcourir un domaine borné avec un itérateur de plage.",
        tags: ['boucles', 'itération', 'break']
      },
      {
        slug: '10-epreuve-convertisseur-binaire',
        titre: 'Épreuve du Tome I',
        sousTitre: 'Forger un convertisseur & calculateur binaire en CLI',
        duree: '35 min',
        difficulte: 'Intermédiaire',
        resume:
          "Assembler tout le tome : lire une entrée, convertir un entier en base 2, effectuer quelques calculs et afficher un résultat propre dans un binaire unique.",
        tags: ['projet', 'cli', 'binaire']
      }
    ]
  },
  {
    romain: 'II',
    titre: "L'Ownership & Le Modèle Mémoire",
    sousTitre: 'la loi de la propriété',
    description:
      "Le cœur de Rust, celui qui décourage les uns et transforme les autres : chaque valeur a un propriétaire unique, et la mémoire est libérée exactement quand elle doit l'être. Nous suivons les pointeurs bloc par bloc, du premier empilement jusqu'à la tranche zéro-copie.",
    lecons: [
      {
        slug: '11-pile-vs-tas',
        titre: 'La Pile (Stack) vs Le Tas (Heap)',
        sousTitre: 'Anatomie physique de la RAM',
        duree: '13 min',
        difficulte: 'Débutant',
        resume:
          "Deux zones, deux vitesses, deux contrats. La Pile grandit et rétrécit d'un seul bloc ; le Tas alloue à la demande, et c'est le propriétaire qui paie.",
        tags: ['stack', 'heap', 'ram']
      },
      {
        slug: '12-trois-lois-ownership',
        titre: "Les Trois Lois de l'Ownership",
        sousTitre: 'Propriété unique en Rust',
        duree: '12 min',
        difficulte: 'Débutant',
        resume:
          "Une valeur a un propriétaire ; il n'y en a qu'un à la fois ; quand le propriétaire sort de portée, la valeur est libérée. Trois phrases qui remplacent un ramasse-miettes.",
        tags: ['ownership', 'drop', 'règles']
      },
      {
        slug: '13-semantique-deplacement',
        titre: 'Sémantique de Déplacement',
        sousTitre: 'Move semantics & invalidation',
        duree: '13 min',
        difficulte: 'Intermédiaire',
        resume:
          "Affecter une String ne copie pas les lettres : la propriété se déplace, et l'ancien nom devient inutilisable. Le compilateur vous empêche de toucher à un fantôme.",
        tags: ['move', 'copie', 'pointeur']
      },
      {
        slug: '14-clone-vs-copy',
        titre: 'Clone vs Copy',
        sousTitre: 'Quand la mémoire est dupliquée',
        duree: '11 min',
        difficulte: 'Intermédiaire',
        resume:
          "Copy est une duplication bit à bit gratuite, réservée aux types sans ressource ; Clone est une copie explicite, parfois coûteuse. Les confondre coûte cher.",
        tags: ['clone', 'copy', 'traits']
      },
      {
        slug: '15-ownership-fonctions',
        titre: 'Ownership et Fonctions',
        sousTitre: 'Passer et récupérer la propriété',
        duree: '12 min',
        difficulte: 'Intermédiaire',
        resume:
          "Passer une valeur à une fonction, c'est la donner. Apprendre à rendre la propriété — ou à la prêter — pour éviter les allers-retours inutiles.",
        tags: ['ownership', 'fn', 'retour']
      },
      {
        slug: '16-emprunt-immuable',
        titre: "L'Emprunt Immuable",
        sousTitre: 'Références &T sans transfert',
        duree: '12 min',
        difficulte: 'Intermédiaire',
        resume:
          "Une référence est un pointeur vérifié : elle permet de lire sans posséder. Plusieurs lecteurs simultanés sont autorisés, tant que personne n'écrit.",
        tags: ['référence', 'emprunt', '&']
      },
      {
        slug: '17-emprunt-mutable',
        titre: "L'Emprunt Mutable",
        sousTitre: 'Références exclusives &mut T et data races',
        duree: '13 min',
        difficulte: 'Intermédiaire',
        resume:
          "Un seul rédacteur à la fois, aucun lecteur pendant l'écriture : cette exclusivité, vérifiée à la compilation, rend les data races impossibles.",
        tags: ['&mut', 'exclusivité', 'data race']
      },
      {
        slug: '18-references-pendouillantes',
        titre: 'Références Pendouillantes',
        sousTitre: 'Comment Rust empêche les dangling pointers',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Renvoyer une référence vers une variable locale : le bug classique du C, impossible en Rust. Comprendre pourquoi, et ce que le compilateur mesure exactement.",
        tags: ['dangling', 'durée de vie', 'erreur']
      },
      {
        slug: '19-slices',
        titre: 'Les Slices',
        sousTitre: '&str et &[T] : vues contiguës zéro-copie',
        duree: '13 min',
        difficulte: 'Intermédiaire',
        resume:
          "Une tranche est un pointeur épais : une adresse et une longueur. Elle regarde une portion de mémoire sans jamais la copier, et se passe à travers les fonctions.",
        tags: ['slice', '&str', 'zéro-copie']
      },
      {
        slug: '20-epreuve-extracteur-mots',
        titre: 'Épreuve du Tome II',
        sousTitre: 'Extracteur de mots & analyseur de texte zéro-allocation',
        duree: '40 min',
        difficulte: 'Avancé',
        resume:
          "Parcourir un texte sans allouer : compter mots, lignes et occurrences en n'empruntant que des tranches, avec des pointeurs qui ne survivent jamais à leur propriétaire.",
        tags: ['projet', 'slices', 'performance']
      }
    ]
  },
  {
    romain: 'III',
    titre: 'Structurer la Donnée & Pattern Matching',
    sousTitre: 'modéliser le monde',
    description:
      "Les types ne servent pas à ranger des champs : ils servent à rendre impossibles les états invalides. Structures, énumérations algébriques, Option et match : le tome où Rust devient un langage de conception.",
    lecons: [
      {
        slug: '21-modeliser-struct',
        titre: 'Modéliser avec les struct',
        sousTitre: 'Structures nommées & instanciation',
        duree: '12 min',
        difficulte: 'Débutant',
        resume:
          "Donner un nom et un type à chaque champ, c'est déjà documenter le domaine. Champs publics, mise à jour fonctionnelle et empreinte mémoire d'une structure.",
        tags: ['struct', 'champs', 'modèle']
      },
      {
        slug: '22-tuple-structs-newtype',
        titre: 'Tuple Structs, Unit Structs & Newtype',
        sousTitre: 'Types nominaux à moindre coût',
        duree: '10 min',
        difficulte: 'Intermédiaire',
        resume:
          "Un newtype n'ajoute rien à l'exécution et pourtant il change tout : il empêche de confondre des mètres avec des secondes, même quand les deux sont des f64.",
        tags: ['newtype', 'tuple struct', 'type safety']
      },
      {
        slug: '23-blocs-impl-methodes',
        titre: 'Blocs impl, Méthodes & Fonctions Associées',
        sousTitre: '&self, &mut self et constructeurs',
        duree: '12 min',
        difficulte: 'Intermédiaire',
        resume:
          "Une méthode ne possède pas plus de pouvoirs qu'une fonction : elle reçoit seulement self. Choisir &self, &mut self ou self, c'est choisir un contrat.",
        tags: ['impl', 'méthodes', 'self']
      },
      {
        slug: '24-enumerations-algebriques',
        titre: 'Les Énumérations Algébriques',
        sousTitre: 'enum et données portées par variantes',
        duree: '13 min',
        difficulte: 'Intermédiaire',
        resume:
          "Un enum Rust n'est pas un simple entier : chaque variante peut transporter ses propres données. C'est l'outil qui remplace la plupart des hiérarchies de classes.",
        tags: ['enum', 'variantes', 'ADT']
      },
      {
        slug: '25-option-absence-sure',
        titre: "L'Absence Sûre avec Option<T>",
        sousTitre: 'Adieu le null pointer exception',
        duree: '11 min',
        difficulte: 'Intermédiaire',
        resume:
          "Rust n'a pas de null : il a Option, un type qui oblige à traiter explicitement le cas absent. La différence entre un crash à 3 h du matin et une branche à écrire.",
        tags: ['option', 'none', 'sûreté']
      },
      {
        slug: '26-match-exhaustif',
        titre: 'Le Filtrage Exhaustif avec match',
        sousTitre: 'Garantie à la compilation',
        duree: '13 min',
        difficulte: 'Intermédiaire',
        resume:
          "match n'est pas un switch : il vérifie que tous les cas sont couverts. Ajouter une variante à un enum casse alors chaque endroit qui aurait dû être mis à jour.",
        tags: ['match', 'exhaustivité', 'motifs']
      },
      {
        slug: '27-if-let-while-let',
        titre: 'Sucre Syntaxique : if let, while let & let…else',
        sousTitre: 'Motifs conditionnels',
        duree: '10 min',
        difficulte: 'Intermédiaire',
        resume:
          "Quand un seul cas vous intéresse, if let évite un match à trois lignes pour rien ; let…else garde le chemin nominal à plat.",
        tags: ['if let', 'while let', 'sucre']
      },
      {
        slug: '28-destructuration-avancee',
        titre: 'Destructuration Avancée',
        sousTitre: 'Guards, bindings @ et motifs imbriqués',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Décomposer une structure en une ligne, ajouter une garde if à un bras de match, capturer une valeur entière tout en la testant : la grammaire des motifs.",
        tags: ['patterns', 'guards', 'destructuration']
      },
      {
        slug: '29-derive-debug-partial-eq',
        titre: 'Dériver des Comportements de Base',
        sousTitre: '#[derive(Debug, PartialEq, …)]',
        duree: '11 min',
        difficulte: 'Intermédiaire',
        resume:
          "Debug, Clone, PartialEq, Eq, Hash, Default : ce que la macro derive génère réellement, et quand elle ment sur la sémantique de votre type.",
        tags: ['derive', 'debug', 'traits']
      },
      {
        slug: '30-epreuve-machine-etats',
        titre: 'Épreuve du Tome III',
        sousTitre: "Machine à états d'un protocole de communication",
        duree: '45 min',
        difficulte: 'Avancé',
        resume:
          "Modéliser un protocole en énumérations et transitions : chaque état invalide devient impossible à représenter, et chaque message trouve sa réponse.",
        tags: ['projet', 'état', 'protocole']
      }
    ]
  },
  {
    romain: 'IV',
    titre: 'Gestion des Erreurs & Architecture Modulaire',
    sousTitre: 'échouer proprement, structurer grand',
    description:
      "Un programme robuste n'est pas un programme sans erreurs : c'est un programme qui les annonce. De panic! à Result, de l'opérateur ? aux workspaces Cargo, ce tome apprend à construire des bibliothèques qu'on peut réellement utiliser.",
    lecons: [
      {
        slug: '31-panic-erreurs-irrecuperables',
        titre: 'Erreurs Irrécupérables',
        sousTitre: 'panic!, backtraces & stratégie abort',
        duree: '11 min',
        difficulte: 'Intermédiaire',
        resume:
          "Quand un invariant est violé, mieux vaut s'arrêter net que continuer dans un état incohérent. Ce que panic! fait au tas, à la pile et au processus.",
        tags: ['panic', 'abort', 'invariant']
      },
      {
        slug: '32-result-erreurs-recuperables',
        titre: 'Erreurs Récupérables avec Result<T, E>',
        sousTitre: 'Ok, Err et responsabilité de l’appelant',
        duree: '12 min',
        difficulte: 'Intermédiaire',
        resume:
          "Result n'est pas une exception déguisée : c'est une valeur de retour explicite. L'appelant ne peut pas l'ignorer sans le dire.",
        tags: ['result', 'ok', 'err']
      },
      {
        slug: '33-operateur-question',
        titre: "Propagation Élégante avec l'Opérateur ?",
        sousTitre: 'Le sucre qui remplace dix match',
        duree: '11 min',
        difficulte: 'Intermédiaire',
        resume:
          "? retourne l'erreur à l'appelant en un caractère, avec conversion automatique via From. Comprendre exactement ce qu'il génère.",
        tags: ['?', 'propagation', 'from']
      },
      {
        slug: '34-combinateurs-result',
        titre: 'Combinateurs Fonctionnels',
        sousTitre: 'map, map_err, and_then, unwrap_or_else',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Traiter un Result sans le déballer : transformer la valeur de succès, l'erreur, ou enchaîner une opération qui peut échouer à son tour.",
        tags: ['combinators', 'map', 'and_then']
      },
      {
        slug: '35-types-erreurs-personnalises',
        titre: 'Concevoir ses Propres Types d’Erreurs',
        sousTitre: 'std::error::Error & sources',
        duree: '14 min',
        difficulte: 'Avancé',
        resume:
          "Un bon type d'erreur raconte ce qui a échoué et pourquoi. Implémenter Display, Error, source, et composer plusieurs causes dans une énumération.",
        tags: ['erreurs', 'display', 'source']
      },
      {
        slug: '36-packages-crates-modules',
        titre: 'Organiser le Code',
        sousTitre: 'Packages, crates & arbre des modules',
        duree: '12 min',
        difficulte: 'Intermédiaire',
        resume:
          "Un package contient des crates, une crate contient des modules. Savoir où poser un fichier, c'est savoir où poser un concept.",
        tags: ['modules', 'crate', 'package']
      },
      {
        slug: '37-visibilite-pub-use',
        titre: 'Visibilité & Chemins',
        sousTitre: 'pub, pub(crate), use et re-exports',
        duree: '11 min',
        difficulte: 'Intermédiaire',
        resume:
          "Rien n'est public par accident. Contrôler la visibilité, c'est figer une API : ce qui est privé peut changer demain sans casser personne.",
        tags: ['pub', 'use', 'api']
      },
      {
        slug: '38-workspaces-cargo',
        titre: 'Gérer un Projet Multi-Crates',
        sousTitre: 'Cargo workspaces & dépendances partagées',
        duree: '13 min',
        difficulte: 'Avancé',
        resume:
          "Découper un gros programme en crates indépendantes, partager les versions, accélérer la compilation : l'outillage qui fait passer d'un script à un système.",
        tags: ['workspace', 'cargo', 'monorepo']
      },
      {
        slug: '39-tests-et-rustdoc',
        titre: 'Tests Unitaires, d’Intégration & rustdoc',
        sousTitre: 'Prouver plutôt que croire',
        duree: '14 min',
        difficulte: 'Intermédiaire',
        resume:
          "Trois étages de tests, des exemples documentés qui s'exécutent, et des assertions qui expriment une intention. La qualité n'est pas une opinion.",
        tags: ['tests', 'rustdoc', 'assert']
      },
      {
        slug: '40-epreuve-parseur-configuration',
        titre: 'Épreuve du Tome IV',
        sousTitre: 'Bibliothèque de parsing de configuration robuste',
        duree: '50 min',
        difficulte: 'Avancé',
        resume:
          "Écrire une crate de configuration : erreurs typées, opérateur ?, tests unitaires et documentation exécutable. Un vrai livrable, pas un exercice.",
        tags: ['projet', 'parsing', 'robustesse']
      }
    ]
  },
  {
    romain: 'V',
    titre: 'Collections Standards & Itérateurs',
    sousTitre: "les données à l'échelle",
    description:
      "Vec, String, HashMap, BTreeMap : les structures que vous utiliserez chaque jour. Puis les closures et l'immense bibliothèque d'itérateurs, cette abstraction à coût zéro qui remplace la moitié de vos boucles.",
    lecons: [
      {
        slug: '41-vec-sous-le-capot',
        titre: 'Vec<T> sous le Capot',
        sousTitre: 'Capacité, réallocation & croissance',
        duree: '13 min',
        difficulte: 'Intermédiaire',
        resume:
          "Un Vec est un triplet pointeur/longueur/capacité. Comprendre le doublement, la réallocation et les invalidations de références qui en découlent.",
        tags: ['vec', 'capacité', 'allocation']
      },
      {
        slug: '42-strings-utf8',
        titre: 'Chaînes de Caractères en Profondeur',
        sousTitre: 'String, &str, UTF-8 et graphèmes',
        duree: '14 min',
        difficulte: 'Intermédiaire',
        resume:
          "Une String n'est pas un tableau de char : c'est un Vec<u8> encodé en UTF-8. Indexer devient interdit, et c'est une bonne nouvelle.",
        tags: ['string', 'utf-8', 'str']
      },
      {
        slug: '43-hashmap-entry',
        titre: 'Tables de Hachage & API Entry',
        sousTitre: 'HashMap<K, V>',
        duree: '13 min',
        difficulte: 'Intermédiaire',
        resume:
          "Compter des occurrences sans double recherche ni double allocation : l'API Entry est le geste idiomatique que tout programmeur Rust finit par adorer.",
        tags: ['hashmap', 'entry', 'hachage']
      },
      {
        slug: '44-btreemap-hashset-vecdeque',
        titre: 'Collections Ordonnées & Files',
        sousTitre: 'BTreeMap, HashSet, VecDeque',
        duree: '12 min',
        difficulte: 'Intermédiaire',
        resume:
          "Choisir une collection, c'est choisir une complexité : ordre stable, unicité, ou accès aux deux extrémités en temps constant.",
        tags: ['collections', 'btree', 'deque']
      },
      {
        slug: '45-closures-capture',
        titre: 'Les Closures',
        sousTitre: 'Capture & traits Fn, FnMut, FnOnce',
        duree: '13 min',
        difficulte: 'Intermédiaire',
        resume:
          "Une closure capture son environnement — par référence, par référence mutable, ou par déplacement. Trois modes, trois traits, et le compilateur choisit le plus permissif possible.",
        tags: ['closure', 'capture', 'fn traits']
      },
      {
        slug: '46-trait-iterator-paresseux',
        titre: 'Le Trait Iterator & l’Évaluation Paresseuse',
        sousTitre: 'Lazy evaluation',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Un itérateur ne fait rien tant qu'on ne le consomme pas. Ce décalage permet de chaîner sans allouer, et de composer des traitements que le compilateur fusionne.",
        tags: ['iterator', 'lazy', 'pipeline']
      },
      {
        slug: '47-adaptateurs-iterateurs',
        titre: 'Adaptateurs d’Itérateurs',
        sousTitre: 'map, filter, flat_map, enumerate, zip',
        duree: '13 min',
        difficulte: 'Intermédiaire',
        resume:
          "Transformer un flux sans le matérialiser : chaque adaptateur est une promesse de coût nul. Le vocabulaire qui remplace vos boucles et vos index.",
        tags: ['adaptateurs', 'map', 'zip']
      },
      {
        slug: '48-consommateurs-reductions',
        titre: 'Consommateurs & Réductions',
        sousTitre: 'collect, fold, any, find',
        duree: '12 min',
        difficulte: 'Intermédiaire',
        resume:
          "Terminer un pipeline : collecter en Vec, réduire en une valeur, ou s'arrêter dès qu'une condition est satisfaite. Le dernier maillon décide de tout.",
        tags: ['collect', 'fold', 'reduce']
      },
      {
        slug: '49-iterateur-personnalise',
        titre: 'Créer son Propre Itérateur',
        sousTitre: 'Zero-cost abstractions',
        duree: '14 min',
        difficulte: 'Avancé',
        resume:
          "Implémenter Iterator à la main : un état, une méthode next, et l'ensemble des adaptateurs qui deviennent gratuits. La preuve que l'abstraction ne coûte rien.",
        tags: ['iterator', 'next', 'impl']
      },
      {
        slug: '50-epreuve-index-inverse',
        titre: 'Épreuve du Tome V',
        sousTitre: "Moteur d'indexation inversé & recherche de documents",
        duree: '55 min',
        difficulte: 'Avancé',
        resume:
          "Construire un index inversé : tokeniser, normaliser, compter avec Entry, classer par pertinence, et répondre à des requêtes sur un corpus.",
        tags: ['projet', 'index', 'recherche']
      }
    ]
  },
  {
    romain: 'VI',
    titre: 'Généricité, Traits & Polymorphisme',
    sousTitre: 'écrire une fois, servir partout',
    description:
      "Les génériques sont compilés, pas interprétés : chaque type concret reçoit son propre code. Traits, bornes, conversions, dispatch statique ou dynamique — le tome où l'on apprend à concevoir des API qui s'adaptent sans coûter.",
    lecons: [
      {
        slug: '51-generiques-monomorphisation',
        titre: 'Types Génériques & Monomorphisation',
        sousTitre: '<T> sans coût runtime',
        duree: '13 min',
        difficulte: 'Avancé',
        resume:
          "Un paramètre de type disparaît à la compilation : rustc génère une version par type concret. Comprendre ce que cela fait au binaire et au cache d'instructions.",
        tags: ['génériques', 'monomorphisation', 'codegen']
      },
      {
        slug: '52-definir-traits',
        titre: 'Définir et Implémenter des Traits',
        sousTitre: 'Contrats de comportement',
        duree: '13 min',
        difficulte: 'Intermédiaire',
        resume:
          "Un trait décrit ce qu'un type sait faire, pas ce qu'il contient. Méthodes requises, méthodes fournies par défaut, et implémentations conditionnelles.",
        tags: ['trait', 'contrat', 'impl']
      },
      {
        slug: '53-contraintes-where',
        titre: 'Contraintes de Traits & Clauses where',
        sousTitre: 'Trait bounds',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Contraindre un générique pour pouvoir l'utiliser : la syntaxe where, les bornes multiples et les pièges des implémentations qui se chevauchent.",
        tags: ['bounds', 'where', 'génériques']
      },
      {
        slug: '54-conversions-from-into',
        titre: 'Conversions Idiomatiques',
        sousTitre: 'From, Into, TryFrom, AsRef',
        duree: '13 min',
        difficulte: 'Avancé',
        resume:
          "Écrire une implémentation de From et obtenir Into gratuitement. Distinguer conversion infaillible, conversion faillible et simple emprunt de vue.",
        tags: ['from', 'into', 'conversion']
      },
      {
        slug: '55-egalite-ordre-hachage',
        titre: 'Égalité, Ordre & Hachage',
        sousTitre: 'PartialEq, Eq, PartialOrd, Ord, Hash',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Ces traits ne sont pas décoratifs : HashMap et BTreeMap reposent dessus. Un Ord incohérent avec Eq peut faire disparaître vos clés.",
        tags: ['eq', 'ord', 'hash']
      },
      {
        slug: '56-surcharge-operateurs',
        titre: 'Surcharge d’Opérateurs',
        sousTitre: 'std::ops::Add, Index, Display',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Faire obéir vos types aux opérateurs du langage, sans jamais trahir leur sens. Add pour un vecteur mathématique, oui ; pour une base de données, non.",
        tags: ['ops', 'add', 'display']
      },
      {
        slug: '57-dispatch-statique-dynamique',
        titre: 'Dispatch Statique vs Dynamique',
        sousTitre: 'impl Trait vs dyn Trait',
        duree: '14 min',
        difficulte: 'Expert',
        resume:
          "Deux façons de dire « un type qui implémente ce trait ». L'une génère plusieurs versions du code, l'autre une indirection. Savoir laquelle choisir, et pourquoi.",
        tags: ['impl trait', 'dyn', 'dispatch']
      },
      {
        slug: '58-object-safety-vtables',
        titre: 'Object Safety & V-Tables',
        sousTitre: 'Comment fonctionne dyn Trait en mémoire',
        duree: '14 min',
        difficulte: 'Expert',
        resume:
          "Un dyn Trait est un pointeur épais : données + table de méthodes. Comprendre la v-table, l'object safety, et le coût réel d'un appel dynamique.",
        tags: ['vtable', 'dyn', 'mémoire']
      },
      {
        slug: '59-types-associes-orphan-rule',
        titre: 'Types Associés & Règle de l’Orphelin',
        sousTitre: 'type Item et cohérence',
        duree: '13 min',
        difficulte: 'Expert',
        resume:
          "Pourquoi Iterator utilise type Item plutôt qu'un générique ? Et pourquoi Rust vous interdit d'implémenter un trait étranger sur un type étranger.",
        tags: ['type associé', 'orphan', 'cohérence']
      },
      {
        slug: '60-epreuve-plugins-extensibles',
        titre: 'Épreuve du Tome VI',
        sousTitre: 'Architecture de plugins & filtres extensibles',
        duree: '60 min',
        difficulte: 'Expert',
        resume:
          "Concevoir un moteur de traitement extensible : un trait, une registry de plugins, du dispatch dynamique et zéro modification du cœur pour ajouter une fonctionnalité.",
        tags: ['projet', 'plugins', 'architecture']
      }
    ]
  },
  {
    romain: 'VII',
    titre: 'Lifetimes Avancées & Pointeurs Intelligents',
    sousTitre: 'durées de vie et propriété composée',
    description:
      "Les lifetimes ne sont pas de la décoration : elles décrivent quelles références peuvent coexister. Puis Box, Rc, RefCell et Cow, pour composer la propriété quand une seule règle ne suffit plus.",
    lecons: [
      {
        slug: '61-anatomie-lifetimes',
        titre: 'Anatomie des Lifetimes',
        sousTitre: "La notation 'a",
        duree: '14 min',
        difficulte: 'Expert',
        resume:
          "Une lifetime est une région de code, pas une durée en secondes. Lire une signature comme fn longest<'a>(x: &'a str, y: &'a str) -> &'a str, et comprendre ce qu'elle interdit.",
        tags: ['lifetime', 'référence', 'région']
      },
      {
        slug: '62-lifetimes-struct',
        titre: 'Lifetimes dans les struct et les impl',
        sousTitre: 'Références stockées',
        duree: '13 min',
        difficulte: 'Expert',
        resume:
          "Une structure peut emprunter, à condition de déclarer combien de temps. Ce que cela impose à ses méthodes et à ses utilisateurs.",
        tags: ['struct', 'lifetime', 'impl']
      },
      {
        slug: '63-elision-static',
        titre: 'Élision des Lifetimes & Durée ’static',
        sousTitre: 'Les règles que le compilateur applique seul',
        duree: '12 min',
        difficulte: 'Expert',
        resume:
          "Trois règles d'élision expliquent pourquoi la plupart des signatures n'ont pas besoin d'annotation. Et pourquoi 'static ne veut pas dire « éternel » mais « sans emprunt court ».",
        tags: ['élision', 'static', 'règles']
      },
      {
        slug: '64-box-types-recursifs',
        titre: 'Allocation sur le Tas avec Box<T>',
        sousTitre: 'Types récursifs',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Un enum récursif ne peut pas se contenir lui-même par valeur : sa taille serait infinie. Box coupe la récursion en déplaçant la partie variable sur le Tas.",
        tags: ['box', 'récursion', 'tas']
      },
      {
        slug: '65-deref-coercition',
        titre: 'Le Trait Deref & la Coercition',
        sousTitre: "L'indirection qui se fait oublier",
        duree: '12 min',
        difficulte: 'Expert',
        resume:
          "Deref explique pourquoi &String devient &str sans conversion explicite. Utile, mais piégeux : la coercition en chaîne peut surprendre.",
        tags: ['deref', 'coercition', 'smart pointer']
      },
      {
        slug: '66-drop-raii',
        titre: 'Libération Déterministe avec Drop',
        sousTitre: 'RAII en Rust',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Pas de ramasse-miettes, pas de fuite : la destruction suit la portée, avec un ordre précis. Implémenter Drop, et savoir quand le compilateur l'appelle.",
        tags: ['drop', 'raii', 'destruction']
      },
      {
        slug: '67-rc-weak',
        titre: 'Propriété Partagée avec Rc<T> & Weak<T>',
        sousTitre: 'Comptage de références mono-thread',
        duree: '14 min',
        difficulte: 'Expert',
        resume:
          "Quand plusieurs propriétaires sont légitimes : Rc compte, Weak observe. Comprendre les cycles, les fuites et la manière de les casser.",
        tags: ['rc', 'weak', 'cycles']
      },
      {
        slug: '68-refcell-cell',
        titre: 'Mutabilité Intérieure avec RefCell<T> & Cell<T>',
        sousTitre: 'Emprunts vérifiés à l’exécution',
        duree: '14 min',
        difficulte: 'Expert',
        resume:
          "RefCell déplace la vérification des emprunts du compilateur vers l'exécution. Puissant pour les graphes et les caches, dangereux si l'on oublie qu'il peut paniquer.",
        tags: ['refcell', 'cell', 'intérieur']
      },
      {
        slug: '69-cow-clone-on-write',
        titre: 'Optimisation Mémoire avec Cow',
        sousTitre: "Clone-on-write, 'a + B",
        duree: '12 min',
        difficulte: 'Expert',
        resume:
          "Emprunter quand c'est possible, cloner seulement si l'on doit modifier : Cow est le type des API qui ne paient pas pour ce qu'elles n'utilisent pas.",
        tags: ['cow', 'clone', 'optimisation']
      },
      {
        slug: '70-epreuve-ast-graphe',
        titre: 'Épreuve du Tome VII',
        sousTitre: "Construction d'un AST & graphe en mémoire",
        duree: '65 min',
        difficulte: 'Maîtrise',
        resume:
          "Bâtir l'arbre syntaxique d'une mini-expression arithmétique, le parcourir, puis représenter un graphe avec Rc, Weak et RefCell sans jamais fuir.",
        tags: ['projet', 'ast', 'graphe']
      }
    ]
  },
  {
    romain: 'VIII',
    titre: 'Concurrence & Parallélisme Sans Peur',
    sousTitre: 'plusieurs fils, aucune course',
    description:
      "Les data races sont un problème de types, pas de chance. Threads, canaux, Mutex, Arc, atomiques : chaque outil est présenté avec le raisonnement mémoire qu'il impose, jusqu'au parallélisme de données avec Rayon.",
    lecons: [
      {
        slug: '71-threads-os',
        titre: 'Processus vs Threads OS',
        sousTitre: 'spawn & join',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Ce qu'un thread partage avec ses frères, et ce qu'il ne partage pas. Lancer, attendre, et comprendre pourquoi l'ordre d'affichage n'est jamais garanti.",
        tags: ['thread', 'processus', 'os']
      },
      {
        slug: '72-move-threads',
        titre: 'Capturer des Données avec move',
        sousTitre: 'Propriété transférée entre threads',
        duree: '12 min',
        difficulte: 'Avancé',
        resume:
          "Une closure envoyée à un thread ne peut pas emprunter la pile de son créateur. move transfère, et le compilateur vérifie que le type transféré est sûr.",
        tags: ['move', 'thread', 'capture']
      },
      {
        slug: '73-canaux-mpsc',
        titre: 'Passage de Messages par Canaux',
        sousTitre: 'std::sync::mpsc',
        duree: '13 min',
        difficulte: 'Avancé',
        resume:
          "Partager la mémoire en la communiquant : un émetteur, un récepteur, et la fin de flux comme signal de terminaison. Le modèle le plus simple pour éviter les verrous.",
        tags: ['mpsc', 'canal', 'messages']
      },
      {
        slug: '74-mutex-deadlocks',
        titre: 'Exclusion Mutuelle avec Mutex<T>',
        sousTitre: 'Verrous & prévention des deadlocks',
        duree: '14 min',
        difficulte: 'Avancé',
        resume:
          "Un Mutex ne protège pas une variable : il protège l'accès par un contrat. Le MutexGuard libère à la sortie de portée — et l'ordre d'acquisition décide des interblocages.",
        tags: ['mutex', 'deadlock', 'garde']
      },
      {
        slug: '75-arc-partage',
        titre: 'Partage Multi-Thread avec Arc<T>',
        sousTitre: 'Atomic reference counting',
        duree: '13 min',
        difficulte: 'Avancé',
        resume:
          "Rc n'est pas Send : son compteur n'est pas atomique. Arc ajoute les barrières mémoire nécessaires, et un peu de coût, pour partager entre threads.",
        tags: ['arc', 'atomique', 'partage']
      },
      {
        slug: '76-rwlock-barrier',
        titre: 'Lectures Concurrentes avec RwLock<T>',
        sousTitre: 'RwLock & Barrier',
        duree: '12 min',
        difficulte: 'Expert',
        resume:
          "Beaucoup de lecteurs, un seul écrivain : RwLock exprime cette politique. Et Barrier synchronise des phases entières entre threads.",
        tags: ['rwlock', 'barrier', 'lecteurs']
      },
      {
        slug: '77-send-sync',
        titre: 'Les Traits Marqueurs Send et Sync',
        sousTitre: 'Sécurité prouvée par les types',
        duree: '14 min',
        difficulte: 'Expert',
        resume:
          "Send autorise le transfert, Sync autorise le partage par référence. Ce sont des traits marqueurs, et pourtant ils portent toute la sûreté concurrente de Rust.",
        tags: ['send', 'sync', 'marqueurs']
      },
      {
        slug: '78-atomiques-ordering',
        titre: 'Variables Atomiques & Ordering',
        sousTitre: 'AtomicUsize, AtomicBool, mémoire',
        duree: '15 min',
        difficulte: 'Expert',
        resume:
          "Relaxed, Acquire, Release, SeqCst : quatre niveaux de garantie qui décident quelles écritures deviennent visibles. Le sujet le plus subtil du langage, expliqué par l'exemple.",
        tags: ['atomique', 'ordering', 'mémoire']
      },
      {
        slug: '79-rayon-parallelisme',
        titre: 'Parallélisme de Données avec Rayon',
        sousTitre: 'Itérateurs parallèles',
        duree: '13 min',
        difficulte: 'Expert',
        resume:
          "Remplacer iter() par par_iter() et obtenir du multithread correct : Rayon exploite les garanties de Rust pour découper le travail sans course possible.",
        tags: ['rayon', 'parallèle', 'itérateur']
      },
      {
        slug: '80-epreuve-crawler-logs',
        titre: 'Épreuve du Tome VIII',
        sousTitre: 'Crawler & analyseur de logs parallèle',
        duree: '70 min',
        difficulte: 'Maîtrise',
        resume:
          "Un pipeline complet : plusieurs producteurs, un pool de consommateurs, des compteurs partagés et un rapport final — sans une seule data race.",
        tags: ['projet', 'concurrence', 'logs']
      }
    ]
  },
  {
    romain: 'IX',
    titre: 'Programmation Asynchrone, Réseau & Systèmes',
    sousTitre: "l'attente sans blocage",
    description:
      "Un Future n'est pas un thread : c'est une machine à états que l'on fait avancer. Du concept de Poll jusqu'à un serveur HTTP/1.1 écrit à la main, ce tome relie l'asynchrone, les entrées/sorties et le réseau.",
    lecons: [
      {
        slug: '81-modele-mental-async',
        titre: "Modèle Mental de l'Async",
        sousTitre: 'Machines à états, Future & Poll',
        duree: '15 min',
        difficulte: 'Expert',
        resume:
          "Ce que le compilateur fabrique réellement à partir d'une fonction async : un état, une reprise, et un réveil par un Waker. Aucun thread caché.",
        tags: ['async', 'future', 'poll']
      },
      {
        slug: '82-async-await-tokio',
        titre: 'async / .await & Executor',
        sousTitre: 'Tokio en pratique',
        duree: '14 min',
        difficulte: 'Expert',
        resume:
          "Écrire une fonction async, l'attendre, et comprendre qui la fait avancer. Runtime mono-thread ou multi-thread : le choix n'est pas anodin.",
        tags: ['tokio', 'await', 'runtime']
      },
      {
        slug: '83-taches-join-select',
        titre: 'Tâches Asynchrones',
        sousTitre: 'tokio::spawn, join! et select!',
        duree: '14 min',
        difficulte: 'Expert',
        resume:
          "Concurrence asynchrone : lancer des tâches indépendantes, attendre qu'elles se terminent toutes, ou réagir à celle qui répond la première.",
        tags: ['spawn', 'join', 'select']
      },
      {
        slug: '84-timeouts-annulation-canaux',
        titre: 'Timeouts, Annulation & Canaux Asynchrones',
        sousTitre: 'mpsc, broadcast, cancellation',
        duree: '14 min',
        difficulte: 'Maîtrise',
        resume:
          "Une opération réseau peut ne jamais répondre. Annuler proprement, expirer après un délai, et propager la terminaison sans laisser de tâche orpheline.",
        tags: ['timeout', 'annulation', 'broadcast']
      },
      {
        slug: '85-io-buffers',
        titre: 'Entrées/Sorties Système & Buffers',
        sousTitre: 'File, BufReader, BufWriter',
        duree: '13 min',
        difficulte: 'Expert',
        resume:
          "Un appel système par octet coûte des ordres de grandeur. Comprendre le buffering, les Read/Write partiels, et pourquoi flush existe.",
        tags: ['io', 'buffer', 'file']
      },
      {
        slug: '86-tcp-sockets',
        titre: 'Programmation Réseau Bas Niveau',
        sousTitre: 'TcpListener & TcpStream',
        duree: '15 min',
        difficulte: 'Expert',
        resume:
          "Accepter une connexion, lire un flux d'octets, répondre. Découvrir que TCP ne préserve aucune frontière de message — un byte stream, rien de plus.",
        tags: ['tcp', 'socket', 'réseau']
      },
      {
        slug: '87-udp-framing',
        titre: 'Protocoles Datagrames & Framing',
        sousTitre: 'UdpSocket et limites de message',
        duree: '13 min',
        difficulte: 'Expert',
        resume:
          "UDP conserve les datagrammes mais ne garantit rien. Construire un protocole applicatif : en-tête, longueur, numéro de séquence, et découpage correct.",
        tags: ['udp', 'framing', 'protocole']
      },
      {
        slug: '88-serde-serialisation',
        titre: 'Sérialisation Haute Performance',
        sousTitre: 'JSON, TOML & Bincode avec Serde',
        duree: '14 min',
        difficulte: 'Expert',
        resume:
          "Une seule définition de type, plusieurs formats. Attributs serde, compatibilité ascendante, et coût réel de la désérialisation zéro-copie.",
        tags: ['serde', 'json', 'bincode']
      },
      {
        slug: '89-serveur-http-maison',
        titre: 'Construire un Mini-Serveur HTTP/1.1',
        sousTitre: 'De la requête brute à la réponse',
        duree: '18 min',
        difficulte: 'Maîtrise',
        resume:
          "Lire une ligne de requête, des en-têtes, un corps ; produire une réponse valide. Sans framework, pour comprendre ce que les frameworks cachent.",
        tags: ['http', 'serveur', 'protocole']
      },
      {
        slug: '90-epreuve-chat-tcp',
        titre: 'Épreuve du Tome IX',
        sousTitre: 'Serveur de chat TCP asynchrone multi-clients',
        duree: '75 min',
        difficulte: 'Maîtrise',
        resume:
          "Un vrai serveur : acceptation des connexions, diffusion des messages, déconnexions propres et diffusion sélective, en asynchrone.",
        tags: ['projet', 'chat', 'async']
      }
    ]
  },
  {
    romain: 'X',
    titre: 'Bas Niveau, Unsafe, Macros & Maîtrise',
    sousTitre: 'descendre sous le langage',
    description:
      "Macros déclaratives et procédurales, unsafe, pointeurs bruts, FFI, no_std, benchmarking : le tome où l'on quitte les garde-fous pour comprendre ce qu'ils protègent. Puis le chef-d'œuvre : une machine virtuelle.",
    lecons: [
      {
        slug: '91-macros-declaratives',
        titre: 'Macros Déclaratives',
        sousTitre: 'macro_rules!',
        duree: '14 min',
        difficulte: 'Expert',
        resume:
          "Une macro n'est pas une fonction : elle manipule de la syntaxe et se développe avant la compilation. Motifs, répétitions et hygiène des identifiants.",
        tags: ['macro', 'macros_rules', 'syntaxe']
      },
      {
        slug: '92-macros-procedurales',
        titre: 'Macros Procédurales',
        sousTitre: 'syn, quote & génération de code',
        duree: '18 min',
        difficulte: 'Maîtrise',
        resume:
          "Écrire une macro dérivée qui lit un AST Rust et produit du code : la mécanique derrière #[derive(...)] et les attributs personnalisés.",
        tags: ['proc macro', 'syn', 'quote']
      },
      {
        slug: '93-cinq-superpouvoirs-unsafe',
        titre: 'Les 5 Superpouvoirs d’unsafe',
        sousTitre: 'Ce que le compilateur ne vérifie plus',
        duree: '15 min',
        difficulte: 'Maîtrise',
        resume:
          "Déréférencer un pointeur brut, appeler une fonction unsafe, accéder à un static mutable, implémenter un trait unsafe, modifier un champ d'union. Cinq pouvoirs, cinq responsabilités.",
        tags: ['unsafe', 'invariants', 'responsabilité']
      },
      {
        slug: '94-pointeurs-bruts-repr-c',
        titre: 'Pointeurs Bruts & Alignement',
        sousTitre: '*const T, *mut T et #[repr(C)]',
        duree: '16 min',
        difficulte: 'Maîtrise',
        resume:
          "Un pointeur brut ne porte aucune garantie : ni validité, ni alignement, ni durée de vie. Apprendre à les manipuler sans jamais mentir au compilateur.",
        tags: ['pointeur brut', 'alignement', 'repr']
      },
      {
        slug: '95-ffi-c',
        titre: 'Interopérabilité FFI',
        sousTitre: 'Appeler une bibliothèque C depuis Rust',
        duree: '17 min',
        difficulte: 'Maîtrise',
        resume:
          "extern \"C\", types compatibles, chaînes C, gestion des erreurs à la frontière. Là où deux modèles mémoire se rencontrent, tout doit être explicite.",
        tags: ['ffi', 'c', 'extern']
      },
      {
        slug: '96-wasm-bindgen',
        titre: 'Exporter du Rust vers C & WebAssembly',
        sousTitre: 'wasm-bindgen en pratique',
        duree: '16 min',
        difficulte: 'Maîtrise',
        resume:
          "Le pont qui fait tourner ce site : types exportés, passage de chaînes, sérialisation JSON, et contraintes d'un bac à sable sans système.",
        tags: ['wasm', 'wasm-bindgen', 'web']
      },
      {
        slug: '97-no-std-embarque',
        titre: 'Programmation Embarquée & Sans OS',
        sousTitre: '#![no_std]',
        duree: '18 min',
        difficulte: 'Maîtrise',
        resume:
          "Sans allocateur, sans système, sans panique possible : écrire pour un microcontrôleur oblige à repenser chaque allocation et chaque erreur.",
        tags: ['no_std', 'embarqué', 'mcu']
      },
      {
        slug: '98-benchmarking-flamegraph',
        titre: 'Benchmarking & Optimisation Cache',
        sousTitre: 'criterion, flamegraphs, localité',
        duree: '16 min',
        difficulte: 'Maîtrise',
        resume:
          "Mesurer avant d'optimiser : micro-benchmarks fiables, profils de pile, et l'effet des lignesde cache sur du code pourtant « optimal ».",
        tags: ['benchmark', 'profilage', 'cache']
      },
      {
        slug: '99-design-patterns-idiomatiques',
        titre: 'Design Patterns Idiomatiques',
        sousTitre: 'Typestate, Builder, Visitor',
        duree: '15 min',
        difficulte: 'Maîtrise',
        resume:
          "Les patrons du Gang of Four traduits en types Rust : builder par typestate, visiteur sans héritage, et quand le compilateur remplace un pattern.",
        tags: ['patterns', 'typestate', 'builder']
      },
      {
        slug: '100-chef-doeuvre-machine-virtuelle',
        titre: 'Chef-d’Œuvre Final',
        sousTitre: 'Machine virtuelle & interpréteur de bytecode',
        duree: '120 min',
        difficulte: 'Maîtrise',
        resume:
          "Le projet qui rassemble tout : une pile d'exécution, un jeu d'instructions, un compilateur d'expression en bytecode et un interpréteur testé.",
        tags: ['projet final', 'vm', 'interpréteur']
      }
    ]
  }
];

/** Construit l'index complet : tomes + leçons numérotées de 1 à 100. */
function construire(): { tomes: TomeMeta[]; lecons: LeconMeta[] } {
  const tomes: TomeMeta[] = [];
  const lecons: LeconMeta[] = [];
  GRAINES.forEach((graine, indexTome) => {
    const numeroTome = indexTome + 1;
    const leconsTome: LeconMeta[] = graine.lecons.map((graineLecon, indexLecon) => {
      const numeroDansTome = indexLecon + 1;
      const numero = indexTome * 10 + numeroDansTome;
      const lecon: LeconMeta = {
        slug: graineLecon.slug,
        numero,
        tome: numeroTome,
        tomeRomain: graine.romain,
        tomeTitre: graine.titre,
        numeroDansTome,
        titre: graineLecon.titre,
        sousTitre: graineLecon.sousTitre,
        duree: graineLecon.duree,
        difficulte: graineLecon.difficulte,
        resume: graineLecon.resume,
        tags: graineLecon.tags,
        epreuve: numeroDansTome === 10
      };
      lecons.push(lecon);
      return lecon;
    });
    tomes.push({
      numero: numeroTome,
      romain: graine.romain,
      titre: graine.titre,
      sousTitre: graine.sousTitre,
      description: graine.description,
      lecons: leconsTome
    });
  });
  return { tomes, lecons };
}

const index = construire();

/** Les dix tomes, dans l'ordre. */
export const TOMES: TomeMeta[] = index.tomes;

/** Les cent leçons, numérotées de 1 à 100. */
export const LECONS: LeconMeta[] = index.lecons;

/** Nombre total de leçons du cursus. */
export const TOTAL_LECONS = LECONS.length;

/** Retrouve une leçon par son slug. */
export function trouverLecon(slug: string): LeconMeta | null {
  return LECONS.find((lecon) => lecon.slug === slug) ?? null;
}

/** Retrouve un tome par son numéro (1 à 10). */
export function trouverTome(numero: number): TomeMeta | null {
  return TOMES.find((tome) => tome.numero === numero) ?? null;
}

/** Leçon précédente et suivante dans l'ordre du cursus. */
export function voisins(slug: string): { precedente: LeconMeta | null; suivante: LeconMeta | null } {
  const indexLecon = LECONS.findIndex((lecon) => lecon.slug === slug);
  return {
    precedente: indexLecon > 0 ? LECONS[indexLecon - 1] : null,
    suivante: indexLecon >= 0 && indexLecon < LECONS.length - 1 ? LECONS[indexLecon + 1] : null
  };
}

/**
 * Recherche instantanée : titre, sous-titre, résumé, thème, tome, numéro.
 * Insensible à la casse et aux accents.
 */
export function rechercherLecons(requete: string): LeconMeta[] {
  const terme = normaliser(requete);
  if (terme.length === 0) return LECONS;
  return LECONS.filter((lecon) => {
    const champs = [
      lecon.titre,
      lecon.sousTitre,
      lecon.resume,
      lecon.tomeTitre,
      lecon.difficulte,
      lecon.tags.join(' '),
      `lecon ${lecon.numero}`,
      `vol ${lecon.tomeRomain}`,
      `tome ${lecon.tome}`
    ].join(' ');
    return normaliser(champs).includes(terme);
  });
}

/** Minuscules sans diacritiques, pour comparer confortablement. */
export function normaliser(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}
