// Module : 04-narrative-decks.js
// Domaine : Cartes de décision, dépêches urgentes, crises mondiales, doctrines & moteur Anti-Cheat FNV-64

const DECISION_CARDS = [
{
cat: 'Souveraineté & Prestige',
title: 'Protocole du Sacre et des Grandes Cérémonies',
body: 'La Chancellerie propose de rénover le cérémonial officiel de {COUNTRY} afin d’affirmer la continuité historique de l’État face aux puissances étrangères.',
choices: [
{ text: 'Organiser une cérémonie solennelle ouverte au peuple dans la capitale', fx: { pop: 6, bud: -4, pib: 1 }, sp: { US: 2, CN: 2 }, softDelta: 3 },
{ text: 'Privilégier un protocole sobre réservé aux grands corps de l’État', fx: { bud: 3, pop: -1, arm: 2 } },
{ text: 'Transformer l’événement en sommet culturel et diplomatique diffusé dans le monde', fx: { pop: 3, pib: 3, bud: -3 }, allyBoost: true, softDelta: 5 }
]
},
{
cat: 'Territoires & Provinces',
title: 'Statut des régions intégrées et provinces historiques',
body: 'Les gouverneurs régionaux de {COUNTRY} réclament une révision de la charte territoriale pour concilier unité impériale et dynamisme local.',
choices: [
{ text: 'Accorder des chartes d’autonomie fiscale aux provinces historiques', fx: { pop: 5, pib: 4, bud: -3 }, parlDelta: 3 },
{ text: 'Renforcer la centralisation administrative autour de la capitale', fx: { arm: 4, bud: 4, pop: -3 }, parlDelta: -2 },
{ text: 'Créer des contrats de co-investissement régionaux axés sur les infrastructures', fx: { pib: 5, pouv: 2, bud: -4 }, domainHint: 'Territoires' }
]
},
{
cat: 'Patrimoine & Puissance',
title: 'Fonds souverain du patrimoine et mécénat d’État',
body: 'Les excédents de la liste nationale permettent de financer un grand programme de rayonnement ou une commande stratégique pour la défense.',
choices: [
{ text: 'Créer une fondation culturelle internationale au nom de la nation', fx: { pop: 4, pib: 3, bud: -4 }, allyBoost: true, softDelta: 5 },
{ text: 'Réaffecter ces crédits vers la modernisation de la flotte nationale', fx: { arm: 6, bud: -3, pop: -1 } },
{ text: 'Allouer ces excédents au désendettement et aux bourses de recherche', fx: { bud: 2, pib: 2 }, debtDelta: -3.5, rndDiscount: { pct: 12, turns: 4 } }
]
},
{
cat: 'Diplomatie Dynastique',
title: 'Sommet des Maisons Souveraines et Chancelleries',
body: 'Plusieurs capitales étrangères invitent {COUNTRY} à présider un congrès extraordinaire consacré à l’équilibre des frontières et au commerce maritime.',
choices: [
{ text: 'Présider le congrès et proposer un traité de stabilité multilatéral', fx: { pop: 3, pib: 4, bud: -2 }, allyBoost: true, defconDelta: -3 },
{ text: 'Affirmer l’indépendance absolue de la diplomatie souveraine', fx: { arm: 4, pop: 2, pib: -1 } },
{ text: 'Profiter du sommet pour négocier un corridor douanier privilégié', fx: { pib: 5, bud: 3, pouv: 2 }, domainHint: 'Commerce' }
]
},
{
cat: 'Économie & Énergie',
title: 'Plan de réindustrialisation stratégique',
body: 'Les grands groupes industriels de {COUNTRY} réclament des aides publiques massives pour relocaliser les usines critiques sur le territoire national.',
choices: [
{ text: 'Lancer un grand emprunt industriel national', fx: { pib: 6, bud: -7, pop: 3, arm: 2 }, sp: { US: 2, CN: -3 } },
{ text: 'Alléger les cotisations des entreprises exportatrices', fx: { pib: 5, bud: -4, pouv: -3 } },
{ text: 'Maintenir la rigueur budgétaire et cibler l’innovation', fx: { bud: 5, pib: 1, pop: -2 } }
]
},
{
cat: 'Énergie & Climat',
title: 'Choc sur les marchés gaziers et électriques',
body: 'La flambée hivernale des cours énergétiques menace à la fois les factures des ménages et la compétitivité des usines de {COUNTRY}.',
choices: [
{ text: 'Instaurer un bouclier tarifaire financé par l’État', fx: { pouv: 7, pop: 5, bud: -8 } },
{ text: 'Laisser les prix s’ajuster et taxer les superprofits', fx: { bud: 5, pouv: -4, pib: -3, pop: 2 } },
{ text: 'Accélérer les contrats d’approvisionnement hors Europe', fx: { pib: 4, bud: -3, pouv: 2 }, sp: { US: 3, RU: -2 } }
]
},
{
cat: 'Industrie & Souveraineté',
title: 'Filière nationale de semi-conducteurs',
body: 'Les constructeurs automobiles et d’armement dépendent encore des fonderies asiatiques. Un consortium propose une gigafactory près de {CAPITAL}.',
choices: [
{ text: 'Financer l’usine avec capitaux publics et européens', fx: { pib: 6, arm: 4, bud: -6 }, sp: { CN: -4, US: 3 } },
{ text: 'Nouer un partenariat technologique avec Pékin', fx: { pib: 5, bud: -2 }, sp: { CN: 8, US: -7 } },
{ text: 'Privilégier l’importation libre à bas coût', fx: { pouv: 3, pib: 1, arm: -3 } }
]
},
{
cat: 'Énergie Nucléaire',
title: 'Relance du programme nucléaire civil',
body: 'Le débat fait rage autour de la construction de nouveaux réacteurs modulaires pour garantir une électricité pilotable à {COUNTRY}.',
choices: [
{ text: 'Engager la construction de six réacteurs de nouvelle génération', fx: { pib: 5, bud: -7, arm: 2, pop: -2 } },
{ text: 'Basculer l’investissement vers l’éolien et le solaire', fx: { pop: 4, bud: -4, pib: 2 } },
{ text: 'Prolonger le parc existant sans nouvel engagement lourd', fx: { bud: 4, pib: 1, pouv: -1 } }
]
},
{
cat: 'Finances Publiques',
title: 'Pression des agences de notation sur la dette',
body: 'La charge de la dette souveraine s’alourdit et les créanciers exigent un signal clair de redressement des comptes publics.',
choices: [
{ text: 'Appliquer un gel des dépenses ministérielles non régaliennes', fx: { bud: 8, pop: -6, pouv: -4 } },
{ text: 'Instaurer une contribution exceptionnelle sur les hauts patrimoines', fx: { bud: 6, pop: 4, pib: -3 } },
{ text: 'Assumer la relance par le déficit pour soutenir l’activité', fx: { pib: 5, pouv: 4, bud: -8 } }
]
},
{
cat: 'Commerce International',
title: 'Dumping commercial sur les véhicules électriques',
body: 'Des importations subventionnées menacent de submerger le marché intérieur. L’industrie demande une riposte douanière immédiate.',
choices: [
{ text: 'Ériger des droits de douane protecteurs aux frontières', fx: { pib: 4, pop: 3, pouv: -4 }, sp: { CN: -7, US: 4 } },
{ text: 'Subventionner les acheteurs nationaux sans fermer le marché', fx: { pouv: 5, bud: -6, pib: 2 } },
{ text: 'Défendre le libre-échange intégral pour préserver les prix', fx: { pouv: 4, pib: -3, pop: -3 }, sp: { CN: 5 } }
]
},
{
cat: 'Agriculture',
title: 'Colère du monde agricole aux portes de {CAPITAL}',
body: 'Des convois de tracteurs bloquent les axes majeurs pour protester contre les normes environnementales et la concurrence étrangère.',
choices: [
{ text: 'Débloquer un fonds d’urgence et suspendre les normes contestées', fx: { pop: 6, bud: -6, pouv: 3 } },
{ text: 'Maintenir la transition écologique tout en encadrant les marges', fx: { pouv: 3, pop: -4, pib: 2 } },
{ text: 'Dégager les axes routiers par la force publique', fx: { pop: -7, arm: 2, bud: 2 } }
]
},
{
cat: 'Infrastructure',
title: 'Modernisation du réseau ferroviaire à grande vitesse',
body: 'Les régions périphériques réclament de nouvelles lignes fret et voyageurs pour désenclaver les bassins industriels.',
choices: [
{ text: 'Lancer un grand chantier ferroviaire public', fx: { pib: 5, pop: 4, bud: -7 } },
{ text: 'Ouvrir les lignes à des concessions privées', fx: { bud: 3, pib: 4, pop: -3, pouv: -2 } }
]
},
{
cat: 'Finance & Banques',
title: 'Fragilité d’une grande banque systémique',
body: 'Une institution financière majeure de {COUNTRY} révèle des pertes importantes sur l’immobilier commercial.',
choices: [
{ text: 'Nationaliser temporairement l’établissement pour protéger les épargnants', fx: { pouv: 4, pib: 3, bud: -8, pop: 2 } },
{ text: 'Imposer un renflouement interne par les créanciers privés', fx: { bud: 3, pib: -4, pop: 3 } }
]
},
{
cat: 'Numérique & IA',
title: 'Souveraineté des centres de données et IA',
body: 'Les géants américains proposent d’installer des infrastructures de calcul massives si les règles fiscales sont assouplies.',
choices: [
{ text: 'Accorder des avantages fiscaux pour capter les investissements', fx: { pib: 6, bud: -3, pop: -2 }, sp: { US: 6 } },
{ text: 'Créer un champion public européen sous régulation stricte', fx: { pib: 3, bud: -5, pop: 3 }, sp: { US: -3 } }
]
},
{
cat: 'Logistique Maritime',
title: 'Prise de participation étrangère dans un port majeur',
body: 'Un consortium lié à Pékin souhaite acquérir le contrôle d’un terminal stratégique à conteneurs.',
choices: [
{ text: 'Opposer un veto de sécurité nationale', fx: { arm: 3, pop: 3, pib: -2 }, sp: { CN: -7, US: 5 } },
{ text: 'Autoriser l’investissement sous contrôle douanier renforcé', fx: { bud: 5, pib: 4, pop: -3 }, sp: { CN: 6, US: -5 } }
]
},
{
cat: 'Immobilier',
title: 'Pénurie de logements dans les métropoles',
body: 'Les loyers explosent autour de {CAPITAL}, freinant la mobilité des travailleurs et alimentant la colère sociale.',
choices: [
{ text: 'Plafonner strictement les loyers et taxer les logements vacants', fx: { pouv: 6, pop: 5, pib: -3 } },
{ text: 'Déréguler les permis de construire et stimuler la promotion privée', fx: { pib: 5, bud: 2, pop: -3 } }
]
},
{
cat: 'Fiscalité',
title: 'Taxation des multinationales du numérique',
body: 'Le Parlement examine une taxe nationale sur le chiffre d’affaires des plateformes technologiques étrangères.',
choices: [
{ text: 'Promulguer la taxe immédiatement', fx: { bud: 6, pop: 4, pib: -2 }, sp: { US: -6 } },
{ text: 'Négocier un compromis multilatéral pour éviter des représailles', fx: { pib: 2, bud: 1 }, sp: { US: 3 } }
]
},
{
cat: 'Matières Premières',
title: 'Exploitation de gisements de lithium nationaux',
body: 'Des réserves stratégiques ont été confirmées en province, mais les riverains redoutent l’impact environnemental.',
choices: [
{ text: 'Autoriser l’extraction sous label souverain', fx: { pib: 6, arm: 3, bud: 3, pop: -5 } },
{ text: 'Geler le projet pour préserver les nappes phréatiques', fx: { pop: 4, pib: -3, arm: -2 } }
]
},
{
cat: 'Protection Sociale',
title: 'Réforme du financement des retraites',
body: 'Le déficit des caisses vieillesse se creuse rapidement. Les syndicats appellent à la mobilisation nationale contre tout recul de l’âge légal.',
choices: [
{ text: 'Reculer l’âge de départ pour équilibrer les comptes', fx: { bud: 7, pib: 3, pop: -8, pouv: -3 } },
{ text: 'Augmenter les cotisations patronales et préserver l’âge actuel', fx: { pop: 6, pouv: 3, pib: -4, bud: -3 } },
{ text: 'Instaurer une part de capitalisation volontaire', fx: { bud: 3, pib: 3, pop: -3 } }
]
},
{
cat: 'Pouvoir d’achat',
title: 'Revalorisation du salaire minimum national',
body: 'Face à la hausse des prix alimentaires, les confédérations syndicales exigent un coup de pouce immédiat.',
choices: [
{ text: 'Décréter une hausse significative du salaire plancher', fx: { pouv: 8, pop: 6, pib: -3, bud: -4 } },
{ text: 'Verser une prime défiscalisée ciblée sur les bas salaires', fx: { pouv: 4, pop: 3, bud: -4 } },
{ text: 'Privilégier la modération salariale pour préserver l’emploi', fx: { pib: 4, bud: 2, pop: -6, pouv: -4 } }
]
},
{
cat: 'Transports & Grève',
title: 'Grève illimitée dans les chemins de fer et ports',
body: 'Le pays tourne au ralenti depuis quatre jours. Les chaînes logistiques commencent à rompre.',
choices: [
{ text: 'Ouvrir des négociations et céder sur l’essentiel des primes', fx: { pop: 5, pouv: 3, bud: -6 } },
{ text: 'Réquisitionner les personnels indispensables par décret', fx: { pib: 3, arm: 2, pop: -7 } },
{ text: 'Attendre l’essoufflement du mouvement sans céder', fx: { bud: 2, pib: -4, pop: -4 } }
]
},
{
cat: 'Santé Publique',
title: 'Saturation des hôpitaux publics',
body: 'Les services d’urgence alertent sur une pénurie critique de soignants et de lits en médecine interne.',
choices: [
{ text: 'Engager un plan massif d’embauches et de revalorisation', fx: { pop: 7, pouv: 3, bud: -8 } },
{ text: 'Déléguer une partie des actes aux cliniques privées', fx: { bud: -2, pib: 2, pop: -3, pouv: -2 } }
]
},
{
cat: 'Consommation',
title: 'Flambée du panier alimentaire de base',
body: 'La grande distribution et les industriels se renvoient la responsabilité de la hausse des prix en rayon.',
choices: [
{ text: 'Imposer un plafonnement des marges sur les produits essentiels', fx: { pouv: 7, pop: 5, pib: -3 } },
{ text: 'Créer un chèque alimentaire ciblé financé par l’État', fx: { pouv: 5, pop: 4, bud: -5 } },
{ text: 'Lancer une enquête concurrentielle sans intervention directe', fx: { bud: 1, pop: -4, pouv: -3 } }
]
},
{
cat: 'Travail & Productivité',
title: 'Expérimentation de la semaine de quatre jours',
body: 'Plusieurs branches de services demandent un cadre légal assoupli pour réduire le temps de travail hebdomadaire.',
choices: [
{ text: 'Généraliser le dispositif avec incitations publiques', fx: { pop: 6, pouv: 2, pib: -4, bud: -4 } },
{ text: 'Laisser chaque entreprise négocier sans contrainte légale', fx: { pib: 3, pop: 1 } }
]
},
{
cat: 'Jeunesse & Éducation',
title: 'Crise de l’enseignement supérieur et bourses',
body: 'Les universités peinent à financer leurs campus et la précarité étudiante s’aggrave dans {CAPITAL}.',
choices: [
{ text: 'Augmenter les bourses et la gratuité des repas universitaires', fx: { pop: 5, pouv: 4, bud: -5 } },
{ text: 'Relever les droits d’inscription pour autofinancer les campus', fx: { bud: 5, pib: 2, pop: -6, pouv: -3 } }
]
},
{
cat: 'Emploi & Industrie',
title: 'Fermeture annoncée d’un grand site sidérurgique',
body: 'Trois mille emplois directs sont menacés dans une région ouvrière déjà fragilisée.',
choices: [
{ text: 'Nationaliser le site et garantir les emplois', fx: { pop: 6, pouv: 3, bud: -7, pib: -2 } },
{ text: 'Financer un plan de reconversion vers les métiers verts', fx: { pib: 3, bud: -4, pop: 1 } },
{ text: 'Laisser le plan social s’appliquer selon les règles du marché', fx: { bud: 2, pib: 1, pop: -7, pouv: -3 } }
]
},
{
cat: 'Déserts Médicaux',
title: 'Accès aux soins dans les zones rurales',
body: 'Des centaines de communes n’ont plus de médecin généraliste à moins de trente minutes.',
choices: [
{ text: 'Rendre obligatoire une installation temporaire des jeunes diplômés', fx: { pop: 5, bud: -2, pib: -1 } },
{ text: 'Créer des primes fiscales attractives pour les praticiens ruraux', fx: { pop: 4, bud: -5, pouv: 2 } }
]
},
{
cat: 'Famille & Démographie',
title: 'Baisse historique de la natalité',
body: 'Les démographes prédisent un vieillissement accéléré pesant sur la croissance future de {COUNTRY}.',
choices: [
{ text: 'Doubler les aides à la garde d’enfants et congés parentaux', fx: { pop: 6, pouv: 4, bud: -6 } },
{ text: 'Ouvrir une immigration professionnelle ciblée pour les métiers en tension', fx: { pib: 5, bud: 2, pop: -4 } }
]
},
{
cat: 'Formation',
title: 'Pénurie de techniciens qualifiés',
body: 'Les entreprises industrielles déclarent ne pas pouvoir honorer leurs carnets de commandes faute de main-d’œuvre formée.',
choices: [
{ text: 'Investir massivement dans l’apprentissage et les lycées techniques', fx: { pib: 5, pouv: 3, bud: -5 } },
{ text: 'Réduire la durée d’indemnisation du chômage pour accélérer les reprises', fx: { bud: 5, pib: 3, pop: -6, pouv: -3 } }
]
},
{
cat: 'Fiscalité Sociale',
title: 'Suppression ou maintien des droits de succession',
body: 'La majorité est divisée sur l’allègement massif des taxes sur la transmission patrimoniale.',
choices: [
{ text: 'Alléger fortement les droits de transmission familiale', fx: { pouv: 4, pop: 3, bud: -5 } },
{ text: 'Alourdir la fiscalité des très grands héritages pour financer l’école', fx: { bud: 5, pop: 2, pib: -2 } }
]
},
{
cat: 'Défense Nationale',
title: 'Loi de programmation militaire pluriannuelle',
body: 'L’état-major alerte sur la nécessité de porter les stocks de munitions et les brigades mécanisées aux standards de haute intensité.',
choices: [
{ text: 'Engager un réarmement massif et prioritaire', fx: { arm: 10, bud: -8, pib: 2, pop: -2 } },
{ text: 'Moderniser de manière ciblée sans alourdir la dette', fx: { arm: 4, bud: -3 } },
{ text: 'Rediriger ces crédits vers les services civils', fx: { arm: -6, bud: 5, pop: 4, pouv: 2 } }
]
},
{
cat: 'Armée & Jeunesse',
title: 'Rétablissement d’un service militaire national',
body: 'Face aux tensions continentales, plusieurs ministres proposent d’instaurer une conscription de six mois.',
choices: [
{ text: 'Instaurer un service militaire obligatoire pour toute une classe d’âge', fx: { arm: 8, bud: -6, pop: -5, pib: -2 } },
{ text: 'Renforcer uniquement la réserve opérationnelle volontaire', fx: { arm: 4, bud: -2, pop: 2 } }
]
},
{
cat: 'Aéronautique',
title: 'Commande d’escadrons de chasse de nouvelle génération',
body: 'Deux options s’offrent au ministère de la Défense : produire un appareil européen coûteux ou acheter sur étagère aux États-Unis.',
choices: [
{ text: 'Financer la filière souveraine européenne', fx: { arm: 7, pib: 5, bud: -7 }, sp: { US: -4 } },
{ text: 'Acheter les chasseurs américains immédiatement disponibles', fx: { arm: 8, bud: -5, pib: -2 }, sp: { US: 8 } }
]
},
{
cat: 'Cyberdéfense',
title: 'Commandement cyber et protection des réseaux',
body: 'Les infrastructures hospitalières et énergétiques subissent des intrusions quotidiennes de groupes hostiles.',
choices: [
{ text: 'Créer un commandement cyber offensif et doubler les effectifs', fx: { arm: 6, bud: -4, pib: 2 }, sp: { RU: -3 } },
{ text: 'Confier la sécurisation à des prestataires privés', fx: { arm: 2, pib: 2, bud: -2 } }
]
},
{
cat: 'Espace & Renseignement',
title: 'Constellation de satellites militaires de reconnaissance',
body: 'Les généraux réclament une capacité autonome d’observation optique et radar en orbite basse.',
choices: [
{ text: 'Lancer le programme spatial militaire souverain', fx: { arm: 7, pib: 4, bud: -6 } },
{ text: 'Partager les renseignements satellitaires avec nos alliés', fx: { arm: 3, bud: -1 }, sp: { US: 3 } }
]
},
{
cat: 'Condition Militaire',
title: 'Malaise dans les casernes sur les soldes et équipements',
body: 'Les démissions d’officiers et de sous-officiers augmentent en raison de la charge opérationnelle.',
choices: [
{ text: 'Revaloriser fortement les soldes et rénover les casernements', fx: { arm: 7, bud: -5, pop: 2 } },
{ text: 'Durcir les contrats d’engagement sans hausse de salaire', fx: { arm: -4, bud: 2, pop: -2 } }
]
},
{
cat: 'Drones & Robotique',
title: 'Doctrine de guerre par essaims de drones',
body: 'Des start-up nationales proposent de réorienter la doctrine blindée vers des milliers de drones tactiques peu coûteux.',
choices: [
{ text: 'Commander en masse des systèmes autonomes nationaux', fx: { arm: 8, pib: 4, bud: -5 } },
{ text: 'Rester fidèle à l’artillerie lourde et aux chars classiques', fx: { arm: 4, bud: -4 } }
]
},
{
cat: 'Mer & Câbles',
title: 'Patrouilles de protection des câbles sous-marins',
body: 'Des navires suspects rôdent à proximité des câbles internet et oléoducs reliant {COUNTRY} au reste du monde.',
choices: [
{ text: 'Déployer la marine en alerte permanente et armer des frégates', fx: { arm: 5, bud: -4, pib: 2 }, sp: { RU: -4 } },
{ text: 'Limiter la surveillance aux zones côtières', fx: { bud: 2, arm: -3 } }
]
},
{
cat: 'Industrie d’Armement',
title: 'Exportations d’armes vers des régimes instables',
body: 'Un contrat d’armement très lucratif est sur la table, mais les ONG dénoncent l’acheteur.',
choices: [
{ text: 'Signer le contrat pour soutenir les usines d’armement', fx: { bud: 7, pib: 5, arm: 3, pop: -5 } },
{ text: 'Refuser la vente au nom des droits humains', fx: { pop: 4, bud: -3, pib: -2 } }
]
},
{
cat: 'Renseignement',
title: 'Extension des pouvoirs d’écoute des services secrets',
body: 'La direction du renseignement demande un accès automatisé aux métadonnées pour prévenir le sabotage.',
choices: [
{ text: 'Accorder les pouvoirs exceptionnels de surveillance', fx: { arm: 4, pop: -5, pib: 1 } },
{ text: 'Maintenir un contrôle judiciaire strict sur chaque écoute', fx: { pop: 4, arm: -2 } }
]
},
{
cat: 'Défense Aérienne',
title: 'Bouclier antimissile continental',
body: 'Plusieurs capitales proposent un système intégré de défense aérienne à très haute altitude.',
choices: [
{ text: 'Intégrer pleinement le bouclier européen commun', fx: { arm: 6, bud: -5 }, allyBoost: true },
{ text: 'Développer une batterie nationale autonome', fx: { arm: 5, pib: 3, bud: -7 } }
]
},
{
cat: 'Logistique Militaire',
title: 'Stocks stratégiques de carburant et munitions',
body: 'Un audit confidentiel révèle que les réserves de haute intensité ne couvriraient pas deux mois de conflit.',
choices: [
{ text: 'Reconstituer intégralement les stocks stratégiques', fx: { arm: 8, bud: -6 } },
{ text: 'Échelonner le réapprovisionnement sur cinq ans', fx: { arm: 2, bud: -2 } }
]
},
{
cat: 'Diplomatie Européenne',
title: 'Sommet extraordinaire sur l’intégration fédérale',
body: 'Bruxelles propose de transférer davantage de compétences fiscales et militaires au niveau supranational.',
choices: [
{ text: 'Soutenir un saut fédéral et une défense intégrée', fx: { pib: 4, pop: -3 }, allyBoost: true, sp: { US: 2 } },
{ text: 'Défendre une Europe des nations souveraines', fx: { pop: 4, arm: 3, pib: -2 } }
]
},
{
cat: 'Frontières & Douanes',
title: 'Rétablissement des contrôles aux frontières intérieures',
body: 'La pression migratoire et sécuritaire divise la classe politique sur l’avenir de la libre circulation.',
choices: [
{ text: 'Rétablir des contrôles systématiques aux frontières', fx: { pop: 4, arm: 2, pib: -4, bud: -3 } },
{ text: 'Préserver la fluidité des échanges tout en renforçant les frontières extérieures', fx: { pib: 4, bud: -2, pop: -1 } }
]
},
{
cat: 'Corridor Énergétique',
title: 'Interconnexion électrique et hydrogène transfrontalière',
body: 'Les pays voisins proposent un grand pipeline hydrogène traversant {COUNTRY}.',
choices: [
{ text: 'Co-financer le corridor énergétique européen', fx: { pib: 5, bud: -4, pouv: 2 }, allyBoost: true },
{ text: 'Bloquer le projet pour protéger le marché intérieur', fx: { pop: 2, pib: -3 } }
]
},
{
cat: 'Commerce & Monnaie',
title: 'Tensions sur la politique de taux d’intérêt',
body: 'L’inflation résiduelle pousse la banque centrale à maintenir des taux élevés, freinant l’investissement.',
choices: [
{ text: 'Faire pression publiquement pour une baisse rapide des taux', fx: { pib: 4, pouv: 3, bud: -2 } },
{ text: 'Soutenir la stabilité monétaire malgré le ralentissement', fx: { bud: 4, pouv: -2, pib: -3 } }
]
},
{
cat: 'Espionnage Industriel',
title: 'Réseau d’infiltration démantelé dans l’aérospatiale',
body: 'Les services de {CAPITAL} ont intercepté des transferts de brevets vers une puissance étrangère.',
choices: [
{ text: 'Expulser les diplomates impliqués et publier l’affaire', fx: { pop: 4, arm: 3 }, sp: { RU: -6, CN: -4 } },
{ text: 'Régler l’incident discrètement pour préserver les échanges', fx: { pib: 3, arm: -2, pop: -2 } }
]
},
{
cat: 'Solidarité Européenne',
title: 'Fonds de reconstruction et de cohésion continentale',
body: 'Un grand plan de transfert financier européen est soumis au vote des capitales.',
choices: [
{ text: 'Contribuer généreusement pour consolider le leadership diplomatique', fx: { bud: -5, pib: 3 }, allyBoost: true },
{ text: 'Exiger un strict retour comptable pour {COUNTRY}', fx: { bud: 4, pop: 3 } }
]
},
{
cat: 'Sécurité Maritime',
title: 'Incident naval en haute mer avec des navires non identifiés',
body: 'Un bâtiment militaire étranger a forcé le passage dans la zone économique exclusive.',
choices: [
{ text: 'Tirer des coups de semonce et escorter le navire hors zone', fx: { arm: 4, pop: 4 }, sp: { RU: -5 } },
{ text: 'Émettre une protestation diplomatique formelle', fx: { pop: -2, bud: 1 } }
]
},
{
cat: 'Traités de Défense',
title: 'Manœuvres militaires conjointes aux frontières orientales',
body: 'Nos partenaires proposent un déploiement tournant de brigades blindées pour dissuader toute aventure.',
choices: [
{ text: 'Engager une brigade permanente dans l’exercice', fx: { arm: 4, bud: -4 }, allyBoost: true, sp: { US: 4, RU: -5 } },
{ text: 'Privilégier la défense du territoire national strict', fx: { bud: 2, pop: 2, arm: -1 } }
]
},
{
cat: 'Pacte Industriel',
title: 'Fusion de deux géants européens de la défense',
body: 'Un rapprochement capitalistique permettrait de rivaliser avec les géants américains, mais au prix d’une perte de contrôle exclusif.',
choices: [
{ text: 'Approuver la fusion avec un siège basé près de {CAPITAL}', fx: { pib: 6, arm: 5, bud: 2 }, sp: { US: -3 } },
{ text: 'Bloquer l’opération et protéger l’indépendance nationale', fx: { arm: 2, pop: 3, pib: -3 } }
]
},
{
cat: 'Sanctions',
title: 'Contournement des sanctions par des sociétés écrans',
body: 'Des équipements technologiques continuent de transiter via des pays tiers.',
choices: [
{ text: 'Durcir les contrôles douaniers et sanctionner les intermédiaires', fx: { arm: 2, pib: -2 }, sp: { US: 5, RU: -5, CN: -3 } },
{ text: 'Fermer les yeux pour ne pas pénaliser les exportateurs nationaux', fx: { pib: 4, bud: 2, pop: -2 }, sp: { US: -4 } }
]
},
{
cat: 'Diplomatie Bilatérale',
title: 'Traité d’amitié et de coopération universitaire',
body: 'Un programme d’échanges industriels et scientifiques est proposé par nos voisins immédiats.',
choices: [
{ text: 'Ratifier un traité ambitieux et financer les bourses', fx: { pib: 3, pop: 3, bud: -3 }, allyBoost: true },
{ text: 'Limiter l’accord aux échanges commerciaux', fx: { pib: 2, bud: 1 } }
]
},
{
cat: 'Crise Migratoire',
title: 'Afflux soudain aux frontières méridionales',
body: 'Des milliers de réfugiés arrivent par la mer et les cols alpins, mettant les capacités d’accueil sous tension.',
choices: [
{ text: 'Organiser une répartition européenne et financer l’intégration', fx: { pop: -2, bud: -4, pib: 2 }, allyBoost: true },
{ text: 'Durcir l’accueil et déployer des forces aux frontières', fx: { pop: 3, arm: 2, bud: -3 } }
]
},
{
cat: 'Espace Aérien',
title: 'Violation brève de l’espace aérien national',
body: 'Deux appareils militaires étrangers ont franchi la limite maritime pendant trois minutes avant de faire demi-tour.',
choices: [
{ text: 'Faire décoller la chasse et convoquer l’ambassadeur', fx: { arm: 4, pop: 3 }, sp: { RU: -5 } },
{ text: 'Maintenir le sang-froid diplomatique sans escalade médiatique', fx: { bud: 1, pop: -2 } }
]
},
{
cat: 'Axe Diplomatique',
title: 'Initiative de médiation continentale',
body: 'Les tensions montent entre blocs rivaux en Europe centrale. {PALACE} peut proposer une conférence de paix.',
choices: [
{ text: 'Inviter toutes les capitales à un sommet à {CAPITAL}', fx: { pop: 5, bud: -3 }, allyBoost: true },
{ text: 'Renforcer d’abord notre propre posture de dissuasion', fx: { arm: 5, bud: -2 } }
]
},
{
cat: 'Institutions',
title: 'Réforme du mode de scrutin parlementaire',
body: 'L’opposition exige l’introduction d’une dose de proportionnelle intégrale pour mieux représenter les courants politiques.',
choices: [
{ text: 'Introduire la proportionnelle pour apaiser le climat civique', fx: { pop: 6, pib: -2 } },
{ text: 'Conserver un scrutin majoritaire garantissant la stabilité', fx: { pib: 3, bud: 2, pop: -5 } }
]
},
{
cat: 'Sécurité Intérieure',
title: 'Troubles urbains dans plusieurs quartiers sensibles',
body: 'Des affrontements nocturnes éclatent après un fait divers très médiatisé.',
choices: [
{ text: 'Déployer des renforts de maintien de l’ordre et le couvre-feu', fx: { arm: 3, pop: 2, bud: -3 } },
{ text: 'Lancer un plan d’investissement social et associatif d’urgence', fx: { pop: 4, bud: -5, pouv: 2 } }
]
},
{
cat: 'Médias & Information',
title: 'Campagne massive de désinformation étrangère',
body: 'Des réseaux coordonnés inondent les réseaux sociaux de faux documents ciblant {PALACE}.',
choices: [
{ text: 'Créer une agence publique de régulation et suspendre les comptes', fx: { arm: 2, pop: -2, bud: -2 }, sp: { RU: -4 } },
{ text: 'Financer l’éducation aux médias et la presse indépendante', fx: { pop: 4, bud: -3 } }
]
},
{
cat: 'Écologie & Eau',
title: 'Sécheresse estivale et conflits d’usage de l’eau',
body: 'Les nappes phréatiques atteignent un niveau critique, opposant agriculteurs, centrales électriques et communes.',
choices: [
{ text: 'Imposer des restrictions strictes et financer des retenues', fx: { bud: -5, pib: 2, pop: -2 } },
{ text: 'Prioriser l’approvisionnement agricole et industriel', fx: { pib: 4, pouv: 2, pop: -4 } }
]
},
{
cat: 'Recherche & Science',
title: 'Grand plan pour la recherche biomédicale et spatiale',
body: 'Les laboratoires nationaux menacent de voir leurs meilleurs chercheurs partir vers l’Amérique du Nord.',
choices: [
{ text: 'Augmenter durablement les crédits de recherche fondamentale', fx: { pib: 5, pop: 3, bud: -6 }, sp: { US: -2 } },
{ text: 'Orienter tout financement vers des brevets à rentabilité rapide', fx: { pib: 4, bud: -2, pop: -2 } }
]
},
{
cat: 'Décentralisation',
title: 'Autonomie fiscale accrue pour les régions',
body: 'Les métropoles et régions demandent davantage de pouvoirs locaux pour gérer les transports et le logement.',
choices: [
{ text: 'Transférer de larges compétences aux autorités régionales', fx: { pop: 5, bud: -3, pib: 2 } },
{ text: 'Réaffirmer l’autorité unitaire de {CAPITAL}', fx: { arm: 2, bud: 3, pop: -4 } }
]
},
{
cat: 'Démocratie Directe',
title: 'Pétition citoyenne pour un référendum national',
body: 'Plus d’un million de citoyens demandent un vote direct sur la gestion des services publics.',
choices: [
{ text: 'Convoquer le référendum et respecter son issue', fx: { pop: 7, bud: -3, pib: -2 } },
{ text: 'Écarter le vote direct pour préserver la prérogative parlementaire', fx: { pib: 2, pop: -6 } }
]
},
{
cat: 'Culture & Patrimoine',
title: 'Sauvegarde des monuments historiques et musées',
body: 'Le secteur culturel demande une enveloppe exceptionnelle face à la baisse de fréquentation et aux coûts d’entretien.',
choices: [
{ text: 'Étendre la gratuité culturelle et rénover le patrimoine', fx: { pop: 5, bud: -4 } },
{ text: 'Encourager le mécénat privé avec déductions fiscales', fx: { pib: 2, bud: -1, pop: 1 } }
]
},
{
cat: 'Transition Urbaine',
title: 'Zones à faibles émissions dans les grandes villes',
body: 'L’interdiction des véhicules anciens suscite une vive opposition parmi les travailleurs périurbains.',
choices: [
{ text: 'Maintenir le calendrier tout en finançant la prime à la conversion', fx: { bud: -6, pop: 2, pib: 2 } },
{ text: 'Suspendre les interdictions pour protéger les ménages modestes', fx: { pop: 5, pouv: 4, pib: -2 } }
]
},
{
cat: 'Justice & Police',
title: 'Engorgement des tribunaux et réforme pénale',
body: 'Les délais judiciaires s’allongent, alimentant le sentiment d’impunité dans l’opinion publique.',
choices: [
{ text: 'Construire de nouvelles juridictions et recruter des magistrats', fx: { pop: 5, bud: -5, arm: 2 } },
{ text: 'Accélérer les procédures simplifiées et les amendes forfaitaires', fx: { bud: 3, pop: -2 } }
]
},
{
cat: 'Réseaux Sociaux',
title: 'Régulation stricte des algorithmes chez les mineurs',
body: 'Un rapport parlementaire alerte sur la santé mentale des adolescents et la dépendance aux plateformes.',
choices: [
{ text: 'Imposer une majorité numérique stricte et des amendes lourdes', fx: { pop: 5, bud: 2 }, sp: { US: -4, CN: -4 } },
{ text: 'Privilégier une charte volontaire avec les plateformes', fx: { pib: 2, pop: -3 }, sp: { US: 3 } }
]
},
{
cat: 'Service Public',
title: 'Numérisation intégrale des guichets administratifs',
body: 'La modernisation promet des économies durables mais inquiète les citoyens éloignés du numérique.',
choices: [
{ text: 'Maintenir des guichets humains dans chaque canton', fx: { pop: 5, bud: -4 } },
{ text: 'Accélérer la dématérialisation pour réduire les coûts de l’État', fx: { bud: 6, pib: 2, pop: -5 } }
]
},
{
cat: 'Crise Industrielle',
title: 'Fermeture d’une mégafactory de batteries automobiles',
body: 'Le premier consortium national de batteries électriques annonce une restructuration majeure face à la concurrence asiatique.',
choices: [
{ text: 'Nationaliser temporairement le site pour préserver la filière', fx: { pop: 6, pib: 2, bud: -6 }, sp: { CN: -3 } },
{ text: 'Laisser le secteur se consolider et financer la reconversion locale', fx: { bud: 4, pib: 3, pop: -5, pouv: -2 } }
]
},
{
cat: 'Crise Industrielle',
title: 'Rupture mondiale d’approvisionnement en terres rares',
body: 'Les raffineries nationales d’aimants permanents tournent au ralenti, menaçant l’aéronautique et les éoliennes.',
choices: [
{ text: 'Ouvrir des mines stratégiques nationales malgré les protestations locales', fx: { pib: 5, arm: 4, pop: -5 } },
{ text: 'Signer un partenariat de long terme avec les producteurs alliés', fx: { pib: 3, bud: -5, pop: 2 }, allyBoost: true }
]
},
{
cat: 'Crise Industrielle',
title: 'Surchauffe des coûts de l’acier et du ciment',
body: 'Les grands chantiers d’infrastructures s’arrêtent faute de rentabilité dans la sidérurgie lourde.',
choices: [
{ text: 'Instaurer des tarifs protecteurs sur les aciers extraeuropéens', fx: { pib: 4, pop: 3, pouv: -3 }, sp: { CN: -5, US: -3 } },
{ text: 'Subventionner la décarbonation des hauts-fourneaux nationaux', fx: { bud: -6, pib: 4, pop: 3 } }
]
},
{
cat: 'Crise Industrielle',
title: 'Exode des ingénieurs en robotique vers l’étranger',
body: 'Les laboratoires industriels peinent à retenir leurs meilleurs chercheurs face aux salaires offerts outre-mer.',
choices: [
{ text: 'Créer un crédit d’impôt recherche élargi et des primes de retour', fx: { pib: 5, bud: -6, arm: 2 } },
{ text: 'Imposer une clause de service national pour les doctorants financés par l’État', fx: { bud: 3, arm: 3, pop: -4 } }
]
},
{
cat: 'Scandale d’Espionnage',
title: 'Écoutes secrètes révélées dans les ministères',
body: 'La presse dévoile qu’une puissance partenaire espionnait les communications chiffrées de {PALACE} depuis des années.',
choices: [
{ text: 'Expulser les diplomates impliqués et publier le dossier intégral', fx: { pop: 6, arm: 4, bud: -2 }, sp: { US: -6, RU: -4 } },
{ text: 'Régler l’incident à huis clos contre des garanties de renseignement', fx: { arm: 2, pib: 2, pop: -5 }, sp: { US: 4 } }
]
},
{
cat: 'Scandale d’Espionnage',
title: 'Infiltration d’un chantier naval militaire',
body: 'Le contre-espionnage intercepte des plans de sous-marins transférés vers des serveurs étrangers.',
choices: [
{ text: 'Lancer une purge sécuritaire dans toute la base industrielle de défense', fx: { arm: 6, bud: -5, pib: -2 } },
{ text: 'Remplacer discrètement les protocoles de cryptage sans alerter l’opinion', fx: { bud: -3, arm: 2, pop: 1 } }
]
},
{
cat: 'Scandale d’Espionnage',
title: 'Réseau d’influence étrangère dans les médias numériques',
body: 'Des fermes de comptes automatisés orchestrent des campagnes de désinformation en pleine session parlementaire.',
choices: [
{ text: 'Créer une agence de souveraineté informationnelle dotée de pouvoirs de blocage', fx: { arm: 4, bud: -4, pop: -2 }, sp: { RU: -5, CN: -4 } },
{ text: 'Miser sur la transparence des algorithmes et le pluralisme journalistique', fx: { pop: 4, bud: -2, arm: -1 } }
]
},
{
cat: 'Scandale d’Espionnage',
title: 'Vol de brevets pharmaceutiques souverains',
body: 'Un ancien directeur de recherche a vendu des formulations stratégiques à un conglomérat concurrent.',
choices: [
{ text: 'Engager des poursuites extraterritoriales et geler les actifs suspects', fx: { pib: 3, pop: 4, arm: 2 }, sp: { CN: -4 } },
{ text: 'Renforcer le secret des affaires et indemniser les laboratoires lésés', fx: { bud: -5, pib: 4, pop: -1 } }
]
},
{
cat: 'Sommet Climatique',
title: 'Accord contraignant sur la sortie du charbon',
body: 'À la conférence climatique mondiale, {COUNTRY} est sommé d’accélérer la fermeture de ses centrales thermiques.',
choices: [
{ text: 'Signer l’engagement ambitieux et financer le nucléaire ou le renouvelable', fx: { pop: 4, bud: -6, pib: 2 }, allyBoost: true },
{ text: 'Défendre une transition progressive pour protéger l’industrie lourde', fx: { pib: 4, pouv: 2, pop: -4 } }
]
},
{
cat: 'Sommet Climatique',
title: 'Fonds mondial d’indemnisation climatique',
body: 'Les pays vulnérables demandent aux grandes économies de financer les dégâts liés aux événements extrêmes.',
choices: [
{ text: 'Contribuer généreusement pour gagner un leadership diplomatique', fx: { bud: -6, pop: 2 }, allyBoost: true, sp: { IN: 5, CN: 3 } },
{ text: 'Conditionner toute aide à l’achat d’équipements verts nationaux', fx: { pib: 4, bud: -2, pop: 2 } }
]
},
{
cat: 'Sommet Climatique',
title: 'Taxe carbone aux frontières maritimes et aériennes',
body: 'Une coalition internationale propose de taxer le kérosène et le fioul lourd des cargos.',
choices: [
{ text: 'Adopter immédiatement la taxe et investir dans les carburants durables', fx: { bud: 5, pop: 3, pouv: -4, pib: -2 } },
{ text: 'Exempter le fret stratégique pour préserver les exportations', fx: { pib: 4, pouv: 2, pop: -3 } }
]
},
{
cat: 'Sommet Climatique',
title: 'Plan continental de stockage de l’eau douce',
body: 'Des sécheresses récurrentes menacent les récoltes et le refroidissement des centrales électriques.',
choices: [
{ text: 'Construire un réseau de mégabassines et de conduites souterraines', fx: { pib: 4, bud: -6, pop: -2 } },
{ text: 'Instaurer des quotas stricts d’irrigation et renaturer les fleuves', fx: { pop: 4, bud: -3, pib: -2, pouv: -1 } }
]
},
{
cat: 'Tensions Maritimes',
title: 'Sabotage présumé de câbles sous-marins de données',
body: 'Deux liaisons intercontinentales en fibre optique ont été sectionnées près de notre plateau continental.',
choices: [
{ text: 'Déployer des frégates et des drones sous-marins en patrouille permanente', fx: { arm: 5, bud: -5, pop: 3 }, sp: { RU: -4 } },
{ text: 'Mutualiser la surveillance océanique avec les marines partenaires', fx: { bud: -2, arm: 2, pib: 1 }, allyBoost: true }
]
},
{
cat: 'Tensions Maritimes',
title: 'Différend sur la zone économique exclusive et les gisements offshore',
body: 'Des navires d’exploration étrangers opèrent dans des eaux disputées riches en hydrocarbures et minerais.',
choices: [
{ text: 'Escorter nos bâtiments scientifiques et affirmer notre souveraineté navale', fx: { arm: 4, pib: 3, pop: 4, bud: -4 } },
{ text: 'Saisir le tribunal international du droit de la mer pour un arbitrage', fx: { pop: -1, bud: -1 }, allyBoost: true }
]
},
{
cat: 'Tensions Maritimes',
title: 'Escorte des porte-conteneurs dans les détroits sensibles',
body: 'Des attaques de drones navals font grimper les primes d’assurance maritime et ralentissent le commerce.',
choices: [
{ text: 'Envoyer un groupe aéronaval sécuriser les couloirs marchands', fx: { pib: 4, arm: 3, bud: -6, pop: 2 } },
{ text: 'Dérouter les navires par le cap de Bonne-Espérance avec aide aux armateurs', fx: { bud: -4, pouv: -3, arm: 1 } }
]
},
{
cat: 'Tensions Maritimes',
title: 'Modernisation des grands ports commerciaux souverains',
body: 'Un consortium étranger propose de racheter des terminaux portuaires stratégiques contre des investissements rapides.',
choices: [
{ text: 'Opposer un veto stratégique et financer la modernisation sur fonds publics', fx: { arm: 3, pop: 5, bud: -6 }, sp: { CN: -5 } },
{ text: 'Autoriser une participation minoritaire strictement encadrée', fx: { pib: 5, bud: 3, pop: -4 }, sp: { CN: 4 } }
]
},
{
cat: 'Réforme Sociale',
title: 'Expérimentation de la semaine de travail raccourcie',
body: 'Syndicats et entreprises innovantes débattent d’une réduction du temps de travail à salaire maintenu.',
choices: [
{ text: 'Généraliser le dispositif dans les secteurs volontaires avec exonérations', fx: { pop: 6, pouv: 4, bud: -5, pib: -2 } },
{ text: 'Préférer des primes de productivité et des heures supplémentaires défiscalisées', fx: { pib: 5, pouv: 3, pop: -2, bud: -2 } }
]
},
{
cat: 'Réforme Sociale',
title: 'Plan national contre la crise du logement',
body: 'La hausse des loyers dans les métropoles exclut les jeunes actifs et les fonctionnaires essentiels.',
choices: [
{ text: 'Lancer un grand programme de logements publics et encadrer les loyers', fx: { pop: 6, pouv: 5, bud: -7 } },
{ text: 'Alléger les normes de construction et stimuler la promotion privée', fx: { pib: 5, bud: 2, pop: -3 } }
]
},
{
cat: 'Réforme Sociale',
title: 'Revalorisation des métiers du soin et de l’autonomie',
body: 'Le vieillissement démographique crée une pénurie critique de personnels dans les cliniques et maisons de retraite.',
choices: [
{ text: 'Financer une hausse générale des salaires et ouvrir de nouvelles écoles', fx: { pop: 6, pouv: 4, bud: -6 } },
{ text: 'Créer une assurance dépendance mixte financée par les actifs', fx: { bud: 4, pib: 1, pop: -4, pouv: -3 } }
]
},
{
cat: 'Avancée Spatiale',
title: 'Constellation nationale de satellites en orbite basse',
body: 'Les ingénieurs proposent un réseau souverain de télécommunications spatiales pour réduire la dépendance aux géants privés.',
choices: [
{ text: 'Engager le programme complet pour les usages civils et militaires', fx: { arm: 6, pib: 4, bud: -7, pop: 3 } },
{ text: 'Mutualiser les lancements dans un consortium multilatéral', fx: { arm: 3, pib: 2, bud: -3 }, allyBoost: true }
]
},
{
cat: 'Avancée Spatiale',
title: 'Mission habitée et base scientifique lunaire',
body: 'Nos agences spatiales sollicitent un arbitrage pour participer à la prochaine station orbitale lunaire.',
choices: [
{ text: 'Financer le module d’habitation souverain et former nos astronautes', fx: { pop: 5, pib: 4, bud: -6, arm: 2 } },
{ text: 'Concentrer les crédits spatiaux sur les lanceurs commerciaux rentables', fx: { pib: 5, bud: 2, pop: -2 } }
]
},
{
cat: 'Avancée Spatiale',
title: 'Défense orbitale contre les satellites espions',
body: 'Des engins étrangers manœuvrent à proximité immédiate de nos satellites militaires de navigation.',
choices: [
{ text: 'Développer des satellites patrouilleurs équipés de lasers défensifs', fx: { arm: 6, bud: -6 }, sp: { RU: -4, CN: -4 } },
{ text: 'Proposer un traité international de démilitarisation de l’orbite basse', fx: { pop: 3, bud: -1 }, allyBoost: true }
]
},
{
cat: 'Négociations de Paix',
title: 'Sommet de {CAPITAL} pour un traité de sécurité régionale',
body: 'Plusieurs chancelleries proposent à {COUNTRY} d’accueillir une grande conférence de désescalade diplomatique.',
choices: [
{ text: 'Organiser le sommet et proposer des garanties mutuelles de frontières', fx: { pop: 5, bud: -4, pib: 2 }, allyBoost: true, sp: { US: 4, RU: 4, CN: 4 } },
{ text: 'Exiger d’abord un désarmement vérifiable des puissances rivales', fx: { arm: 4, pop: 2 }, sp: { RU: -4, CN: -3 } }
]
},
{
cat: 'Négociations de Paix',
title: 'Échange multilatéral de prisonniers et levée partielle d’embargos',
body: 'Des médiateurs neutres soumettent un accord humanitaire susceptible de réchauffer les relations tendues.',
choices: [
{ text: 'Valider l’accord pour apaiser le climat international et relancer le commerce', fx: { pib: 4, pop: 3, pouv: 2 }, allyBoost: true },
{ text: 'Maintenir la pression maximale tant que nos exigences politiques restent lettre morte', fx: { arm: 3, pop: 1, pib: -2 } }
]
},
{
cat: 'Négociations de Paix',
title: 'Création d’un corridor humanitaire et commercial démilitarisé',
body: 'Une zone tampon supervisée par des observateurs neutres pourrait sécuriser les échanges agricoles et énergétiques.',
choices: [
{ text: 'Déployer nos casques bleus et financer la logistique du corridor', fx: { pop: 5, pib: 3, bud: -5, arm: -1 }, allyBoost: true },
{ text: 'Soutenir politiquement l’initiative sans engager nos troupes', fx: { bud: 1, arm: 2, pop: -1 } }
]
},
{
cat: 'Négociations de Paix',
title: 'Traité de non-prolifération sur les drones autonomes',
body: 'Les Nations Unies soumettent au vote une convention interdisant les armes létales entièrement autonomes.',
choices: [
{ text: 'Ratifier la convention et promouvoir une éthique militaire internationale', fx: { pop: 5, arm: -2 }, allyBoost: true },
{ text: 'Refuser toute limitation susceptible d’avantager nos adversaires stratégiques', fx: { arm: 5, pib: 2, pop: -3 } }
]
},
{
cat: 'Recherche & Technologie',
title: 'Consortium souverain des semi-conducteurs avancés',
body: 'Les laboratoires nationaux de {COUNTRY} réclament une fonderie lithographique de pointe pour sécuriser l’autonomie numérique et accélérer les programmes R&D.',
choices: [
{ text: 'Débloquer un plan massif de subventions pour les fonderies nationales', fx: { pib: 4, bud: -6, arm: 2 }, rndMonths: -2, rndDiscount: { pct: 20, turns: 6 }, softDelta: 3 },
{ text: 'Négocier un partage de brevets avec nos partenaires industriels', fx: { pib: 2, bud: -2 }, rndMonths: -1, allyBoost: true }
]
},
{
cat: 'Recherche & Technologie',
title: 'Exode des chercheurs et doctorants d’élite',
body: 'Plusieurs laboratoires étrangers recrutent agressivement les ingénieurs de {CAPITAL} avec des salaires doublés, menaçant les projets stratégiques en cours.',
choices: [
{ text: 'Créer des chaires d’excellence nationales et augmenter les bourses', fx: { pop: 3, pib: 3, bud: -5 }, rndMonths: -2, softDelta: 4 },
{ text: 'Restreindre les départs sensibles par décret de sécurité nationale', fx: { arm: 2, pop: -4, pib: -1 }, rndMonths: 1 }
]
},
{
cat: 'Recherche & Technologie',
title: 'Percée inattendue en calcul quantique',
body: 'Une équipe universitaire de {COUNTRY} vient de stabiliser un processeur quantique révolutionnaire susceptible de transformer la cryptographie et l’industrie.',
choices: [
{ text: 'Classer la découverte secret-défense et l’intégrer à nos programmes R&D', fx: { arm: 5, bud: -4, pib: 2 }, rndMonths: -3, defconDelta: 3 },
{ text: 'Ouvrir un consortium civil international pour attirer les capitaux', fx: { pib: 6, bud: 2, pop: 2 }, rndDiscount: { pct: 25, turns: 5 }, softDelta: 5 }
]
},
{
cat: 'Recherche & Technologie',
title: 'Réseau d’espionnage industriel démantelé',
body: 'Le contre-espionnage intercepte une cellule cherchant à exfiltrer les plans de nos laboratoires vers des puissances rivales.',
choices: [
{ text: 'Retourner le réseau pour siphonner leurs propres brevets technologiques', fx: { arm: 2, pib: 3, bud: -3 }, rndMonths: -2, defconDelta: 2, sp: { CN: -4, US: -3 } },
{ text: 'Expulser publiquement les agents et verrouiller nos universités', fx: { pop: 3, arm: 2, pib: -2 }, rndMonths: 1, softDelta: -1 }
]
},
{
cat: 'Recherche & Technologie',
title: 'Supercalculateur souverain d’intelligence artificielle',
body: 'Les ministères proposent d’ériger un centre de calcul national alimenté par énergie décarbonée pour doper la recherche civile et militaire.',
choices: [
{ text: 'Construire un supercalculateur souverain dédié à la R&D d’État', fx: { pib: 4, arm: 3, bud: -6 }, rndMonths: -2, rndDiscount: { pct: 15, turns: 8 } },
{ text: 'Louer la puissance de calcul à des opérateurs privés étrangers', fx: { bud: 3, pib: 2, pop: -2 }, rndMonths: 0 }
]
},
{
cat: 'Recherche & Technologie',
title: 'Réforme de la propriété intellectuelle et brevets ouverts',
body: 'Les start-up de {COUNTRY} dénoncent le coût prohibitif des brevets détenus par quelques conglomérats et réclament une libéralisation scientifique.',
choices: [
{ text: 'Instaurer des licences publiques obligatoires pour accélérer l’innovation', fx: { pop: 4, pouv: 2, pib: 3, bud: -3 }, rndDiscount: { pct: 20, turns: 6 }, softDelta: 2 },
{ text: 'Sanctuariser la rente des grands groupes pour rassurer les marchés', fx: { bud: 4, pib: 2, pop: -3 }, rndMonths: 1 }
]
},
{
cat: 'Recherche & Technologie',
title: 'Fonds d’urgence pour la fusion nucléaire contrôlée',
body: 'Un tokamak expérimental franchit un seuil énergétique historique ; un financement accéléré pourrait révolutionner notre indépendance énergétique.',
choices: [
{ text: 'Engager un effort budgétaire historique sur la filière fusion', fx: { pib: 5, pop: 3, bud: -7 }, rndMonths: -2, rndDiscount: { pct: 20, turns: 6 }, softDelta: 4 },
{ text: 'Maintenir une veille scientifique prudente sans alourdir la dette', fx: { bud: 3, pop: -1 } }
]
},
{
cat: 'Recherche & Technologie',
title: 'Programme d’échange scientifique pancontinental',
body: 'Plusieurs académies étrangères proposent à {COUNTRY} un campus conjoint réunissant chercheurs en biotechnologie, matériaux composites et robotique.',
choices: [
{ text: 'Financer le campus conjoint à {CAPITAL} et accueillir les talents', fx: { pib: 3, pop: 4, bud: -4 }, rndMonths: -1, rndDiscount: { pct: 15, turns: 6 }, softDelta: 5, allyBoost: true },
{ text: 'Concentrer nos crédits exclusivement sur les laboratoires militaires', fx: { arm: 4, bud: -2, pop: -2 }, rndMonths: -1, defconDelta: 2 }
]
},
{
cat: 'Finance & Banques',
title: 'OPA hostile étrangère sur un fleuron de la bourse nationale',
body: 'Un fonds souverain étranger lance une offre publique d’achat sur l’un des groupes les plus stratégiques de {COUNTRY}. Les actionnaires hésitent entre prime immédiate et souveraineté.',
choices: [
{ text: 'Opposer un veto souverain et recapitaliser le champion par l’État', fx: { pop: 5, pib: 3, bud: -5, arm: 2 }, softDelta: 3 },
{ text: 'Autoriser l’entrée au capital sous conditions d’emplois et de R&D locale', fx: { pib: 5, bud: 4, pop: -3 }, rndDiscount: { pct: 15, turns: 5 } }
]
},
{
cat: 'Mer & Câbles',
title: 'Sabotage suspect sur nos câbles sous-marins intercontinentaux',
body: 'Trois dorsales de fibre optique reliant {COUNTRY} aux marchés mondiaux ont été sectionnées en haute mer. Les transactions bancaires et le trafic Internet ralentissent.',
choices: [
{ text: 'Déployer des navires câbliers escortés et une flottille de drones abyssaux', fx: { arm: 5, bud: -5, pib: 2 }, rndMonths: -1, defconDelta: 2 },
{ text: 'Mutualiser les liaisons satellites et câbles de secours avec nos alliés', fx: { pib: 3, bud: -2, pop: 2 }, allyBoost: true, softDelta: 2 }
]
},
{
cat: 'Numérique & IA',
title: 'Sommet mondial de régulation de l’intelligence artificielle avancée',
body: 'Les grandes capitales convoquent un traité contraignant sur les modèles d’IA souverains. Les laboratoires de {COUNTRY} réclament de la latitude pour rester compétitifs.',
choices: [
{ text: 'Co-signer un traité d’éthique IA et positionner {CAPITAL} comme capitale de confiance', fx: { pop: 4, pib: 2, bud: -2 }, softDelta: 6, allyBoost: true, rndDiscount: { pct: 15, turns: 5 } },
{ text: 'Lever les verrous réglementaires pour lancer un sprint IA souverain sans frein', fx: { pib: 6, arm: 3, pop: -3, bud: -3 }, rndMonths: -2 }
]
},
{
cat: 'Commerce & Monnaie',
title: 'Lancement d’une Monnaie Numérique de Banque Centrale (MNBC)',
body: 'La Banque centrale propose de déployer un jeton souverain programmable pour réduire les coûts de règlement international et contourner les sanctions financières.',
choices: [
{ text: 'Déployer la MNBC souveraine pour moderniser le Trésor et réduire la fraude', fx: { bud: 6, pib: 4, pop: -3 }, rndDiscount: { pct: 12, turns: 5 } },
{ text: 'Protéger l’anonymat des paiements et limiter la MNBC aux règlements interbancaires', fx: { pop: 4, pouv: 2, pib: 2 } }
]
},
{
cat: 'Matières Premières',
title: 'Course aux terres rares et corridors polaires',
body: 'La fonte des glaces et les nouvelles cartographies minières ouvrent l’accès à des gisements critiques pour les batteries, radars et semi-conducteurs.',
choices: [
{ text: 'Financer un consortium public-privé d’extraction et de raffinage souverain', fx: { pib: 5, arm: 3, bud: -6 }, rndMonths: -1 },
{ text: 'Négocier des contrats d’approvisionnement sécurisés avec nos partenaires', fx: { pib: 3, bud: -2, pouv: 2 }, allyBoost: true }
]
},
{
cat: 'Avancée Spatiale',
title: 'Syndrome de Kessler : nuage de débris en orbite basse',
body: 'La collision de deux satellites obsolètes menace les constellations de télécommunications et d’observation de {COUNTRY}.',
choices: [
{ text: 'Lancer une mission nationale de nettoyage orbital par lasers et remorqueurs', fx: { pib: 3, arm: 3, bud: -5 }, softDelta: 5, rndMonths: -1 },
{ text: 'Fonder une agence conjointe de sécurité orbitale avec nos alliés', fx: { bud: -2, pop: 3, pib: 2 }, allyBoost: true, softDelta: 4 }
]
},
{
cat: 'Réforme Sociale',
title: 'Choc démographique et financement des retraites à horizon 2035',
body: 'Les démographes alertent sur le déséquilibre croissant entre actifs et retraités, qui pèse sur la dette souveraine et la note financière de {COUNTRY}.',
choices: [
{ text: 'Instaurer une réforme paramétrique progressive pour sécuriser les comptes publics', fx: { bud: 7, pib: 3, pop: -6, pouv: -3 } },
{ text: 'Créer un fonds de capitalisation souverain adossé aux dividendes industriels', fx: { pop: 4, pouv: 3, bud: -4, pib: 2 } }
]
},
{
cat: 'Industrie & Souveraineté',
title: 'Enquête antitrust sur la position dominante d’un géant national',
body: 'L’autorité de la concurrence accuse l’un des principaux groupes de {COUNTRY} d’étouffer les PME locales tout en générant des milliards à l’export.',
choices: [
{ text: 'Imposer une amende record et ouvrir le marché aux start-up nationales', fx: { pop: 5, pouv: 4, bud: 4, pib: -2 } },
{ text: 'Préserver la taille critique du champion national face aux géants étrangers', fx: { pib: 5, arm: 2, pop: -4 } }
]
},
{
cat: 'Cyberdéfense',
title: 'Migration vers la cryptographie post-quantique d’État',
body: 'Les services de renseignement préviennent que les ordinateurs quantiques étrangers pourraient bientôt casser le chiffrement de nos communications diplomatiques.',
choices: [
{ text: 'Engager une refonte totale post-quantique des réseaux civils et militaires', fx: { arm: 5, pib: 3, bud: -6 }, rndMonths: -2 },
{ text: 'Protéger en priorité les états-majors et les banques centrales', fx: { arm: 3, bud: -2 } }
]
},
{
cat: 'Corridor Énergétique',
title: 'Mega-corridor d’hydrogène vert et stockage par batteries',
body: 'Un consortium industriel propose de bâtir un réseau d’électrolyseurs et de pipelines hydrogène pour décarboner l’acier, les ports et l’aviation de {COUNTRY}.',
choices: [
{ text: 'Co-financer l’infrastructure verte pour réduire durablement la facture énergétique', fx: { pib: 5, pouv: 3, pop: 3, bud: -6 }, softDelta: 4 },
{ text: 'Laisser le secteur privé porter le risque et accorder des crédits d’impôt ciblés', fx: { pib: 3, bud: -2, pop: 1 } }
]
},
{
cat: 'Industrie & Souveraineté',
title: 'Réserve stratégique souveraine de semi-conducteurs et de médicaments',
body: 'Face aux tensions maritimes mondiales, les hôpitaux et usines d’armement demandent la constitution d’un stock stratégique de 18 mois.',
choices: [
{ text: 'Constituer le stock stratégique et relocaliser trois usines critiques', fx: { arm: 4, pop: 4, pouv: 2, bud: -6 } },
{ text: 'Diversifier les fournisseurs commerciaux sans mobiliser le Trésor', fx: { pib: 3, bud: 2, arm: -1 }, allyBoost: true }
]
},
{
cat: 'Transports & Grève',
title: 'Automatisation intégrale des grands ports et grève des dockers',
body: 'Les terminaux robotisés promettent de doubler le fret maritime de {COUNTRY}, mais les syndicats portuaires bloquent les quais.',
choices: [
{ text: 'Négocier un plan massif de reconversion salariale tout en modernisant les ports', fx: { pib: 4, pop: 3, pouv: 3, bud: -5 } },
{ text: 'Réquisitionner les terminaux stratégiques et imposer l’automatisation accélérée', fx: { pib: 6, bud: 3, pop: -6, pouv: -2 } }
]
},
{
cat: 'Câbles Sous-Marins',
title: 'Flotte nationale de navires câbliers et stations d’atterrissement',
body: '98 % des flux bancaires et Internet mondiaux transitent par les fonds marins. Les opérateurs télécoms proposent à {COUNTRY} de bâtir sa propre flotte de navires câbliers souverains.',
choices: [
{ text: 'Commander deux navires câbliers blindés et sécuriser nos stations côtières (-6 % Bud)', fx: { pib: 5, arm: 3, bud: -6 }, softDelta: 3 },
{ text: 'Confier la maintenance à un consortium international privé', fx: { pib: 2, bud: 2, arm: -1 } }
]
},
{
cat: 'Guerre des Abysses',
title: 'Navire océanographique étranger repéré sur nos dorsales fibre',
body: 'La marine nationale détecte un bâtiment de recherche étranger stationnant sans autorisation au-dessus d’un nœud de câbles sous-marins vital pour {COUNTRY}.',
choices: [
{ text: 'Déployer nos frégates et drones sous-marins pour l’escorter hors de la ZEE', fx: { arm: 4, pop: 3, bud: -3 }, defconDelta: 2 },
{ text: 'Observer discrètement ses fréquences et préparer une contre-écoute SIGINT', fx: { pib: 2, arm: 2, bud: -2 }, rndMonths: -1 }
]
},
{
cat: 'Super-Réseau HVDC',
title: 'Interconnexion électrique sous-marine haute tension avec nos voisins',
body: 'Les ingénieurs énergétiques proposent de tirer un câble HVDC de 10 GW pour exporter nos excédents électriques et lisser les pics hivernaux de {COUNTRY}.',
choices: [
{ text: 'Financer le super-réseau HVDC et stabiliser les factures des ménages', fx: { pib: 5, pouv: 4, pop: 2, bud: -6 }, softDelta: 3 },
{ text: 'Privilégier uniquement l’autonomie électrique domestique', fx: { bud: 2, arm: 1, pib: 1 } }
]
},
{
cat: 'IA & Data Centers',
title: 'Méga-centres de calcul IA : ruée sur le réseau électrique national',
body: 'Trois géants du calcul IA veulent implanter des fermes de serveurs géantes à proximité des stations de câbles sous-marins de {COUNTRY}, exigeant 4 GW d’électricité dédiée.',
choices: [
{ text: 'Accueillir les data centers en échange d’un cloud souverain et de réacteurs dédiés', fx: { pib: 7, bud: -4, pouv: -1, arm: 2 }, rndMonths: -1 },
{ text: 'Conditionner l’autorisation à une taxe carbone et au chauffage urbain gratuit', fx: { pib: 3, pop: 4, pouv: 3, bud: 2 } }
]
},
{
cat: 'Grands Fonds Marins',
title: 'Exploitation des nodules polymétalliques dans les abysses',
body: 'Des gisements colossaux de cobalt, nickel et terres rares ont été cartographiés dans la zone économique abyssale de {COUNTRY}, mais les ONG dénoncent un risque écologique majeur.',
choices: [
{ text: 'Lancer une extraction robotisée encadrée pour casser la dépendance aux terres rares', fx: { pib: 6, bud: 5, arm: 2, pop: -4 } },
{ text: 'Décréter un moratoire abyssal et investir dans le recyclage urbain de pointe', fx: { pop: 5, pouv: 2, bud: -3 }, softDelta: 5 }
]
},
{
cat: 'Espace & Connectivité',
title: 'Constellation orbitale souveraine de secours aux câbles',
body: 'Pour garantir qu’aucun sabotage sous-marin ne puisse jamais couper Internet, l’agence spatiale propose une constellation basse orbite de 400 micro-satellites.',
choices: [
{ text: 'Financer la constellation souveraine et l’intégrer au commandement défense', fx: { arm: 5, pib: 4, bud: -7 }, softDelta: 4 },
{ text: 'Louer des capacités satellitaires mutualisées avec nos alliés', fx: { pib: 2, bud: -2, arm: 1 }, allyBoost: true }
]
},
{
cat: 'Dorsale Quantique',
title: 'Premier réseau bancaire à chiffrement quantique (QKD)',
body: 'Les laboratoires de {COUNTRY} maîtrisent la distribution quantique de clés sur fibre optique, rendant toute interception étrangère physiquement détectable.',
choices: [
{ text: 'Déployer le bouclier QKD sur la Banque Centrale et les ministères régaliens', fx: { arm: 4, pib: 4, bud: -5 }, rndMonths: -1 },
{ text: 'Ouvrir un standard commercial d’exportation pour nos champions tech', fx: { pib: 6, bud: 3, pop: 1 }, softDelta: 3 }
]
},
{
cat: 'Souveraineté Cloud',
title: 'Loi sur la localisation des données critiques et clouds souverains',
body: 'Des révélations montrent que des données médicales et industrielles de {COUNTRY} transitent par des serveurs soumis à des lois extraterritoriales.',
choices: [
{ text: 'Imposer l’hébergement souverain et subventionner nos opérateurs cloud', fx: { pop: 4, arm: 3, pib: 3, bud: -5 } },
{ text: 'Négocier un traité d’équivalence numérique pour préserver les échanges', fx: { pib: 4, bud: 2, pop: -2 }, allyBoost: true }
]
},
{
cat: 'Corridor Arctique',
title: 'Consortium de fibre polaire et brise-glaces nucléaires',
body: 'La fonte saisonnière ouvre une route câblière et maritime directe entre l’Atlantique et le Pacifique, divisant la latence financière par deux.',
choices: [
{ text: 'Entrer au capital du corridor arctique et bâtir un port relais boréal', fx: { pib: 5, arm: 3, bud: -6 }, softDelta: 3 },
{ text: 'Rester simple client commercial sans engagement militaire polaire', fx: { pib: 2, bud: 2 } }
]
},
{
cat: 'Industrie Navale',
title: 'Drones sous-marins autonomes (UUV) de patrouille permanente',
body: 'Nos chantiers navals proposent des essaims de planeurs sous-marins capables de surveiller 24h/24 câbles, gazoducs et détroits à faible coût.',
choices: [
{ text: 'Produire la flottille UUV en série pour sanctuariser nos corridors maritimes', fx: { arm: 6, pib: 2, bud: -5 } },
{ text: 'Partager le brevet avec nos partenaires maritimes contre financements', fx: { arm: 3, bud: 3, pib: 2 }, allyBoost: true },
{ text: 'Convertir une partie des drones pour cartographier les ressources halieutiques', fx: { pib: 4, pouv: 3, bud: -2 } }
]
},
{
cat: 'Travail & Société',
title: 'Expérimentation nationale de la semaine de quatre jours',
body: 'Plusieurs grandes métropoles et syndicats de {COUNTRY} réclament la généralisation de la semaine de 4 jours sans perte de salaire, tandis que le patronat redoute une baisse de compétitivité.',
choices: [
{ text: 'Généraliser la semaine de 4 jours avec primes de productivité numérique', fx: { pop: 7, pouv: 4, bud: -4, pib: -1 }, parlDelta: 3 },
{ text: 'Limiter l’expérimentation aux PME volontaires via un crédit d’impôt ciblé', fx: { pop: 3, pib: 3, bud: -2, pouv: 2 } },
{ text: 'Maintenir le temps de travail actuel et défiscaliser les heures supplémentaires', fx: { pib: 5, pouv: 3, bud: 2, pop: -3 } },
{ text: 'Lancer un grand pacte d’automatisation IA pour partager les gains de productivité', fx: { pib: 6, bud: -4, pop: 1 }, rndDiscount: { pct: 15, turns: 4 } }
]
},
{
cat: 'Logement & Urbanisme',
title: 'Crise du logement dans les grandes métropoles',
body: 'La flambée des loyers autour de {CAPITAL} asphyxie les jeunes actifs et bloque la mobilité de la main-d’œuvre qualifiée.',
choices: [
{ text: 'Lancer un chantier massif de logements publics bas-carbone', fx: { pop: 6, pouv: 6, bud: -6, pib: 3 } },
{ text: 'Encadrer strictement les loyers et surtaxer les résidences vacantes', fx: { pop: 5, pouv: 5, bud: 2, pib: -3 } },
{ text: 'Libéraliser les permis de construire et réduire les taxes foncières des promoteurs', fx: { pib: 6, bud: -2, pouv: 2, pop: -2 } },
{ text: 'Développer des villes moyennes connectées par trains express régionaux', fx: { pib: 4, pop: 4, pouv: 3, bud: -5 } }
]
},
{
cat: 'Santé & Biotechnologies',
title: 'Souveraineté pharmaceutique et thérapies géniques',
body: 'Les pénuries récurrentes de molécules essentielles exposent les hôpitaux de {COUNTRY}. Un consortium biomédical propose de bâtir un pôle national de bioproduction.',
choices: [
{ text: 'Financer un institut public de thérapies géniques et relocaliser les principes actifs', fx: { pop: 6, pouv: 3, bud: -6, pib: 3 }, rndMonths: -1 },
{ text: 'Créer un pool d’achats groupés avec nos partenaires alliés pour casser les prix', fx: { pouv: 4, bud: 3, pop: 2 }, allyBoost: true },
{ text: 'Attirer les grands laboratoires privés grâce à un brevet accéléré et fiscalité douce', fx: { pib: 6, bud: 1, pop: -1 }, rndDiscount: { pct: 12, turns: 5 } }
]
},
{
cat: 'Culture & Sport',
title: 'Candidature pour accueillir un grand événement sportif mondial',
body: 'Le comité international sollicite {COUNTRY} pour organiser une compétition planétaire dans quatre ans : prestige garanti, mais facture colossale pour les stades et transports.',
choices: [
{ text: 'Déposer une candidature grandiose avec villages olympiques durables', fx: { pop: 7, pib: 4, bud: -7 }, softDelta: 8, allyBoost: true },
{ text: 'Proposer une candidature sobre réutilisant 100 % des infrastructures existantes', fx: { pop: 4, pib: 3, bud: -2 }, softDelta: 5 },
{ text: 'Décliner et investir directement cet argent dans les clubs sportifs scolaires', fx: { pop: 4, pouv: 3, bud: 2 }, parlDelta: 2 }
]
},
{
cat: 'Éducation & Jeunesse',
title: 'Intégration des tuteurs IA dans les écoles et universités',
body: 'Les établissements de {COUNTRY} sont divisés : certains enseignants voient l’IA pédagogique comme un levier d’égalité des chances, d’autres craignent une perte d’esprit critique.',
choices: [
{ text: 'Déployer une IA éducative souveraine et gratuite dans tous les lycées', fx: { pib: 5, pop: 3, bud: -4 }, rndMonths: -1, softDelta: 2 },
{ text: 'Interdire l’IA avant le lycée et embaucher massivement des professeurs', fx: { pop: 6, pouv: 2, bud: -5, pib: 1 } },
{ text: 'Créer des filières d’excellence IA-ingénierie financées par les champions tech', fx: { pib: 6, bud: 2, pop: -2 }, rndDiscount: { pct: 18, turns: 4 } }
]
},
{
cat: 'Monnaie & Finance',
title: 'Lancement d’une monnaie numérique de banque centrale (MNBC)',
body: 'La Banque Centrale de {COUNTRY} est prête à lancer une version numérique instantanée de la devise nationale pour réduire les frais bancaires et contrer les crypto-actifs étrangers.',
choices: [
{ text: 'Déployer la MNBC grand public avec garantie stricte d’anonymat sur petits montants', fx: { pib: 5, bud: 4, pouv: 2, pop: 1 }, debtDelta: -2.5 },
{ text: 'Réserver la monnaie numérique aux échanges interbancaires et commerciaux', fx: { pib: 4, bud: 3, pop: 1 }, allyBoost: true },
{ text: 'Suspendre le projet pour défendre l’argent liquide et les banques commerciales', fx: { pop: 4, pouv: 2, pib: -1 } }
]
},
{
cat: 'Climat & Eau',
title: 'Stress hydrique estival et partage de l’eau douce',
body: 'Les nappes phréatiques de {COUNTRY} atteignent un niveau historiquement bas. Agriculteurs, industriels et communes se disputent les dernières réserves.',
choices: [
{ text: 'Construire des usines de dessalement solaires et recycler 80 % des eaux usées', fx: { pib: 4, pouv: 3, pop: 4, bud: -6 }, rndDiscount: { pct: 10, turns: 4 } },
{ text: 'Instaurer une tarification progressive pénalisant les gros consommateurs', fx: { bud: 4, pop: 2, pouv: -2, pib: -2 } },
{ text: 'Creuser des retenues collinaires pour sécuriser en priorité les récoltes nationales', fx: { pib: 3, pouv: 4, pop: -3, bud: -3 } }
]
},
{
cat: 'Démographie & Famille',
title: 'Chute de la natalité et vieillissement accéléré',
body: 'Les démographes alertent : sans inflexion rapide, la population active de {COUNTRY} diminuera fortement d’ici dix ans, pesant sur les retraites et la croissance.',
choices: [
{ text: 'Créer un grand plan natalité (crèches gratuites, allocations doublées, congé parental)', fx: { pop: 7, pouv: 5, bud: -6 } },
{ text: 'Ouvrir des visas de talents ciblés pour attirer ingénieurs, médecins et artisans', fx: { pib: 6, bud: 3, pop: -3 }, softDelta: 3 },
{ text: 'Miser sur la robotique industrielle et reculer progressivement l’âge de départ', fx: { bud: 6, pib: 4, pop: -6, pouv: -2 }, debtDelta: -3 }
]
},
{
cat: 'Dette & Souveraineté',
title: 'Opération d’emprunt citoyen pour racheter la dette détenue à l’étranger',
body: 'Le Trésor propose d’émettre des « Obligations Nationales » réservées aux épargnants de {COUNTRY} afin de rapatrier la dette souveraine et stabiliser les taux.',
choices: [
{ text: 'Lancer l’emprunt patriotique avec rendement défiscalisé attractif', fx: { bud: 3, pop: 4, pouv: 2 }, debtDelta: -5.5, parlDelta: 2 },
{ text: 'Utiliser les dividendes des entreprises publiques pour rembourser directement', fx: { bud: -3, pib: 2, pop: 2 }, debtDelta: -6.5 },
{ text: 'Privilégier un plan de croissance pour diluer la dette par le PIB', fx: { pib: 6, pouv: 3, bud: -4 }, debtDelta: 2 }
]
},
{
cat: 'Médias & Démocratie',
title: 'Vague de deepfakes politiques à l’approche des débats nationaux',
body: 'Des vidéos synthétiques hyperréalistes attribuant de faux propos aux dirigeants de {COUNTRY} deviennent virales en quelques heures sur les réseaux sociaux.',
choices: [
{ text: 'Imposer un tatouage cryptographique obligatoire sur tout contenu généré par IA', fx: { pop: 4, bud: -2, pib: 1 }, softDelta: 4, parlDelta: 3 },
{ text: 'Créer une agence de cyber-vérification dotée de pouvoirs de blocage immédiat', fx: { arm: 3, pop: -3, bud: -3 }, parlDelta: 2 },
{ text: 'Lancer un grand programme d’éducation aux médias sans censurer les plateformes', fx: { pop: 5, bud: -3 }, softDelta: 5 }
]
},
{
cat: 'Énergie du Futur',
title: 'Ruée sur l’hydrogène blanc naturel découvert en sous-sol',
body: 'Un forage exploratoire révèle une poche géologique d’hydrogène naturel renouvelable sous le territoire de {COUNTRY}, capable d’alimenter l’industrie lourde sans carbone.',
choices: [
{ text: 'Nationaliser l’exploitation et bâtir un réseau d’hydrogénoducs souverains', fx: { pib: 6, bud: -5, arm: 2, pop: 3 }, debtDelta: -2 },
{ text: 'Accorder des licences mixtes à nos champions énergétiques pour exporter vite', fx: { pib: 7, bud: 5, pop: 1 }, softDelta: 3 },
{ text: 'Co-développer la filière avec nos alliés scientifiques pour diviser les coûts', fx: { pib: 4, bud: -2, pouv: 2 }, allyBoost: true, rndMonths: -1 }
]
},
{
cat: 'Fiscalité Internationale',
title: 'Offensive coordonnée contre l’évasion fiscale et les paradis offshore',
body: 'Un consortium de journalistes révèle que plusieurs multinationales contournent l’impôt de {COUNTRY} via des sociétés écrans. L’opinion exige une réaction exemplaire.',
choices: [
{ text: 'Instaurer un impôt plancher sur le chiffre d’affaires local et geler les flux offshore', fx: { bud: 7, pop: 6, pib: -3 }, debtDelta: -4 },
{ text: 'Négocier un traité fiscal multilatéral harmonisé avec les grandes puissances', fx: { bud: 4, pop: 3, pib: 1 }, allyBoost: true, softDelta: 4 },
{ text: 'Proposer une amnistie de rapatriement des capitaux taxée à taux modéré', fx: { bud: 6, pib: 4, pop: -4 }, debtDelta: -3 }
]
},
{
cat: 'Culture & Numérique',
title: 'Bataille pour l’exception culturelle face aux plateformes de streaming',
body: 'Les studios de cinéma, éditeurs et créateurs de {COUNTRY} dénoncent la domination d’algorithmes étrangers qui marginalisent la production locale.',
choices: [
{ text: 'Obliger les plateformes à réinvestir 20 % de leurs revenus dans la création locale', fx: { pop: 5, pib: 3, bud: 2 }, softDelta: 6 },
{ text: 'Créer une grande plateforme culturelle publique ouverte à nos pays partenaires', fx: { pop: 4, bud: -4, pib: 2 }, softDelta: 7, allyBoost: true },
{ text: 'Alléger les taxes sur le numérique pour attirer les tournages internationaux', fx: { pib: 5, bud: 1, pop: -2 }, softDelta: 3 }
]
},
{
cat: 'Défense & Société',
title: 'Débat sur la création d’un service national universel ou de réserve citoyenne',
body: 'Face au retour des tensions géopolitiques, l’État-Major demande d’élargir la réserve opérationnelle de {COUNTRY} pour renforcer la résilience civile et militaire.',
choices: [
{ text: 'Instaurer une réserve citoyenne volontaire bien rémunérée (cyber, secours, défense)', fx: { arm: 5, pop: 4, bud: -4 }, parlDelta: 2 },
{ text: 'Rétablir un service militaire obligatoire de six mois pour toute une classe d’âge', fx: { arm: 9, pop: -5, bud: -5, pib: -2 }, defconDelta: 2 },
{ text: 'Privilégier une armée 100 % professionnelle hyper-robotisée sans conscription', fx: { arm: 6, pib: 2, bud: -6 }, rndDiscount: { pct: 12, turns: 4 } }
]
},
{
cat: 'Agriculture & Alimentation',
title: 'Révolution agritech : fermes verticales et protéines de synthèse',
body: 'Des startups biotechnologiques proposent de produire 30 % des légumes et protéines urbaines de {COUNTRY} dans des tours hydroponiques autonomes en eau.',
choices: [
{ text: 'Subventionner les fermes verticales urbaines pour garantir l’autonomie alimentaire', fx: { pouv: 5, pib: 4, bud: -4, pop: 1 }, rndDiscount: { pct: 10, turns: 4 } },
{ text: 'Protéger prioritairement l’agriculture paysanne et les terroirs traditionnels', fx: { pop: 6, pouv: 2, bud: -3 }, softDelta: 3 },
{ text: 'Créer un label double : agro-écologie rurale et agritech d’exportation', fx: { pib: 5, pop: 3, pouv: 3, bud: -4 } }
]
},
{
cat: 'Tourisme & Patrimoine',
title: 'Surtourisme dans les sites emblématiques de {COUNTRY}',
body: 'Les joyaux historiques et littoraux suffoquent sous l’afflux record de visiteurs : les recettes explosent, mais les habitants locaux dénoncent la hausse des prix et la saturation.',
choices: [
{ text: 'Instaurer des quotas journaliers et une taxe patrimoniale finançant les habitants', fx: { pop: 5, bud: 4, pouv: 2, pib: -1 }, softDelta: 3 },
{ text: 'Rediriger les flux vers des régions méconnues grâce à des pass ferroviaires', fx: { pib: 4, pop: 4, pouv: 2, bud: -3 }, softDelta: 4 },
{ text: 'Laisser le tourisme croître librement pour maximiser les devises étrangères', fx: { pib: 6, bud: 5, pop: -5, pouv: -3 } }
]
},
{
cat: 'Espace & Diplomatie',
title: 'Traité sur l’exploitation minière des astéroïdes et débris orbitaux',
body: 'L’ONU prépare un traité encadrant l’exploitation des ressources lunaires et le nettoyage des orbites basses. La voix de {COUNTRY} peut faire basculer le vote.',
choices: [
{ text: 'Défendre un fonds mondial partagé pour les ressources spatiales et nettoyer l’orbite', fx: { pop: 4, bud: -2 }, softDelta: 7, allyBoost: true, defconDelta: -2 },
{ text: 'Protéger la liberté d’exploitation commerciale pour nos propres industriels spatiaux', fx: { pib: 5, arm: 3, bud: 2 }, sp: { US: 4, CN: -2 } },
{ text: 'Proposer une agence orbitale commune avec nos alliés scientifiques', fx: { pib: 3, arm: 2, bud: -3 }, rndMonths: -1, allyBoost: true }
]
},
{
cat: 'Transports & Mobilité',
title: 'Renaissance des trains de nuit et liaisons ferroviaires transfrontalières',
body: 'Un collectif de régions demande la réouverture de lignes nocturnes à grande vitesse pour réduire les vols courts polluants et relier {CAPITAL} aux capitales voisines.',
choices: [
{ text: 'Investir dans une flotte moderne de trains de nuit électriques transfrontaliers', fx: { pop: 5, pouv: 3, pib: 3, bud: -5 }, softDelta: 4, logisticsFx: { id: 'night_rail_boom', title: 'Corridors Ferroviaires Modernisés', icon: '🚄', kind: 'rail', speedMult: 1.18, valueMult: 1.15, turns: 4, tone: 'good' } },
{ text: 'Taxer le kérosène sur les vols courts pour financer le rail sans creuser le déficit', fx: { bud: 4, pop: 2, pouv: -3, pib: 1 } },
{ text: 'Préserver la compétitivité de nos compagnies aériennes régionales', fx: { pib: 4, bud: 2, pop: -2 } }
]
},
{
cat: 'Justice & Transparence',
title: 'Statut constitutionnel des lanceurs d’alerte et lutte anticorruption',
body: 'Une affaire de marchés publics truqués secoue la presse. Les associations civiques réclament une haute autorité indépendante protégée par la loi.',
choices: [
{ text: 'Créer une haute autorité anticorruption indépendante avec prime aux lanceurs d’alerte', fx: { pop: 7, bud: 4, pib: 1 }, softDelta: 5, parlDelta: 3 },
{ text: 'Renforcer les audits internes des ministères sans exposer les secrets d’État', fx: { bud: 3, arm: 2, pop: -1 } },
{ text: 'Digitaliser 100 % des appels d’offres publics en open-data vérifiable', fx: { bud: 5, pib: 3, pop: 4 }, debtDelta: -2 }
]
},
{
cat: 'Innovation & Startups',
title: 'Exode des startups deep-tech vers les fonds étrangers',
body: 'Faute de capital-risque tardif suffisant, plusieurs pépites d’IA et de robotique nées à {COUNTRY} envisagent de transférer leur siège social outre-Atlantique.',
choices: [
{ text: 'Créer un méga-fonds souverain d’amorçage co-financé par les assureurs nationaux', fx: { pib: 6, bud: -4, pop: 2 }, rndDiscount: { pct: 16, turns: 5 } },
{ text: 'Instaurer un droit de veto stratégique sur les rachats technologiques sensibles', fx: { arm: 4, pop: 3, pib: -2 }, sp: { US: -3, CN: -3 } },
{ text: 'Simplifier drastiquement la fiscalité des stock-options et des jeunes entreprises', fx: { pib: 6, bud: -2, pop: -2, pouv: 1 } }
]
},
{
cat: 'Diplomatie Culturelle',
title: 'Demande internationale de restitution d’œuvres patrimoniales',
body: 'Plusieurs États partenaires demandent officiellement la restitution d’artefacts historiques conservés dans les grands musées de {CAPITAL}.',
choices: [
{ text: 'Organiser des restitutions solennelles accompagnées de partenariats muséaux durables', fx: { pop: 2, bud: -1 }, softDelta: 8, allyBoost: true },
{ text: 'Proposer des prêts tournants longue durée et des répliques numériques 3D', fx: { pop: 3, pib: 1 }, softDelta: 4 },
{ text: 'Réaffirmer l’inaliénabilité juridique des collections nationales', fx: { pop: 4, arm: 1 }, softDelta: -3 }
]
},
{
cat: 'Énergie & Industrie',
title: 'Déploiement de petits réacteurs modulaires (SMR) près des zones industrielles',
body: 'Les sidérurgistes et chimistes de {COUNTRY} réclament une chaleur industrielle décarbonée disponible 24h/24 grâce aux micro-réacteurs de nouvelle génération.',
choices: [
{ text: 'Lancer une série industrielle de SMR souverains avec sûreté passive renforcée', fx: { pib: 7, arm: 2, bud: -6, pop: -1 }, rndMonths: -1 },
{ text: 'Coupler solaire géant, géothermie profonde et méga-batteries sodium-ion', fx: { pib: 4, pop: 5, pouv: 2, bud: -5 } },
{ text: 'Sécuriser des contrats d’importation électrique à long terme avec nos voisins', fx: { bud: 2, pouv: 3, pib: 2 }, allyBoost: true }
]
},
{
cat: 'Cybersécurité & Défense',
title: 'Doctrine de cyber-riposte active face aux groupes rançonneurs',
body: 'Des syndicats cybercriminels étrangers paralysent chaque mois des PME de {COUNTRY}. Les services demandent l’autorisation de mener des contre-opérations offensives.',
choices: [
{ text: 'Autoriser la cyber-défense active et neutraliser leurs serveurs à la source', fx: { arm: 5, pib: 3, bud: -3 }, defconDelta: 2 },
{ text: 'Distribuer un bouclier cyber public gratuit à toutes les PME et collectivités', fx: { pib: 4, pop: 4, bud: -4 } },
{ text: 'Monter un centre conjoint de cyber-police avec nos nations alliées', fx: { arm: 3, pib: 2, bud: -2 }, allyBoost: true, softDelta: 3 }
]
},
{
cat: 'Villes & Écologie',
title: 'Plan national d’adaptation des métropoles aux canicules de 45 °C',
body: 'Les étés extrêmes menacent la productivité urbaine et la santé des seniors. Les maires de {COUNTRY} réclament un financement pluriannuel d’adaptation.',
choices: [
{ text: 'Végétaliser massivement les villes, rénover les écoles et créer des réseaux de froid', fx: { pop: 7, pouv: 3, bud: -5, pib: 2 } },
{ text: 'Adapter les horaires de travail et financer des climatiseurs sobres pour les vulnérables', fx: { pouv: 4, pop: 4, bud: -3, pib: 1 } },
{ text: 'Confier l’adaptation aux collectivités locales pour préserver le budget central', fx: { bud: 4, pop: -4, pouv: -2 } }
]
},
{
cat: 'Maritime & Océans',
title: 'Modernisation automatisée des grands ports de commerce',
body: 'Les terminaux portuaires de {COUNTRY} perdent des parts de marché face aux méga-ports robotisés étrangers, mais les dockers craignent des suppressions d’emplois.',
choices: [
{ text: 'Automatiser les quais tout en garantissant la reconversion salariale des dockers', fx: { pib: 6, pop: 2, bud: -5 }, logisticsFx: { id: 'smart_ports', title: 'Ports Intelligents Haute Cadence', icon: '⚓', kind: 'strait', straits: [], speedMult: 1.2, valueMult: 1.18, turns: 4, tone: 'good' } },
{ text: 'Accélérer la robotisation complète pour devenir le hub le plus compétitif', fx: { pib: 8, bud: 2, pop: -5, pouv: -2 } },
{ text: 'Moderniser les grues sans automatisation totale pour préserver la paix sociale', fx: { pop: 4, pib: 2, bud: -2 } }
]
},
{
cat: 'Science & Océanographie',
title: 'Expédition scientifique internationale sur le climat polaire',
body: 'Des instituts renommés proposent à {COUNTRY} de co-diriger une station dérivante de recherche climatique en Arctique et Antarctique.',
choices: [
{ text: 'Prendre la tête de la mission avec un navire océanographique de pointe', fx: { bud: -4, pop: 4, pib: 2 }, softDelta: 6, rndMonths: -1, allyBoost: true },
{ text: 'Participer modestement via des capteurs satellitaires partagés', fx: { bud: -1, pib: 1 }, softDelta: 3, rndDiscount: { pct: 10, turns: 4 } },
{ text: 'Réorienter ces crédits vers la recherche industrielle appliquée', fx: { pib: 4, bud: 2, pop: -1 } }
]
},
{
cat: 'Retraites & Épargne',
title: 'Réforme de l’épargne longue et fonds de pension souverains',
body: 'L’épargne des ménages de {COUNTRY} dort sur des comptes peu rémunérés alors que nos entreprises manquent de capitaux patients pour se développer.',
choices: [
{ text: 'Créer un livret souverain « Industrie & Climat » garanti par l’État à taux bonifié', fx: { pouv: 4, pib: 5, pop: 4, bud: -2 }, debtDelta: -3 },
{ text: 'Encourager des fonds de pension par capitalisation investis sur la bourse nationale', fx: { pib: 7, bud: 3, pop: -3 } },
{ text: 'Renforcer la solidarité par répartition en taxant davantage les dividendes', fx: { pop: 5, pouv: 4, bud: 2, pib: -3 } }
]
},
{
cat: 'Diplomatie & Médiation',
title: 'Rôle de médiateur neutre dans un conflit commercial régional',
body: 'Deux puissances régionales en plein bras de fer douanier demandent à {COUNTRY} d’accueillir des pourparlers secrets à {CAPITAL}.',
choices: [
{ text: 'Accueillir les négociations et garantir un compromis gagnant-gagnant', fx: { pop: 3, pib: 3, bud: -1 }, softDelta: 7, allyBoost: true, defconDelta: -3 },
{ text: 'Tirer parti de la médiation pour signer des contrats préférentiels pour nos firmes', fx: { pib: 6, bud: 4 }, softDelta: 2 },
{ text: 'Refuser de s’impliquer pour éviter toute friction diplomatique', fx: { bud: 1, pop: -1 } }
]
},
{
cat: 'Santé Publique',
title: 'Plan d’urgence contre les déserts médicaux ruraux',
body: 'Dans plusieurs provinces éloignées de {CAPITAL}, les délais pour consulter un médecin dépassent quatre mois, nourrissant un profond sentiment d’abandon.',
choices: [
{ text: 'Ouvrir des maisons de santé publiques et des cabines de télémédecine assistées', fx: { pop: 7, pouv: 3, bud: -5 } },
{ text: 'Instaurer des primes d’installation exonérées d’impôt en zone rurale', fx: { pop: 5, bud: -3, pib: 1 } },
{ text: 'Former deux fois plus de médecins et d’infirmiers en pratique avancée', fx: { pop: 4, pib: 2, bud: -4 }, parlDelta: 3 }
]
},
{
cat: 'Industrie Spatiale',
title: 'Tourisme suborbital et lanceurs réutilisables privés',
body: 'Une jeune entreprise aérospatiale de {COUNTRY} vient de réussir l’atterrissage vertical de son premier étage de fusée et demande un contrat public d’ancrage.',
choices: [
{ text: 'Commander dix lancements institutionnels pour sécuriser la filière souveraine', fx: { pib: 5, arm: 4, bud: -5 }, softDelta: 4, rndMonths: -1 },
{ text: 'Ouvrir le pas de tir aux clients commerciaux internationaux contre redevances', fx: { pib: 6, bud: 4 }, softDelta: 3 },
{ text: 'Exiger un cahier des charges écologique strict avant tout financement public', fx: { pop: 4, bud: 1, pib: -1 }, softDelta: 2 }
]
},
{
cat: 'Commerce & Consommation',
title: 'Loi sur le droit à la réparation et la fin de l’obsolescence programmée',
body: 'Les associations de consommateurs de {COUNTRY} réclament des garanties de cinq ans sur l’électronique et l’électroménager afin de protéger le pouvoir d’achat.',
choices: [
{ text: 'Adopter le droit à la réparation universel et un bonus réparation pour les ménages', fx: { pouv: 6, pop: 6, bud: -3, pib: -1 }, softDelta: 3 },
{ text: 'Négocier un indice de durabilité progressif avec les fabricants industriels', fx: { pouv: 3, pop: 3, pib: 2 } },
{ text: 'Créer une filière nationale de reconditionnement industriel exportatrice', fx: { pib: 5, pouv: 4, bud: -2, pop: 3 } }
]
}
];
const URGENT_DISPATCHES = [
{
source: 'DÉPÊCHE URGENTE · MARCHÉS',
title: 'Attaque spéculative sur les obligations souveraines',
body: 'Les taux d’emprunt de {COUNTRY} bondissent brutalement à l’ouverture des places financières. Les banques réclament une déclaration immédiate.',
choices: [
{ text: 'Annoncer un gel budgétaire d’urgence pour rassurer les marchés', fx: { bud: 6, pib: 2, pop: -6, pouv: -4 } },
{ text: 'Intervenir via le fonds souverain national et taxer les flux spéculatifs', fx: { pop: 4, bud: -5, pib: -2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · ÉNERGIE',
title: 'Sabotage d’un terminal gazier stratégique',
body: 'Une explosion nocturne paralyse l’un des principaux points d’entrée énergétiques du pays.',
choices: [
{ text: 'Mobiliser les réserves stratégiques et protéger tous les sites par l’armée', fx: { arm: -2, bud: -5, pouv: 2 } },
{ text: 'Rationaliser la consommation industrielle le temps des réparations', fx: { pib: -5, bud: 2, pop: -3 } }
]
},
{
source: 'DÉPÊCHE URGENTE · CYBER',
title: 'Paralysie informatique des hôpitaux de {CAPITAL}',
body: 'Un rançongiciel massif bloque les dossiers patients et les urgences dans douze établissements.',
choices: [
{ text: 'Débloquer des fonds de reconstruction et refuser toute rançon', fx: { bud: -5, arm: 3, pop: 3 } },
{ text: 'Négocier discrètement la clé de déchiffrement pour sauver l’activité', fx: { bud: -4, pop: -4, arm: -3 } }
]
},
{
source: 'DÉPÊCHE URGENTE · FRONTIÈRE',
title: 'Accrochage armé entre patrouilles frontalières',
body: 'Des tirs de sommation ont dégénéré à la frontière orientale. L’opinion exige une réaction ferme.',
choices: [
{ text: 'Mettre les garnisons frontalières en état d’alerte maximale', fx: { arm: 4, bud: -3, pop: 2 } },
{ text: 'Ouvrir immédiatement une ligne rouge diplomatique pour désamorcer', fx: { pop: -1, pib: 2 }, allyBoost: true }
]
},
{
source: 'DÉPÊCHE URGENTE · SOCIAL',
title: 'Blocage général des raffineries et dépôts de carburant',
body: 'Plus d’une station-service sur deux est déjà à sec. L’économie risque l’asphyxie sous 48 heures.',
choices: [
{ text: 'Réquisitionner les dépôts par les forces de sécurité', fx: { pib: 3, pop: -7, arm: 2 } },
{ text: 'Accorder une hausse salariale sectorielle pour lever les piquets', fx: { pouv: 4, pop: 4, bud: -6 } }
]
},
{
source: 'DÉPÊCHE URGENTE · RENSEIGNEMENT',
title: 'Fuite de câbles diplomatiques confidentiels',
body: 'Des révélations compromettantes sur les tractations secrètes de {PALACE} font la une de la presse européenne.',
choices: [
{ text: 'Assumer une ligne de fermeté et limoger les responsables administratifs', fx: { pop: -3, arm: 2 } },
{ text: 'Présenter des excuses diplomatiques publiques aux partenaires', fx: { pop: -2, bud: -1 }, allyBoost: true }
]
},
{
source: 'DÉPÊCHE URGENTE · CLIMAT',
title: 'Inondations majeures dans un bassin industriel',
body: 'Des crues centennales submergent des dizaines d’usines et de communes.',
choices: [
{ text: 'Décréter l’état de catastrophe naturelle et indemniser intégralement', fx: { pop: 6, bud: -7, pib: -2 } },
{ text: 'Déployer le génie militaire avec une aide financière limitée', fx: { arm: -1, bud: -3, pop: 1 } }
]
},
{
source: 'DÉPÊCHE URGENTE · BANQUE CENTRALE',
title: 'Panique boursière après une faillite outre-Atlantique',
body: 'Les valeurs bancaires européennes chutent brutalement en séance.',
choices: [
{ text: 'Garantir publiquement tous les dépôts bancaires nationaux', fx: { pop: 4, pib: 2, bud: -5 } },
{ text: 'Suspendre temporairement les cotations les plus exposées', fx: { pib: -3, bud: 1 } }
]
},
{
source: 'DÉPÊCHE URGENTE · DÉFENSE',
title: 'Explosion accidentelle dans un dépôt de munitions',
body: 'Un incendie détruit un stock important d’obus et blesse plusieurs militaires.',
choices: [
{ text: 'Lancer une commande de remplacement en urgence absolue', fx: { arm: 3, bud: -6 } },
{ text: 'Diligenter une commission d’enquête et reporter les livraisons', fx: { arm: -5, pop: 2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · INFLATION',
title: 'Flambée brutale des tarifs du fret maritime',
body: 'Des tensions dans les détroits mondiaux doublent le coût des marchandises importées.',
choices: [
{ text: 'Subventionner temporairement les importations vitales', fx: { pouv: 4, bud: -6 } },
{ text: 'Encourager la substitution par la production nationale', fx: { pib: 4, pouv: -5 } }
]
},
{
source: 'DÉPÊCHE URGENTE · AVIATION',
title: 'Grève surprise du contrôle aérien européen',
body: 'Des milliers de vols sont annulés au-dessus de {COUNTRY}, paralysant les déplacements d’affaires.',
choices: [
{ text: 'Imposer un service minimum légal par ordonnance', fx: { pib: 3, pop: -4 } },
{ text: 'Céder sur les effectifs et les plannings', fx: { pop: 3, bud: -4 } }
]
},
{
source: 'DÉPÊCHE URGENTE · ESPIONNAGE',
title: 'Arrestation d’une taupe au sein de {PALACE}',
body: 'Un conseiller haut placé transmettait les comptes rendus de défense à l’étranger.',
choices: [
{ text: 'Procès public exemplaire et durcissement des habilitations', fx: { arm: 4, pop: 3 }, sp: { RU: -5 } },
{ text: 'Échange discret de prisonniers sans publicité', fx: { bud: 1, arm: -2 }, sp: { RU: 3 } }
]
},
{
source: 'DÉPÊCHE URGENTE · SANTÉ',
title: 'Alerte sanitaire sur un variant hivernal virulent',
body: 'Les services hospitaliers constatent une hausse rapide des admissions respiratoires.',
choices: [
{ text: 'Financer des campagnes de prévention et masques gratuits', fx: { pop: 3, bud: -4, pib: -1 } },
{ text: 'Éviter toute restriction pour préserver l’activité économique', fx: { pib: 3, pop: -4 } }
]
},
{
source: 'DÉPÊCHE URGENTE · RÉSEAU ÉLECTRIQUE',
title: 'Risque de coupure électrique tournante ce soir',
body: 'La vague de froid pousse le réseau de transport à la limite de l’effondrement.',
choices: [
{ text: 'Importer de l’électricité à prix d’or chez les voisins', fx: { pop: 3, bud: -6 } },
{ text: 'Délester temporairement les zones industrielles nocturnes', fx: { pib: -4, pop: -2, bud: 2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · PRESSE',
title: 'Scandale politico-financier touchant un ministre clé',
body: 'Un quotidien d’investigation révèle des conflits d’intérêts majeurs au sein du gouvernement.',
choices: [
{ text: 'Exiger la démission immédiate du ministre', fx: { pop: 4, bud: -1 } },
{ text: 'Défendre la solidarité gouvernementale en attendant la justice', fx: { pop: -7, pib: 1 } }
]
},
{
source: 'DÉPÊCHE URGENTE · RAIL',
title: 'Incident ferroviaire majeur sur un corridor fret',
body: 'Un pont stratégique est endommagé, coupant l’axe commercial nord-sud.',
choices: [
{ text: 'Mobiliser le génie et des crédits d’urgence pour réparer en un temps record', fx: { bud: -5, pib: 2, pop: 2 } },
{ text: 'Dévier le trafic par la route le temps des travaux classiques', fx: { pib: -4, pouv: -2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · TÉLÉCOMS',
title: 'Panne nationale d’un opérateur mobile principal',
body: 'Les paiements par carte et les appels d’urgence sont perturbés dans la moitié du pays.',
choices: [
{ text: 'Sanctionner lourdement l’opérateur et imposer une redondance publique', fx: { pop: 4, bud: 2, pib: -2 } },
{ text: 'Coordonner une cellule de crise technique sans sanction', fx: { pib: 1, pop: -2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · MER',
title: 'Marée noire menaçant le littoral touristique',
body: 'Un pétrolier en avarie dérive dangereusement vers les côtes.',
choices: [
{ text: 'Envoyer immédiatement la flotte nationale et des remorqueurs', fx: { arm: -2, bud: -5, pop: 5 } },
{ text: 'Facturer l’intervention à l’armateur avec moyens civils limités', fx: { bud: 1, pop: -5, pib: -3 } }
]
},
{
source: 'DÉPÊCHE URGENTE · INDUSTRIE',
title: 'Menace de délocalisation d’un fleuron technologique',
body: 'La direction menace de transférer son siège vers l’Amérique du Nord en raison de la fiscalité.',
choices: [
{ text: 'Accorder une subvention ciblée pour maintenir les centres en {COUNTRY}', fx: { pib: 4, bud: -5, pop: -2 } },
{ text: 'Conditionner tout marché public au maintien des emplois', fx: { pop: 4, pib: -2 }, sp: { US: -3 } }
]
},
{
source: 'DÉPÊCHE URGENTE · MONNAIE',
title: 'Hausse brutale du prix des carburants à la pompe',
body: 'Des mouvements spontanés d’automobilistes réapparaissent aux ronds-points.',
choices: [
{ text: 'Baisser immédiatement les taxes sur les carburants', fx: { pouv: 6, pop: 5, bud: -7 } },
{ text: 'Accélérer les aides aux transports collectifs uniquement', fx: { bud: -3, pop: -4, pouv: -2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · ARMÉE',
title: 'Exercice massif imprévu d’une puissance voisine',
body: 'Des colonnes blindées manœuvrent à moins de trente kilomètres de nos frontières.',
choices: [
{ text: 'Déployer nos propres unités blindées en miroir', fx: { arm: 4, bud: -4, pop: 2 } },
{ text: 'Demander une réunion d’urgence des ambassadeurs européens', fx: { pop: -1 }, allyBoost: true }
]
},
{
source: 'DÉPÊCHE URGENTE · AGROALIMENTAIRE',
title: 'Rappel massif de lots contaminés dans les supermarchés',
body: 'La confiance des consommateurs vacille face aux défaillances des contrôles sanitaires.',
choices: [
{ text: 'Doubler les inspecteurs sanitaires publics et punir les fraudeurs', fx: { pop: 5, bud: -4, pib: -1 } },
{ text: 'Confier l’audit aux filières professionnelles', fx: { bud: 1, pop: -4 } }
]
},
{
source: 'DÉPÊCHE URGENTE · SÉNAT / PARLEMENT',
title: 'Motion de censure déposée par l’opposition',
body: 'Le vote aura lieu dans quarante-huit heures. La majorité parlementaire est suspendue à quelques voix.',
choices: [
{ text: 'Conclure un compromis budgétaire avec le groupe charnière', fx: { pop: 3, bud: -4, pib: 1 } },
{ text: 'Engager l’épreuve de force et menacer de dissolution', fx: { arm: 2, pop: -3, pib: 2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · DIPLOMATIE',
title: 'Ultimatum commercial de Washington ou Pékin sur nos tarifs',
body: 'Un partenaire extraeuropéen menace de taxer nos exportations phares d’ici la fin du mois.',
choices: [
{ text: 'Répondre par des contre-mesures douanières symétriques', fx: { pop: 4, pib: -3, arm: 2 }, sp: { US: -4, CN: -4 } },
{ text: 'Négocier des concessions sectorielles pour sauver les exportations', fx: { pib: 4, pop: -3 }, sp: { US: 4, CN: 4 } }
]
},
{
source: 'DÉPÊCHE URGENTE · ESPACE',
title: 'Perte de contact avec un satellite militaire de reconnaissance',
body: 'Les stations au sol signalent un brouillage intense au-dessus de l’hémisphère nord. L’état-major suspecte un tir cyber-orbital.',
choices: [
{ text: 'Lancer un satellite de secours et activer les contre-mesures électroniques', fx: { arm: 4, bud: -6 } },
{ text: 'Basculer sur les liaisons alliées et ouvrir une enquête internationale', fx: { bud: -2, arm: -1 }, allyBoost: true }
]
},
{
source: 'DÉPÊCHE URGENTE · MARITIME',
title: 'Arraisonnement d’un navire marchand battant pavillon national',
body: 'Une flottille étrangère a immobilisé un cargo transportant des composants industriels stratégiques.',
choices: [
{ text: 'Dépêcher immédiatement une frégate pour exiger la libération du navire', fx: { arm: 3, pop: 5, bud: -4 } },
{ text: 'Saisir les canaux diplomatiques et menacer de sanctions financières', fx: { pib: -2, pop: -2, bud: 1 }, allyBoost: true }
]
},
{
source: 'DÉPÊCHE URGENTE · CLIMAT',
title: 'Canicule historique paralysant les centrales et l’agriculture',
body: 'Les températures dépassent tous les records saisonniers, faisant chuter le débit des fleuves et la production électrique.',
choices: [
{ text: 'Déclencher un fonds d’urgence agricole et subventionner les factures', fx: { pop: 5, pouv: 4, bud: -6 } },
{ text: 'Instaurer des restrictions strictes d’eau et d’énergie sur l’industrie', fx: { bud: 2, pib: -4, pop: -3 } }
]
},
{
source: 'DÉPÊCHE URGENTE · ESPIONNAGE',
title: 'Compromission des messageries du ministère des Finances',
body: 'Un groupe d’espionnage étatique a exfiltré les projections budgétaires et les appels d’offres stratégiques.',
choices: [
{ text: 'Isoler totalement les serveurs publics et mobiliser la cyberdéfense', fx: { arm: 4, bud: -5, pib: -2 } },
{ text: 'Appliquer des correctifs discrets sans suspendre les opérations bancaires', fx: { pib: 2, arm: -3, pop: -2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · INDUSTRIE',
title: 'Faillite éclair du principal fournisseur de semi-conducteurs',
body: 'L’arrêt brutal des livraisons menace de bloquer les chaînes de montage aéronautiques et automobiles sous dix jours.',
choices: [
{ text: 'Recapitaliser l’entreprise par la banque publique d’investissement', fx: { pib: 4, pop: 3, bud: -6 } },
{ text: 'Ouvrir des importations d’urgence hors droits de douane', fx: { pib: 2, pouv: 2, arm: -2 }, sp: { US: 3, CN: 3 } }
]
},
{
source: 'DÉPÊCHE URGENTE · PAIX',
title: 'Initiative surprise de cessez-le-feu et de désarmement régional',
body: 'Un groupe de puissances neutres invite {COUNTRY} à co-signer un moratoire immédiat sur les essais de missiles.',
choices: [
{ text: 'Co-signer le moratoire pour renforcer notre crédibilité diplomatique', fx: { pop: 5, bud: 2, arm: -2 }, allyBoost: true },
{ text: 'Décliner l’offre afin de préserver notre supériorité stratégique', fx: { arm: 5, pop: -2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · BOURSE',
title: 'Krach éclair algorithmique sur la place financière de {CAPITAL}',
body: 'En douze minutes, des ordres automatisés font plonger l’indice national de 9 %. Les grandes entreprises réclament une suspension des cotations.',
choices: [
{ text: 'Activer le coupe-circuit boursier et injecter des liquidités de stabilisation', fx: { pib: 4, bud: -5, pop: 2 } },
{ text: 'Laisser les marchés purger la spéculation et taxer le trading haute fréquence', fx: { bud: 4, pop: 4, pib: -4 } }
]
},
{
source: 'DÉPÊCHE URGENTE · ÉNERGIE',
title: 'Blackout partiel sur le réseau haute tension national',
body: 'Une surcharge en cascade prive plusieurs métropoles de courant en pleine heure de pointe. La population attend une réponse rapide.',
choices: [
{ text: 'Engager des travaux d’urgence et indemniser les ménages touchés', fx: { pop: 4, pouv: 3, bud: -6 } },
{ text: 'Prioriser l’alimentation des usines, hôpitaux et bases militaires', fx: { pib: 3, arm: 2, pop: -4 } }
]
},
{
source: 'DÉPÊCHE URGENTE · RENSEIGNEMENT',
title: 'Fuite massive de dossiers confidentiels dans la presse internationale',
body: 'Des câbles diplomatiques sensibles impliquant {COUNTRY} circulent en ligne, embarrassant plusieurs chancelleries partenaires.',
choices: [
{ text: 'Assumer une transparence maîtrisée et renouveler nos garanties aux alliés', fx: { pop: 3, bud: -2 }, softDelta: 3, allyBoost: true },
{ text: 'Lancer une purge sécuritaire interne et verrouiller les accès classifiés', fx: { arm: 4, pop: -4, bud: -2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · MARITIME',
title: 'Intrusion répétée dans notre zone économique exclusive',
body: 'Des navires de recherche et patrouilleurs étrangers cartographient nos fonds marins sans autorisation.',
choices: [
{ text: 'Escorter fermement les intrus hors de nos eaux et renforcer la flotte', fx: { arm: 4, pop: 4, bud: -4 }, defconDelta: 3 },
{ text: 'Déposer une plainte officielle à l’ONU et coordonner une réponse régionale', fx: { pop: 1, bud: -1 }, softDelta: 3, allyBoost: true }
]
},
{
source: 'DÉPÊCHE URGENTE · RESSOURCES',
title: 'Découverte d’un gisement majeur de lithium et de métaux critiques',
body: 'Des géologues confirment un filon stratégique sur le territoire de {COUNTRY}, suscitant immédiatement la convoitise des industriels.',
choices: [
{ text: 'Exploiter le gisement sous licence publique pour doper le Trésor et la R&D', fx: { bud: 7, pib: 5, pop: 2 }, rndDiscount: { pct: 15, turns: 5 } },
{ text: 'Encadrer strictement l’extraction par des normes environnementales locales', fx: { pop: 6, pib: 2, bud: 2 }, softDelta: 3 }
]
},
{
source: 'DÉPÊCHE URGENTE · AGENCES DE NOTATION',
title: 'Mise sous surveillance négative de la dette souveraine',
body: 'Les agences internationales menacent d’abaisser la note financière de {COUNTRY} si aucune trajectoire crédible n’est présentée ce mois-ci.',
choices: [
{ text: 'Présenter un pacte de sérieux budgétaire pour défendre la note souveraine', fx: { bud: 6, pib: 2, pop: -5, pouv: -3 } },
{ text: 'Rejeter le diktat des agences et maintenir l’investissement productif', fx: { pop: 4, pib: 3, bud: -4 } }
]
},
{
source: 'DÉPÊCHE URGENTE · LOGISTIQUE MARITIME',
title: 'Sécheresse historique sur le Canal de Panama',
body: 'Le niveau critique du lac Gatún réduit de moitié le tirant d’eau à Panama : les porte-conteneurs entre Atlantique et Pacifique doivent contourner l’Amérique par le Cap Horn.',
choices: [
{ text: 'Co-financer un pont ferroviaire interocéanique et des réserves d’eau (-4 % Bud)', fx: { bud: -4, pib: 2, pouv: 1 }, logisticsFx: { id: 'panama_drought', title: 'Restriction Panama (atténuée)', icon: '🌵', kind: 'strait', straits: ['panama'], speedMult: 0.85, valueMult: 0.90, turns: 2, tone: 'warn' } },
{ text: 'Laisser les armateurs contourner par le Cap Horn (surcoût fret mondial)', fx: { pib: -2, pouv: -2 }, logisticsFx: { id: 'panama_drought', title: 'Sécheresse Canal de Panama', icon: '🌵', kind: 'strait', straits: ['panama'], severe: true, speedMult: 0.72, valueMult: 0.76, turns: 4, tone: 'bad' } }
]
},
{
source: 'DÉPÊCHE URGENTE · MER ROUGE',
title: 'Attaques de drones sur les cargos à Bab el-Mandeb',
body: 'Des tirs de missiles maritimes menacent le passage entre Suez et l’océan Indien. Les assureurs détournent les flottes marchandes autour du Cap de Bonne-Espérance.',
choices: [
{ text: 'Déployer une frégate d’escorte pour maintenir le corridor ouvert (-4 % Bud, -2 % Arm)', fx: { bud: -4, arm: -2, pib: 2 }, defconDelta: 2, logisticsFx: { id: 'red_sea_piracy', title: 'Escorte Mer Rouge (ralenti)', icon: '⚓', kind: 'strait', straits: ['bab_el_mandeb'], speedMult: 0.82, valueMult: 0.88, turns: 2, tone: 'warn' } },
{ text: 'Dérouter toute la flotte marchande via le Cap de Bonne-Espérance', fx: { pib: -2, pouv: -2, pop: 1 }, logisticsFx: { id: 'red_sea_piracy', title: 'Insécurité Bab el-Mandeb', icon: '🏴‍☠️', kind: 'strait', straits: ['bab_el_mandeb', 'suez'], severe: true, speedMult: 0.70, valueMult: 0.75, turns: 4, tone: 'bad' } }
]
},
{
source: 'DÉPÊCHE URGENTE · FRET FERROVIAIRE',
title: 'Grève coordonnée des chemins de fer transfrontaliers',
body: 'Les syndicats ferroviaires paralysent les principaux corridors terrestres continentaux de {COUNTRY}, bloquant les trains de fret et forçant le report sur les ports et l’aérien.',
choices: [
{ text: 'Négocier un accord salarial d’urgence pour rouvrir immédiatement le rail (-4 % Bud)', fx: { bud: -4, pop: 3, pouv: 2 }, logisticsFx: { id: 'rail_strike', title: 'Reprise ferroviaire rapide', icon: '🚂', kind: 'rail', speedMult: 0.90, valueMult: 0.92, turns: 1, tone: 'warn' } },
{ text: 'Tenir bon face au blocage et reporter le fret sur la mer et le ciel', fx: { pop: -4, bud: 2, pib: -2 }, logisticsFx: { id: 'rail_strike', title: 'Grève Ferroviaire Continentale', icon: '🚧', kind: 'rail', severe: true, speedMult: 0.56, valueMult: 0.65, turns: 4, tone: 'bad' } }
]
},
{
source: 'DÉPÊCHE URGENTE · ESPACE AÉRIEN',
title: 'Tempête géomagnétique & restrictions d’espace aérien',
body: 'Une éruption solaire couplée à des exercices militaires oblige les vols cargos longue distance à contourner les corridors polaires et à allonger leurs trajectoires.',
choices: [
{ text: 'Activer les balises satellitaires souveraines pour guider les vols cargos (-3 % Bud)', fx: { bud: -3, pib: 1 }, logisticsFx: { id: 'air_storm', title: 'Déroutements aériens mineurs', icon: '📡', kind: 'air', speedMult: 0.86, valueMult: 0.90, turns: 2, tone: 'warn' } },
{ text: 'Ralentir le fret aérien le temps que la magnétosphère se stabilise', fx: { pib: -2, pouv: -1 }, logisticsFx: { id: 'air_storm', title: 'Tempête Solaire & Ciel Restreint', icon: '🌩️', kind: 'air', severe: true, speedMult: 0.68, valueMult: 0.74, turns: 3, tone: 'bad' } }
]
},
{
source: 'DÉPÊCHE URGENTE · INDO-PACIFIQUE',
title: 'Super-typhon sur Malacca et la Mer de Chine',
body: 'Un cyclone majeur paralyse les ports de Singapour et du détroit de Malacca, forçant les porte-conteneurs à contourner par les détroits de la Sonde et de Lombok.',
choices: [
{ text: 'Mobiliser la logistique d’urgence et les stocks stratégiques (-3 % Bud)', fx: { bud: -3, pouv: 1 }, logisticsFx: { id: 'pacific_typhoon', title: 'Houle en Mer de Chine', icon: '🌀', kind: 'strait', straits: ['malacca'], speedMult: 0.80, valueMult: 0.86, turns: 2, tone: 'warn' } },
{ text: 'Dérouter les lignes Indo-Pacifique par les détroits de la Sonde et Lombok', fx: { pib: -2, pouv: -2 }, logisticsFx: { id: 'pacific_typhoon', title: 'Super-Typhon Malacca', icon: '🌀', kind: 'strait', straits: ['malacca', 'taiwan'], severe: true, speedMult: 0.72, valueMult: 0.76, turns: 3, tone: 'bad' } }
]
},
{
source: 'DÉPÊCHE URGENTE · CORRIDORS STRATÉGIQUES',
title: 'Sommet Mondial des Corridors Verts & Douanes Numériques',
body: 'Un consortium international propose à {COUNTRY} d’unifier les formalités douanières maritimes, ferroviaires et aériennes pour fluidifier tous les échanges.',
choices: [
{ text: 'Ratifier le protocole et moderniser ports, rails et hubs aériens (-4 % Bud)', fx: { bud: -4, pib: 3, pouv: 2 }, softDelta: 3, logisticsFx: { id: 'green_corridor', title: 'Corridors Numériques Accélérés', icon: '⚡', kind: 'global', speedMult: 1.24, valueMult: 1.22, turns: 5, tone: 'good' } },
{ text: 'Maintenir les contrôles nationaux stricts sans investissement supplémentaire', fx: { pop: 1, bud: 2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · ABYSSES',
title: 'Rupture simultanée sur un faisceau de câbles sous-marins',
body: 'Trois artères fibre majeures subissent une chute de signal simultanée à 2 400 m de profondeur. Les paiements interbancaires de {COUNTRY} ralentissent dangereusement.',
choices: [
{ text: 'Mobiliser nos navires câbliers et rerouter le trafic par satellite en urgence (-5 % Bud)', fx: { bud: -5, pib: 2, pop: 2, arm: 2 } },
{ text: 'Activer les protocoles de rationnement bande passante et enquêter', fx: { pib: -3, bud: 1, pop: -2 }, defconDelta: 2 }
]
},
{
source: 'DÉPÊCHE URGENTE · MÉTÉO SPATIALE',
title: 'Éruption solaire de classe X : menace sur les réseaux HVDC et satellites',
body: 'Une tempête géomagnétique majeure frappe la magnétosphère dans 12 heures, menaçant transformateurs haute tension, GPS et câbles océaniques de {COUNTRY}.',
choices: [
{ text: 'Mettre les transformateurs et satellites en mode sécurité préventif (-4 % Bud)', fx: { bud: -4, pib: -1, pop: 3, pouv: 1 } },
{ text: 'Maintenir l’activité industrielle à plein régime malgré le risque de panne', fx: { pib: 2, bud: 1, pouv: -4, arm: -2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · RENSEIGNEMENT',
title: 'Sonde d’écoute clandestine découverte sur une station d’atterrissement',
body: 'Le contre-espionnage de {COUNTRY} vient d’extraire un répéteur optique modifié espionnant nos flux diplomatiques et industriels depuis plusieurs mois.',
choices: [
{ text: 'Intoxiquer délibérément la sonde avec de fausses données stratégiques', fx: { arm: 3, pib: 3, bud: -2 }, rndMonths: -1 },
{ text: 'Dénoncer publiquement le scandale devant la communauté internationale', fx: { pop: 4, bud: -1 }, softDelta: 5, defconDelta: 3 },
{ text: 'Partager discrètement l’analyse technique avec nos alliés pour renforcer leur défense', fx: { arm: 2, bud: -1 }, allyBoost: true, softDelta: 3 }
]
},
{
source: 'DÉPÊCHE URGENTE · CYBER-SANTÉ',
title: 'Rançongiciel massif contre le réseau hospitalier de {COUNTRY}',
body: 'Une cyberattaque coordonnée chiffre les dossiers médicaux de quarante hôpitaux. Les pirates exigent une rançon en crypto-monnaie sous 24 heures.',
choices: [
{ text: 'Refuser toute rançon, déployer l’armée cyber et basculer sur les sauvegardes souveraines', fx: { arm: 3, pop: 4, bud: -5 }, softDelta: 3 },
{ text: 'Mobiliser les géants tech nationaux et nos alliés pour casser le chiffrement', fx: { pib: 2, pop: 3, bud: -3 }, allyBoost: true, rndDiscount: { pct: 10, turns: 3 } },
{ text: 'Décréter le plan blanc et indemniser les cliniques privées pour absorber les urgences', fx: { pop: 5, pouv: 2, bud: -6 } }
]
},
{
source: 'DÉPÊCHE URGENTE · VOLCANOLOGIE',
title: 'Éruption volcanique majeure : nuage de cendres sur les couloirs aériens',
body: 'Un panache volcanique de 14 km ferme temporairement plusieurs routes aériennes stratégiques, perturbant le fret express et le tourisme international.',
choices: [
{ text: 'Basculer le fret urgent sur le rail et indemniser les voyageurs bloqués (-4 % Bud)', fx: { bud: -4, pop: 4, pouv: 2 }, logisticsFx: { id: 'ash_cloud', title: 'Déroutements Aériens (atténués)', icon: '🌋', kind: 'air', speedMult: 0.86, valueMult: 0.90, turns: 2, tone: 'warn' } },
{ text: 'Laisser les compagnies absorber les retards et maintenir les finances intactes', fx: { bud: 2, pib: -3, pouv: -2 }, logisticsFx: { id: 'ash_cloud', title: 'Nuage de Cendres Volcaniques', icon: '🌋', kind: 'air', severe: true, speedMult: 0.68, valueMult: 0.75, turns: 3, tone: 'bad' } },
{ text: 'Réquisitionner des trains charters et convois maritimes pour nos exportations critiques', fx: { pib: 2, bud: -3, arm: 1 } }
]
},
{
source: 'DÉPÊCHE URGENTE · ESPIONNAGE INDUSTRIEL',
title: 'Vol présumé de plans de batteries nouvelle génération',
body: 'Les services secrets interceptent un ingénieur s’apprêtant à vendre les brevets d’un champion industriel de {COUNTRY} à un consortium rival.',
choices: [
{ text: 'Arrêter discrètement le réseau et protéger le brevet par un fonds d’industrialisation', fx: { pib: 5, arm: 2, bud: -3 }, rndMonths: -1 },
{ text: 'Expulser les attachés commerciaux impliqués et durcir les contrôles aux frontières', fx: { pop: 4, arm: 3 }, defconDelta: 2, sp: { CN: -4, RU: -3 } },
{ text: 'Transformer la crise en accord de licences réciproques sous arbitrage international', fx: { pib: 4, bud: 3 }, allyBoost: true, softDelta: 2 }
]
},
{
source: 'DÉPÊCHE URGENTE · CLOUD MONDIAL',
title: 'Panne mondiale d’un géant étranger du cloud : aéroports et banques paralysés',
body: 'Une mise à jour logicielle défectueuse fige simultanément terminaux de paiement, aéroports et administrations dans le monde entier, y compris à {COUNTRY}.',
choices: [
{ text: 'Basculer immédiatement les services critiques sur une infrastructure nationale de secours', fx: { pib: 3, pop: 5, bud: -4 }, rndDiscount: { pct: 12, turns: 4 } },
{ text: 'Exiger des pénalités record et imposer un plan de souveraineté logicielle', fx: { bud: 4, pop: 4, pib: -1 }, softDelta: 3 },
{ text: 'Coordonner un patch d’urgence global avec les ingénieurs alliés pour relancer vite', fx: { pib: 4, pouv: 1, bud: -1 }, allyBoost: true }
]
},
{
source: 'DÉPÊCHE URGENTE · CANICULE RECORD',
title: 'Dôme de chaleur extrême : alerte sur les récoltes et centrales',
body: 'Les températures dépassent tous les records historiques dans {COUNTRY}, menaçant le refroidissement des centrales et les rendements céréaliers.',
choices: [
{ text: 'Débloquer un fonds sécheresse pour les agriculteurs et ouvrir des îlots frais gratuits', fx: { pop: 6, pouv: 3, bud: -5 } },
{ text: 'Importer temporairement des céréales hors taxes pour bloquer l’inflation alimentaire', fx: { pouv: 5, bud: -2, pib: -1 } },
{ text: 'Rationner l’électricité des grands bâtiments tertiaires pour sécuriser les usines', fx: { pib: 3, bud: 2, pop: -3 } }
]
},
{
source: 'DÉPÊCHE URGENTE · DETTE & MARCHÉS',
title: 'Fenêtre historique de taux bas sur les marchés obligataires',
body: 'Suite à un regain d’appétit des investisseurs pour la signature de {COUNTRY}, les taux souverains chutent brutalement pendant quarante-huit heures.',
choices: [
{ text: 'Refinancer nos anciennes dettes coûteuses pour alléger durablement l’endettement', fx: { bud: 4, pib: 2 }, debtDelta: -5.5 },
{ text: 'Profiter du taux plancher pour financer un grand programme R&D et d’infrastructures', fx: { pib: 6, bud: 3, pop: 2 }, rndMonths: -1, debtDelta: 2.5 },
{ text: 'Abonder le fonds de réserve national pour préparer les prochaines crises', fx: { bud: 6, pop: 1 }, debtDelta: -2 }
]
},
{
source: 'DÉPÊCHE URGENTE · TERRE RARE',
title: 'Cartel étranger : restriction soudaine sur l’exportation de gallium et terres rares',
body: 'Un producteur majeur annonce des quotas stricts sur les métaux indispensables aux radars, puces et éoliennes de {COUNTRY}.',
choices: [
{ text: 'Lancer un plan d’urgence de recyclage minier et de substitution chimique', fx: { pib: 3, arm: 2, bud: -4 }, rndMonths: -1 },
{ text: 'Signer des accords d’approvisionnement diversifiés avec l’Australie, le Canada et l’Afrique', fx: { pib: 4, bud: -3 }, allyBoost: true, sp: { US: 3, CN: -4 } },
{ text: 'Puiser dans nos réserves stratégiques pour amortir le choc industriel', fx: { pib: 2, pouv: 2, arm: -2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · MÉDECINE',
title: 'Percée fulgurante d’une équipe médicale de {COUNTRY} sur un vaccin universel',
body: 'Les essais cliniques d’un laboratoire de {CAPITAL} affichent une efficacité inédite de 96 % contre plusieurs virus respiratoires majeurs.',
choices: [
{ text: 'Partager la licence à prix coûtant avec nos alliés et l’OMS pour un prestige mondial', fx: { pop: 6, pib: 3, bud: -2 }, softDelta: 9, allyBoost: true },
{ text: 'Commercialiser le brevet en priorité via nos champions pharmaceutiques', fx: { pib: 8, bud: 6, pop: 2 }, softDelta: 3 },
{ text: 'Vacciner gratuitement toute la population nationale avant l’exportation', fx: { pop: 8, pouv: 4, bud: -3, pib: 2 } }
]
},
{
source: 'DÉPÊCHE URGENTE · DIPLOMATIE',
title: 'Proposition surprise d’Exposition Universelle à {CAPITAL}',
body: 'Après le désistement d’une métropole candidate, le bureau international propose à {COUNTRY} de reprendre au pied levé l’Exposition Universelle.',
choices: [
{ text: 'Relever le défi avec un pavillon dédié aux technologies vertes et à l’IA', fx: { pib: 6, pop: 5, bud: -5 }, softDelta: 8, allyBoost: true },
{ text: 'Organiser une édition hybride et itinérante dans plusieurs villes pour limiter le coût', fx: { pib: 4, pop: 4, bud: -2 }, softDelta: 5 },
{ text: 'Refuser poliment afin de concentrer nos finances sur les priorités intérieures', fx: { bud: 4, pouv: 2, pop: -1 } }
]
},
{
source: 'DÉPÊCHE URGENTE · TALENTS',
title: 'Campagne agressive de débauchage de nos ingénieurs par des géants étrangers',
body: 'Des laboratoires étrangers offrent des salaires doublés aux meilleurs chercheurs en quantique, énergie et aérospatiale formés à {COUNTRY}.',
choices: [
{ text: 'Créer des chaires d’excellence et des primes de recherche pour retenir nos cerveaux', fx: { pib: 4, pop: 3, bud: -4 }, rndMonths: -1 },
{ text: 'Lancer une campagne mondiale pour attirer en retour les chercheurs de la diaspora', fx: { pib: 5, bud: -2 }, softDelta: 4, rndDiscount: { pct: 14, turns: 4 } },
{ text: 'Co-financer des laboratoires mixtes public-privé avec nos grandes entreprises', fx: { pib: 5, bud: -1, pop: 1 } }
]
},
{
source: 'DÉPÊCHE URGENTE · ÉNERGIE MARITIME',
title: 'Découverte d’un champ d’hydrates et d’éolien offshore géant',
body: 'Des études confirment un potentiel énergétique exceptionnel au large des côtes de {COUNTRY}, capable de faire baisser durablement le prix de l’électricité.',
choices: [
{ text: 'Construire un parc éolien flottant souverain raccordé au réseau haute tension', fx: { pib: 5, pouv: 4, pop: 4, bud: -5 } },
{ text: 'Ouvrir un consortium maritime avec les pays voisins pour partager la facture', fx: { pib: 4, pouv: 3, bud: -2 }, allyBoost: true },
{ text: 'Mettre aux enchères les concessions offshore pour renflouer immédiatement le Trésor', fx: { bud: 7, pib: 3, pop: -2 }, debtDelta: -3 }
]
},
{
source: 'DÉPÊCHE URGENTE · BANQUE',
title: 'Tentative de cyber-braquage sur la chambre de compensation interbancaire',
body: 'Des pirates tentent de détourner plusieurs milliards via des virements frauduleux en pleine nuit. Le gouverneur de la Banque Centrale demande vos instructions.',
choices: [
{ text: 'Geler les transferts deux heures, bloquer l’attaque et traquer les comptes rebonds', fx: { bud: 3, arm: 2, pop: 3, pib: -1 } },
{ text: 'Déclencher l’alerte financière internationale avec nos partenaires bancaires', fx: { bud: 2, pib: 2 }, allyBoost: true, softDelta: 4 },
{ text: 'Réformer immédiatement les protocoles de sécurité avec chiffrement post-quantique', fx: { arm: 3, pib: 3, bud: -4 }, rndDiscount: { pct: 12, turns: 4 } }
]
}
];
const SAVE_STORAGE_KEY = 'hegemonie2026_ordremondial_saves_v1';
const AUTOSAVE_STORAGE_KEY = 'hegemonie2026_ordremondial_autosave_v1';
const ACTIVE_SESSION_KEY = 'hegemonie2026_ordremondial_active_session_v1';
const REBEL_OPPOSITE_IDEOLOGY = {
monarchie: 'gauche',
fasciste: 'communiste',
communiste: 'droite',
anarchiste: 'fasciste',
extreme_gauche: 'souverainiste',
gauche: 'souverainiste',
droite: 'communiste',
centre: 'anarchiste',
souverainiste: 'extreme_gauche'
};
const GAUGE_LABELS_FR = {
pop: 'Popularité',
pib: 'PIB',
pouv: 'Pouvoir d’achat',
bud: 'Budget',
arm: 'Armée'
};
const WORLD_CRISES_DEF = [
{
id: 'taiwan',
title: 'Crise du Détroit de Taïwan (USA vs Chine)',
actors: ['US', 'CN'],
desc: 'Le blocus naval dans le Pacifique perturbe les chaînes mondiales de semi-conducteurs et renchérit les importations. Washington exige un alignement atlantique tandis que Pékin brandit des représailles commerciales.',
strain: { pib: -3, pouv: -2 },
convoys: [
{ from: 'US', to: 'PLAYER', type: 'arms', icons: ['🚀', '📦'] },
{ from: 'CN', to: 'PLAYER', type: 'war', icons: ['🚫', '🛢️'] }
],
options: [
{
title: 'Alignement stratégique sur Washington et sanctions contre Pékin',
desc: 'Soutien diplomatique et naval aux États-Unis ; hausse des tensions avec la Chine.',
fx: { bud: -5, arm: 3, pib: -2 },
sp: { US: 15, CN: -14 },
defconDelta: 6,
convoy: { from: 'US', to: 'PLAYER', type: 'trade', icons: ['💶', '🚀'] }
},
{
title: 'Garantir les accords industriels et d’approvisionnement avec Pékin',
desc: 'Préserve les flux industriels asiatiques mais déclenche de vives critiques de Washington.',
fx: { pib: 4, pouv: 2, pop: -2 },
sp: { CN: 14, US: -15 },
defconDelta: 4,
convoy: { from: 'CN', to: 'PLAYER', type: 'trade', icons: ['📦', '💶'] }
},
{
title: 'Médiation diplomatique et relocalisation stratégique d’urgence',
desc: 'Mobilise des fonds publics pour sécuriser la souveraineté industrielle et apaiser les deux blocs.',
fx: { bud: -7, pop: 3, arm: 2, pib: 1 },
sp: { US: -2, CN: 2 },
defconDelta: -5,
softDelta: 5,
convoy: { from: 'PLAYER', to: 'US', type: 'alliance', icons: ['🕊️', '📜'] }
}
]
},
{
id: 'eastern_front',
title: 'Escalade sur le Flanc Oriental (Russie vs Bloc Atlantique)',
actors: ['RU', 'US'],
desc: 'Des affrontements majeurs aux confins de l’Europe de l’Est provoquent une envolée immédiate des cours du gaz et des engrais. Moscou exige la neutralité tandis que Washington réclame un soutien militaire.',
strain: { pib: -2, pouv: -3 },
convoys: [
{ from: 'RU', to: 'PLAYER', type: 'war', icons: ['🛢️', '🚫'] },
{ from: 'US', to: 'PLAYER', type: 'alliance', icons: ['⚔️', '📜'] }
],
options: [
{
title: 'Déployer un pont logistique et militaire aux alliés orientaux',
desc: 'Renforce la solidarité atlantique et dissuade Moscou au prix d’un effort budgétaire immédiat.',
fx: { bud: -6, arm: 3, pop: 2, pouv: -2 },
sp: { US: 14, RU: -16 },
defconDelta: 7,
convoy: { from: 'PLAYER', to: 'RU', type: 'war', icons: ['🚀', '⚔️'] }
},
{
title: 'Négocier un corridor énergétique direct avec Moscou',
desc: 'Soulage immédiatement la facture énergétique et le pouvoir d’achat, mais isole le pays de Washington.',
fx: { pouv: 5, pib: 2, pop: -3 },
sp: { RU: 15, US: -16 },
defconDelta: 2,
convoy: { from: 'RU', to: 'PLAYER', type: 'trade', icons: ['🛢️', '💶'] }
},
{
title: 'Déclencher un bouclier énergétique et une médiation internationale',
desc: 'Amortit le choc des prix pour les ménages tout en abaissant la tension nucléaire mondiale.',
fx: { bud: -7, pouv: 4, pop: 3 },
sp: { US: 3, RU: 2 },
defconDelta: -6,
softDelta: 5,
convoy: { from: 'US', to: 'PLAYER', type: 'trade', icons: ['🛢️', '📦'] }
}
]
},
{
id: 'hormuz',
title: 'Guerre Maritime & Énergétique au Moyen-Orient',
actors: ['IR', 'IL', 'US'],
desc: 'La fermeture prolongée du détroit d’Ormuz paralyse 20 % du trafic pétrolier mondial. Les matières premières s’envolent, frappant de plein fouet le PIB et le pouvoir d’achat mondiaux.',
strain: { pib: -3, pouv: -3 },
convoys: [
{ from: 'IR', to: 'PLAYER', type: 'war', icons: ['🛢️', '🚀'] },
{ from: 'US', to: 'PLAYER', type: 'trade', icons: ['🛢️', '🚫'] }
],
options: [
{
title: 'Déployer la marine nationale dans la coalition d’escorte',
desc: 'Sécurise les routes maritimes avec nos partenaires mais expose nos forces navales.',
fx: { pib: 3, arm: -3, bud: -5, pop: 2 },
sp: { US: 12, IL: 8, IR: -12 },
defconDelta: 5,
convoy: { from: 'US', to: 'PLAYER', type: 'trade', icons: ['🛢️', '💶'] }
},
{
title: 'Puiser dans les réserves stratégiques et geler les prix à la pompe',
desc: 'Protège le pouvoir d’achat des citoyens en ponctionnant lourdement le trésor public.',
fx: { pouv: 6, pop: 4, bud: -8 },
sp: { US: 2, RU: 2 },
defconDelta: -3,
convoy: { from: 'PLAYER', to: 'IR', type: 'alliance', icons: ['📦', '🕊️'] }
},
{
title: 'Conclure des achats d’urgence hors-bloc avec Téhéran, Moscou et Pékin',
desc: 'Stabilise l’approvisionnement brut mais provoque des sanctions occidentales.',
fx: { pib: 4, pouv: 3, bud: -2 },
sp: { IR: 12, RU: 10, CN: 8, US: -13 },
defconDelta: 4,
convoy: { from: 'IR', to: 'PLAYER', type: 'trade', icons: ['🛢️', '📦'] }
}
]
},
{
id: 'tech_war',
title: 'Guerre Commerciale & Technologique Transpacifique',
actors: ['US', 'CN'],
desc: 'Washington et Pékin s’imposent mutuellement des embargos sur les terres rares, l’IA et les batteries. L’industrie mondiale subit des ruptures de composants critiques.',
strain: { pib: -3, pouv: -1 },
convoys: [
{ from: 'US', to: 'PLAYER', type: 'war', icons: ['🚫', '📜'] },
{ from: 'CN', to: 'PLAYER', type: 'war', icons: ['🚫', '📦'] }
],
options: [
{
title: 'Rejoindre le front technologique atlantique et taxer Pékin',
desc: 'Accès privilégié aux semi-conducteurs occidentaux contre une hausse des prix à la consommation.',
fx: { arm: 4, pib: 2, pouv: -3, bud: -3 },
sp: { US: 14, CN: -15 },
defconDelta: 5,
convoy: { from: 'US', to: 'PLAYER', type: 'trade', icons: ['💶', '📦'] }
},
{
title: 'Maintenir le libre-échange avec la Chine pour sauver les marges',
desc: 'Soutient les exportations et l’industrie au risque de représailles américaines.',
fx: { pib: 5, pouv: 2, pop: -1 },
sp: { CN: 14, US: -14 },
defconDelta: 3,
convoy: { from: 'CN', to: 'PLAYER', type: 'trade', icons: ['💶', '📦'] }
},
{
title: 'Subventionner une filière souveraine de terres rares et de puces',
desc: 'Effort budgétaire soutenu pour immuniser l’économie nationale à long terme.',
fx: { bud: -7, pib: 3, arm: 2, pop: 2 },
sp: { US: 2, CN: 2 },
defconDelta: -4,
softDelta: 4,
convoy: { from: 'PLAYER', to: 'CN', type: 'alliance', icons: ['🕊️', '📜'] }
}
]
},
{
id: 'east_asia_flashpoint',
title: 'Tensions autour de Taïwan, du Japon et de la Corée du Sud',
actors: ['CN', 'JP', 'KR', 'US'],
desc: 'Des manœuvres aéronavales d’ampleur en mer de Chine orientale alarment Tokyo et Séoul. Les chaînes de semi-conducteurs et de robotique mondiale menacent de se figer.',
strain: { pib: -3, pouv: -2 },
convoys: [
{ from: 'JP', to: 'PLAYER', type: 'trade', icons: ['🚢', '🚫'] },
{ from: 'KR', to: 'PLAYER', type: 'arms', icons: ['🚀', '🛡️'] }
],
options: [
{
title: 'Soutenir le bouclier maritime nippo-coréen et sécuriser les puces',
desc: 'Consolide vos relations avec Tokyo, Séoul et Washington tout en tendant les rapports avec Pékin.',
fx: { bud: -5, arm: 3, pib: 2 },
sp: { JP: 14, KR: 14, US: 8, CN: -12 },
defconDelta: 5,
convoy: { from: 'JP', to: 'PLAYER', type: 'trade', icons: ['🚢', '📦'] }
},
{
title: 'Parrainer un sommet de désescalade entre Pékin, Tokyo et Séoul',
desc: 'Renforce votre rayonnement diplomatique et fait retomber la pression sur les détroits asiatiques.',
fx: { bud: -4, pop: 3, pib: 1 },
sp: { JP: 5, KR: 5, CN: 5 },
defconDelta: -5,
softDelta: 6,
convoy: { from: 'PLAYER', to: 'KR', type: 'alliance', icons: ['🕊️', '📜'] }
},
{
title: 'Constituer un stock national d’urgence de semi-conducteurs',
desc: 'Protège votre industrie contre une rupture d’approvisionnement sans prendre parti.',
fx: { bud: -6, pib: 3, pouv: 2 },
sp: { CN: 3, US: -2 },
defconDelta: -1,
convoy: { from: 'KR', to: 'PLAYER', type: 'trade', icons: ['📦', '💶'] }
}
]
},
{
id: 'suez_crisis',
title: 'Crise du Canal de Suez & Blocus Maritime',
actors: ['EG', 'IL', 'TR', 'FR', 'UK'],
desc: 'Un blocage prolongé du Canal de Suez détourne les porte-conteneurs par le Cap de Bonne-Espérance. Les délais logistiques explosent et les coûts maritimes flambent.',
strain: { pib: -3, pouv: -2 },
convoys: [
{ from: 'EG', to: 'PLAYER', type: 'war', icons: ['⚓', '🚫'] },
{ from: 'ZA', to: 'PLAYER', type: 'trade', icons: ['🚢', '📦'] }
],
options: [
{
title: 'Financer une mission internationale de réouverture avec Le Caire',
desc: 'Restaure rapidement le trafic maritime méditerranéen et rapproche votre pays de l’Égypte.',
fx: { bud: -6, pib: 4, pouv: 2, pop: 2 },
sp: { EG: 16, FR: 6, UK: 6 },
defconDelta: -3,
softDelta: 4,
convoy: { from: 'EG', to: 'PLAYER', type: 'trade', icons: ['🚢', '💶'] }
},
{
title: 'Sécuriser la route du Cap avec l’Afrique du Sud',
desc: 'Développe un corridor maritime alternatif contournant durablement la mer Rouge.',
fx: { bud: -4, pib: 2, arm: 2 },
sp: { ZA: 15, BR: 6 },
defconDelta: 0,
convoy: { from: 'ZA', to: 'PLAYER', type: 'trade', icons: ['🚢', '📦'] }
},
{
title: 'Déployer une escorte navale autonome en mer Rouge',
desc: 'Démontre votre puissance navale mais ravive la tension régionale.',
fx: { bud: -5, arm: 4, pop: 2, pouv: -1 },
sp: { US: 8, IL: 8, EG: -8 },
defconDelta: 5,
convoy: { from: 'PLAYER', to: 'EG', type: 'arms', icons: ['⚓', '🚀'] }
}
]
},
{
id: 'arctic_canada',
title: 'Négociations Arctiques & Routes Polaires au Canada',
actors: ['CA', 'RU', 'US'],
desc: 'La fonte rapide du passage du Nord-Ouest ouvre une nouvelle route commerciale entre Atlantique et Pacifique. Ottawa, Moscou et Washington se disputent la souveraineté énergétique polaire.',
strain: { pib: -1, pouv: -1 },
convoys: [
{ from: 'CA', to: 'PLAYER', type: 'trade', icons: ['🚢', '🛢️'] },
{ from: 'RU', to: 'PLAYER', type: 'arms', icons: ['⚓', '🚀'] }
],
options: [
{
title: 'Signer un traité de coopération énergétique et polaire avec le Canada',
desc: 'Sécurise l’accès aux minerais boréaux et au gaz liquéfié nord-américain.',
fx: { bud: -4, pib: 4, pouv: 2 },
sp: { CA: 16, US: 6, RU: -10 },
defconDelta: 2,
convoy: { from: 'CA', to: 'PLAYER', type: 'trade', icons: ['🛢️', '📦'] }
},
{
title: 'Proposer un traité international de neutralité de l’Arctique',
desc: 'Apaise la rivalité russo-américaine et renforce votre prestige à l’ONU.',
fx: { pop: 4, bud: -3 },
sp: { CA: 6, RU: 6, US: 4 },
defconDelta: -5,
softDelta: 6,
convoy: { from: 'PLAYER', to: 'CA', type: 'alliance', icons: ['🕊️', '📜'] }
},
{
title: 'Investir dans une flotte brise-glace de projection',
desc: 'Affirme votre présence autonome dans le Grand Nord.',
fx: { bud: -6, arm: 4, pib: 2 },
sp: { RU: -4, CA: -3 },
defconDelta: 3,
convoy: { from: 'PLAYER', to: 'RU', type: 'arms', icons: ['⚓', '🚀'] }
}
]
},
{
id: 'na_mexico_shock',
title: 'Choc Industriel & Douanier en Amérique du Nord',
actors: ['MX', 'US', 'CA'],
desc: 'Une guerre tarifaire soudaine entre Washington et Mexico perturbe les corridors industriels et agricoles des Amériques, se répercutant sur l’inflation mondiale.',
strain: { pib: -2, pouv: -2 },
convoys: [
{ from: 'MX', to: 'PLAYER', type: 'trade', icons: ['🚚', '📦'] },
{ from: 'US', to: 'PLAYER', type: 'war', icons: ['🚫', '💶'] }
],
options: [
{
title: 'Ouvrir un accord industriel préférentiel avec le Mexique et le Brésil',
desc: 'Capte les flux d’exportation latino-américains au risque d’irriter Washington.',
fx: { pib: 4, pouv: 3, bud: -2 },
sp: { MX: 15, BR: 10, US: -8 },
defconDelta: 1,
convoy: { from: 'MX', to: 'PLAYER', type: 'trade', icons: ['💶', '📦'] }
},
{
title: 'Soutenir la réindustrialisation coordonnée avec Washington et Ottawa',
desc: 'Renforce l’axe nord-américain et vos filières de pointe.',
fx: { pib: 3, arm: 2, bud: -3 },
sp: { US: 10, CA: 10, MX: -8 },
defconDelta: 1,
convoy: { from: 'US', to: 'PLAYER', type: 'trade', icons: ['💶', '🚀'] }
},
{
title: 'Instaurer des compensations pour protéger le pouvoir d’achat national',
desc: 'Amortit l’inflation importée tout en maintenant une stricte neutralité commerciale.',
fx: { pouv: 4, pop: 3, bud: -5 },
sp: { MX: 4, US: 2, CA: 2 },
defconDelta: -2,
convoy: { from: 'PLAYER', to: 'MX', type: 'alliance', icons: ['🕊️', '📦'] }
}
]
},
{
id: 'bosphorus_blacksea',
title: 'Crise du Détroit du Bosphore & de la Mer Noire',
actors: ['TR', 'RU', 'PL'],
desc: 'Ankara restreint le passage des navires militaires dans le Bosphore tandis que les exportations céréalières de mer Noire sont menacées par des mines dérivantes.',
strain: { pouv: -3, pib: -1 },
convoys: [
{ from: 'TR', to: 'PLAYER', type: 'war', icons: ['⚓', '🚫'] },
{ from: 'RU', to: 'PLAYER', type: 'war', icons: ['🚀', '🛢️'] }
],
options: [
{
title: 'Négocier un corridor céréalier garanti avec la Turquie',
desc: 'Stabilise les prix alimentaires et fait d’Ankara un partenaire privilégié.',
fx: { pouv: 5, pop: 3, bud: -4 },
sp: { TR: 16, PL: 6 },
defconDelta: -4,
softDelta: 5,
convoy: { from: 'TR', to: 'PLAYER', type: 'trade', icons: ['🚢', '📦'] }
},
{
title: 'Renforcer le flanc oriental européen avec la Pologne',
desc: 'Dissuade toute escalade militaire en mer Noire et en Europe centrale.',
fx: { arm: 4, bud: -5, pop: 1 },
sp: { PL: 14, US: 8, RU: -12 },
defconDelta: 5,
convoy: { from: 'PLAYER', to: 'PL', type: 'arms', icons: ['⚔️', '🛡️'] }
},
{
title: 'Sécuriser des importations céréalières d’urgence depuis l’Argentine',
desc: 'Évite toute inflation alimentaire en contournant la crise de la mer Noire.',
fx: { pouv: 4, pib: 2, bud: -3 },
sp: { AR: 14, BR: 6 },
defconDelta: -1,
convoy: { from: 'AR', to: 'PLAYER', type: 'trade', icons: ['🚢', '📦'] }
}
]
}
];
const GRAND_PROJECTS_DEF = [
{
id: 'satellites',
icon: '🛰️',
name: 'Réseau Satellites Espions',
costBud: 14,
duration: 6,
minTierRank: 2,
minTierName: 'Puissance moyenne',
minPib: 52,
minTerritoriesAlt: 2,
minAreaKm2: 18000,
desc: 'Révèle en permanence les jauges exactes (Économie, Armée, Stabilité, Budget) des 248 nations et territoires IA sur le planisphère et dans le classement.'
},
{
id: 'shield',
icon: '🛡️',
name: 'Bouclier Antimissile Continental',
costBud: 16,
duration: 6,
minTierRank: 3,
minTierName: 'Puissance régionale',
minPib: 58,
minTerritoriesAlt: 3,
minAreaKm2: 75000,
desc: 'Réduit de 50 % l’avancée des invasions ennemies contre votre territoire national et abaisse la tension DEFCON.'
},
{
id: 'corridor',
icon: '🚄',
name: 'Corridor Énergétique & Transcontinental',
costBud: 15,
duration: 6,
minTierRank: 2,
minTierName: 'Puissance moyenne',
minPib: 48,
minTerritoriesAlt: 2,
minAreaKm2: 20000,
desc: 'Augmente durablement le PIB et le Budget grâce aux échanges rapides avec vos pays alliés et amortit les pénuries.'
},
{
id: 'ai_quantum',
icon: '🧠',
name: 'Souveraineté IA & Quantique',
costBud: 18,
duration: 6,
minTierRank: 3,
minTierName: 'Puissance régionale',
minPib: 62,
minTerritoriesAlt: 3,
minAreaKm2: 60000,
desc: 'Accélère de manière continue le développement économique et la modernisation militaire (+PIB et +Armée périodiques).'
},
{
id: 'cable_hub',
icon: '🔌',
name: 'Méga-Hub Câblier & Data Centers Souverains',
costBud: 14,
duration: 5,
minTierRank: 1,
minTierName: 'Petite puissance',
minPib: 44,
minTerritoriesAlt: 2,
minAreaKm2: 8000,
desc: 'Transforme votre territoire en carrefour mondial des câbles sous-marins : +2 % PIB & +2 % Budget tous les 2 tours et coût de réparation des câbles divisé par deux.'
},
{
id: 'ocean_fleet',
icon: '🚢',
name: 'Flotte de Navires Câbliers & Porte-Drones',
costBud: 15,
duration: 5,
minTierRank: 2,
minTierName: 'Puissance moyenne',
minPib: 50,
minTerritoriesAlt: 2,
minAreaKm2: 16000,
desc: 'Sanctuarise passivement vos câbles et pipelines (-60 % de risque de sabotage IA) et renforce la projection navale (+2 % Armée tous les 2 tours).'
},
{
id: 'orbital_solar',
icon: '☀️',
name: 'Centrale Solaire Orbitale & Super-Réseau',
costBud: 19,
duration: 7,
minTierRank: 3,
minTierName: 'Puissance régionale',
minPib: 64,
minTerritoriesAlt: 3,
minAreaKm2: 50000,
desc: 'Transmet une énergie propre continue depuis l’orbite : neutralise les crises énergétiques et génère +2 % PIB & +2 % Pouvoir d’achat tous les 2 tours.'
}
];
const MAP_PRESETS = {
world:         { zoom: 1, panX: 0, panY: 0 },
europe:        { zoom: 3.25, center: projectLonLat(13.5, 51.0) },
africa:        { zoom: 2.10, center: projectLonLat(19.0, 2.5) },
middle_east:   { zoom: 3.30, center: projectLonLat(45.5, 27.5) },
asia:          { zoom: 2.15, center: projectLonLat(96.0, 31.0) },
oceania:       { zoom: 2.55, center: projectLonLat(141.0, -24.5) },
north_america: { zoom: 2.15, center: projectLonLat(-97.0, 41.0) },
south_america: { zoom: 2.25, center: projectLonLat(-60.5, -20.5) },
americas:      { zoom: 2.15, center: projectLonLat(-97.0, 41.0) }
};
const FISCAL_POLICIES_DEF = [
{
id: 'stimulus',
icon: '🚀',
name: 'Relance Fiscale',
tag: 'Impôts bas',
desc: '+1,4 % PIB · +0,9 % Pouvoir d’achat · -1,25 % Budget / mois',
effects: { pib: 1.4, pouv: 0.9, bud: -1.25 }
},
{
id: 'balanced',
icon: '⚖️',
name: 'Équilibre Budgétaire',
tag: 'Excédent sain',
desc: '+0,8 % Budget · +0,2 % Popularité / mois (gestion saine)',
effects: { bud: 0.8, pop: 0.2 }
},
{
id: 'austerity',
icon: '🏦',
name: 'Austérité & Rigueur',
tag: 'Rigueur',
desc: '+3,2 % Budget · -1,0 % Popularité · -0,5 % Pouvoir d’achat / mois',
effects: { bud: 3.2, pop: -1.0, pouv: -0.5 }
}
];
const MILITARY_CHIEFS_DEF = [
{
id: 'strategist',
icon: '🛡️',
name: 'Général Stratège',
role: 'Défense & Fortifications',
costBud: 4,
bonusDesc: '+30 % efficacité défensive sur le territoire national et réduction des percées ennemies.'
},
{
id: 'offensive',
icon: '⚔️',
name: 'Maréchal Offensif',
role: 'Percée & Manœuvre',
costBud: 4,
bonusDesc: '+30 % vitesse d’avancée des offensives terrestres et amphibies.'
},
{
id: 'logistician',
icon: '📦',
name: 'Logisticien en Chef',
role: 'Intendance & Ravitaillement',
costBud: 4,
bonusDesc: '-35 % coût budgétaire des guerres et lignes de ravitaillement optimisées à longue portée.'
}
];
const MILITARY_CORPS_DEF = [
{
id: 'armored',
icon: '🚜',
name: 'Armée Blindée',
badge: 'Terre',
costBud: 8,
costArm: 4,
desc: 'Brise les fronts frontaliers (+18 % puissance offensive terrestre et contre-attaque).'
},
{
id: 'aerospace',
icon: '✈️',
name: 'Force Aérospatiale',
badge: 'Air / Espace',
costBud: 9,
costArm: 5,
desc: 'Supériorité aérienne (+14 % puissance militaire globale et +40 % efficacité des frappes de missiles/cyber).'
},
{
id: 'expeditionary',
icon: '⚓',
name: 'Flotte Expéditionnaire',
badge: 'Marine',
costBud: 8,
costArm: 4,
desc: 'Renforce les assauts amphibies (+15 %), améliore la logistique maritime et durcit les blocus navals.'
}
];
const MILITARY_DOCTRINES_DEF = [
{
id: 'blitzkrieg',
icon: '⚡',
name: 'Guerre Éclair (Mobilité)',
desc: 'Offensives très rapides (+35 % vitesse d’avancée), mais coût PIB et énergétique élevé en temps de guerre (+30 % coût PIB).'
},
{
id: 'deep_defense',
icon: '🏰',
name: 'Défense en Profondeur (Forteresse)',
desc: 'Ralentit de 50 % la progression de toute invasion ennemie sur votre territoire national.'
},
{
id: 'tech_air',
icon: '🛰️',
name: 'Supériorité Technologique & Aérienne',
desc: 'Bonus de combat indexé sur votre PIB (jusqu’à +28 %) et réduit fortement (-60 %) les pertes de Popularité durant les guerres.'
},
{
id: 'asymmetric',
icon: '🥷',
name: 'Guerre Asymétrique & Guérilla',
desc: 'Réduit fortement le coût de guerre (-45 % Budget, -40 % PIB, -28 % usure) et inflige une lourde attrition aux grandes puissances qui vous attaquent.'
}
];
var state = {
started: false,
ended: false,
turn: 1,
playerId: 'FR',
orientation: 'centre',
scenario: 'multipolar',
difficulty: 'normal',
campaignRules: { ironman: false, noNukes: false, freeDiplomacy: false, bonusTreasury: false },
customNationName: '',
customSoundsByIdeology: {},
regime: 'centre',
stats: { pop: 54, pib: 60, pouv: 54, bud: 48, arm: 68 },
statFrac: { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0 },
fiscalPolicy: 'balanced',
military: {
chief: null,
corps: [],
doctrine: null,
doctrineCooldown: 0
},
prevStats: null,
nukeUsed: false,
inspectedId: null,
inspectedContinent: null,
inspectedStrait: null,
inspectedInfra: null,
inspectedHub: null,
hoverInfraId: null,
hoverTradeHub: null,
showInfraLayer: false,
cyberDefense: 1,
rndFreezeTurns: 0,
infraStatus: {},
portStatus: {},
operatorEspionage: {},
customInfra: [],
monetary: { rateStance: 'neutral', inflation: 2.4, commonCurrency: null, swiftCooldown: 0 },
activeChallenge: null,
warsDeclared: 0,
inspectedVehicle: null,
tradeTelemetry: { sea: 0, air: 0, rail: 0, fluidity: 100, monthlyPib: 0, monthlyBud: 0, embargoedCount: 0 },
inspTab: 'diplo',
revolution: { active: false, turnsLeft: 0, unrest: 0, stage: 0, demand: '', turnsActive: 0, cooldown: 0, armyLoyalty: 76 },
endlessMode: false,
armyLoyalty: 76,
civilWar: { active: false, turnsLeft: 0, triggerGauge: null, rebelIdeology: 'communiste', progress: 0, armyLoyalty: 76 },
forcedCivilFlipUsed: false,
parliamentMajority: 58,
censureCooldown: 0,
activeProject: null,
lastProjectYear: null,
completedProjects: [],
research: { active: null, completed: [] },
worldFirstTechs: {},
rndDiscount: { pct: 0, turnsLeft: 0 },
federation: null,
formedNation: null,
energyCrisis: { active: false, source: '', turnsLeft: 0 },
pendingRefugeeCard: null,
refugeeCooldown: 0,
defconTension: 14, // 0..100 => DEFCON 5..1
defcon: 5,
lastNuclearCrisisTurn: -20,
defconSystem: null,
softPower: 40, // 0..100 Rayonnement Culturel
unCooldown: 0,
councilCooldowns: {},
_knownUnlockedCouncils: null,
continentPacts: { EU: false, NA: false, SA: false, AF: false, AS: false, OC: false },
playerBlockadedTurns: 0,
straitBlockades: {},
logisticsEvents: [],
newspaper: [],
unreadNews: 0,
superpowers: { US: 64, RU: 26, CN: 48 },
spCooldowns: { US: 0, RU: 0, CN: 0 },
worldCrises: [],
worldCrisisCooldown: 6,
nations: {},
wars: [],
warHistory: [],
mapAnimations: [],
shockwaves: [],
trophies: {
contagionWins: 0, tradePacts: 0, alliancesFormed: 0, revolutionsSurvived: 0,
electionsWon: 0, regimeSwitches: 0, civilWarsWon: 0, partitionsWon: 0,
worldCrisesHandled: 0, vassalsCreated: 0, federationsProclaimed: 0, projectsCompleted: 0,
spyOpsWon: 0, unResolutionsPassed: 0, debtVassals: 0, shockwavesSurvived: 0,
formablesProclaimed: 0, dynasticMarriages: 0, totalAnnexations: 0, techsResearched: 0,
warsWon: 0, pocketsLiquidated: 0
},
history: [],
macroHistory: [],
chronicle: [],
deckIndices: [],
urgentIndices: [],
currentCard: null,
hoverId: null,
hoverContinentId: null,
hoverStraitId: null,
hoverTradeShip: null,
prevRankMap: {},
activePopoverStat: null,
mapMode: 'political',
mapPreset: 'world',
mapZoom: 1,
mapPan: { x: 0, y: 0 },
pendingDiploOffer: null,
diploOfferCooldown: 4,
autonomyMetropole: null,
debt: null,
corporate: null,
corpHistory: [],
debtHistory: [],
sovereignFundLevel: 0,
nationalFocus: null,
missions: [],
missionsCompleted: 0,
blocs: [],
market: {
oil: 100,
chips: 100,
grain: 100,
rareEarths: 100,
deltas: { oil: 0, chips: 0, grain: 0, rareEarths: 0 }
},
spaceProgram: {
completedStages: [],
activeStage: null,
rivals: {},
worldFirsts: {}
},
mapSnapshots: [],
threatLevel: 0,
ctxEventCooldowns: {},
easterEggsSeen: {},
militaryStats: { civilWarCasualties: 0 },
pantheonRecorded: false,
pantheonVictoryRecorded: false,
integrityCompromised: false,
integrityReason: '',
_aiBatchCursor: 0
};
const AntiCheat = (() => {
const SALT = 'H2026::ORDRE_MONDIAL::249::v26#9f4a';
const EXT_SALT = 'H2026X::SEAL::249::v8#c7e2';
const SALT_V2 = 'H2026::ORDRE_MONDIAL::249::v8.2#4c91';
const EXT_SALT_V2 = 'H2026X::SEAL::249::v8.2#d83a';
const MASK = 0x5A3C7E19;
let _shadow = null;
function constantTimeEqual(a, b) {
if (typeof a !== 'string' || typeof b !== 'string') return false;
const maxLen = Math.max(a.length, b.length);
let diff = a.length ^ b.length;
for (let i = 0; i < maxLen; i++) {
diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
}
return diff === 0;
}
function fnv64Hex(str) {
let h1 = 0x811c9dc5;
let h2 = 0x9e3779b9;
for (let i = 0; i < str.length; i++) {
const c = str.charCodeAt(i);
h1 ^= c;
h1 = Math.imul(h1, 0x01000193) >>> 0;
h2 ^= (c + (i & 255));
h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
}
return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).toUpperCase();
}
function stripUiFieldsForChecksum(p) {
if (!p || typeof p !== 'object') return {};
const cleaned = Object.assign({}, p);
delete cleaned.mapZoom;
delete cleaned.mapPan;
delete cleaned.inspectedId;
delete cleaned.inspectedContinent;
delete cleaned.inspectedStrait;
if (cleaned.defconSystem && typeof cleaned.defconSystem === 'object') {
const dsClean = Object.assign({}, cleaned.defconSystem);
delete dsClean._uiTab;
cleaned.defconSystem = dsClean;
}
return cleaned;
}
function serializeSortedRecord(obj) {
if (!obj || typeof obj !== 'object') return '';
const keys = Object.keys(obj).sort();
const parts = [];
for (let i = 0; i < keys.length; i++) {
const k = keys[i];
const v = obj[k];
if (v === null || v === undefined || v === false) continue;
if (typeof v === 'object') {
const subKeys = Object.keys(v).sort();
const subParts = [];
for (let j = 0; j < subKeys.length; j++) {
const sk = subKeys[j];
const sv = v[sk];
if (sv !== undefined && sv !== null) subParts.push(`${sk}=${String(sv)}`);
}
parts.push(`${k}:{${subParts.join(',')}}`);
} else {
parts.push(`${k}:${String(v)}`);
}
}
return parts.join(';');
}
function summarizeNationsForSeal(nationsMap, playerId) {
if (!nationsMap || typeof nationsMap !== 'object') return '0:0:0:0:0:0:0:0:0000000000000000';
const pid = String(playerId || '');
const natKeys = Object.keys(nationsMap).sort();
let totalCount = 0;
let annexedByPlayer = 0;
let vassalOfPlayer = 0;
let alliesOfPlayer = 0;
let defensePactsWithPlayer = 0;
let hostileToPlayer = 0;
let totalAnnexed = 0;
let totalVassals = 0;
const rows = [];
for (let i = 0; i < natKeys.length; i++) {
const id = natKeys[i];
const sn = nationsMap[id];
if (!sn || typeof sn !== 'object') continue;
totalCount++;
if (sn.annexedBy) {
totalAnnexed++;
if (sn.annexedBy === pid) annexedByPlayer++;
}
if (sn.vassalOf) {
totalVassals++;
if (sn.vassalOf === pid) vassalOfPlayer++;
}
if (sn.allyWithPlayer) alliesOfPlayer++;
if (sn.defensePactWithPlayer) defensePactsWithPlayer++;
if (sn.hostileToPlayer) hostileToPlayer++;
const relPart = id === pid ? '' : String(Math.round(Number(sn.relWithPlayer ?? 50) || 0));
const flags =
(sn.allyWithPlayer ? 'A' : '') +
(sn.defensePactWithPlayer ? 'D' : '') +
(sn.tradeWithPlayer ? 'T' : '') +
(sn.researchPactWithPlayer ? 'R' : '') +
(sn.hostileToPlayer ? 'H' : '');
rows.push(
`${id}:${String(sn.ideology || '')}:${Math.round(Number(sn.economy) || 0)}:${Math.round(Number(sn.budget ?? 50) || 0)}:${Math.round(Number(sn.army) || 0)}:${Math.round(Number(sn.stability) || 0)}:${relPart}:${flags}:${String(sn.annexedBy || '')}:${String(sn.vassalOf || '')}`
);
}
const digest = fnv64Hex(rows.join(';'));
return `${totalCount}:${annexedByPlayer}:${vassalOfPlayer}:${alliesOfPlayer}:${defensePactsWithPlayer}:${hostileToPlayer}:${totalAnnexed}:${totalVassals}:${digest}`;
}
function canonicalPayloadStringLegacyV8(p) {
if (!p || typeof p !== 'object') return '';
const safeP = stripUiFieldsForChecksum(p);
const st = safeP.stats || {};
const resDone = Array.isArray(safeP.research?.completed) ? [...safeP.research.completed].sort().join(',') : '';
const spDone = Array.isArray(safeP.spaceProgram?.completedStages) ? [...safeP.spaceProgram.completedStages].sort().join(',') : '';
const projDone = Array.isArray(safeP.completedProjects) ? [...safeP.completedProjects].sort().join(',') : '';
const natKeys = safeP.nations ? Object.keys(safeP.nations) : [];
let annexedByPlayer = 0;
let vassalOfPlayer = 0;
for (let i = 0; i < natKeys.length; i++) {
const sn = safeP.nations[natKeys[i]];
if (!sn) continue;
if (sn.annexedBy === safeP.playerId) annexedByPlayer++;
if (sn.vassalOf === safeP.playerId) vassalOfPlayer++;
}
const fedMembers = Array.isArray(safeP.federation?.members) ? safeP.federation.members.length : 0;
const effRegime = String(safeP.regime || safeP.orientation || '');
return [
SALT,
String(safeP.playerId || ''),
Math.round(Number(safeP.turn) || 0),
effRegime,
String(safeP.difficulty || ''),
Math.round(Number(st.pop) || 0),
Math.round(Number(st.pib) || 0),
Math.round(Number(st.pouv) || 0),
Math.round(Number(st.bud) || 0),
Math.round(Number(st.arm) || 0),
Math.round(Number(safeP.softPower) || 0),
Math.round(Number(safeP.defconTension) || 0),
Math.round(Number(safeP.threatLevel) || 0),
annexedByPlayer,
vassalOfPlayer,
fedMembers,
resDone,
spDone,
projDone,
safeP.integrityCompromised ? '1' : '0'
].join('|');
}
function canonicalExtendedPayloadStringLegacyV8(p) {
const base = canonicalPayloadStringLegacyV8(p);
if (!p || typeof p !== 'object') return base;
const rules = p.campaignRules || {};
const ds = p.defconSystem || {};
const arms = ds.armsRace || {};
const esp = ds.espionage || {};
const debtPct = p.debt && Number.isFinite(Number(p.debt.ratioPct)) ? Math.round(Number(p.debt.ratioPct) * 10) : 0;
const corpPts = p.corporate && Number.isFinite(Number(p.corporate.points)) ? Math.round(Number(p.corporate.points)) : 0;
const warheads = Number.isFinite(Number(ds.warheads)) ? Math.round(Number(ds.warheads)) : 0;
const progStage = Number.isFinite(Number(ds.programStage)) ? Math.round(Number(ds.programStage)) : 0;
const stolenPatents = Array.isArray(esp.stolenPatents) ? esp.stolenPatents.length : 0;
const fissile = Number.isFinite(Number(arms.fissileStock)) ? Math.round(Number(arms.fissileStock)) : 0;
const loyal = Number.isFinite(Number(p.armyLoyalty)) ? Math.round(Number(p.armyLoyalty)) : (Number.isFinite(Number(p.revolution?.armyLoyalty)) ? Math.round(Number(p.revolution.armyLoyalty)) : 0);
const spaceWinner = String(p.spaceProgram?.worldFirstFinalWinner || '');
return [
EXT_SALT,
base,
rules.ironman ? '1' : '0',
rules.noNukes ? '1' : '0',
debtPct,
corpPts,
warheads,
progStage,
fissile,
stolenPatents,
loyal,
spaceWinner
].join('|');
}
function canonicalPayloadString(p) {
if (!p || typeof p !== 'object') return '';
const safeP = stripUiFieldsForChecksum(p);
const st = safeP.stats || {};
const resDone = Array.isArray(safeP.research?.completed) ? [...safeP.research.completed].map(String).sort().join(',') : '';
const resActiveObj = safeP.research && safeP.research.active && typeof safeP.research.active === 'object' ? safeP.research.active : null;
const resActive = resActiveObj
? `${String(resActiveObj.id || '')}:${Math.round(Number(resActiveObj.turnsLeft ?? resActiveObj.remaining ?? 0) || 0)}:${Math.round(Number(resActiveObj.totalTurns ?? 0) || 0)}`
: '';
const worldFirsts = serializeSortedRecord(safeP.worldFirstTechs);
const debtObj = safeP.debt && typeof safeP.debt === 'object' ? safeP.debt : {};
const debtSummary = [
Number.isFinite(Number(debtObj.ratioPct)) ? Math.round(Number(debtObj.ratioPct) * 10) : 0,
Number.isFinite(Number(debtObj.interestRate)) ? Math.round(Number(debtObj.interestRate) * 100) : 0,
String(debtObj.rating || ''),
debtObj.crisisActive ? '1' : '0',
Math.round(Number(safeP.sovereignFundLevel) || 0)
].join(':');
const corpObj = safeP.corporate && typeof safeP.corporate === 'object' ? safeP.corporate : {};
const corpPts = Number.isFinite(Number(corpObj.points)) ? Math.round(Number(corpObj.points)) : 0;
const corpCount = Array.isArray(corpObj.companies) ? corpObj.companies.length : 0;
const ds = safeP.defconSystem && typeof safeP.defconSystem === 'object' ? safeP.defconSystem : {};
const arms = ds.armsRace && typeof ds.armsRace === 'object' ? ds.armsRace : {};
const esp = ds.espionage && typeof ds.espionage === 'object' ? ds.espionage : {};
const warheads = Number.isFinite(Number(ds.warheads)) ? Math.round(Number(ds.warheads)) : 0;
const progStage = Number.isFinite(Number(ds.programStage)) ? Math.round(Number(ds.programStage)) : 0;
const nukeStrikes = Number.isFinite(Number(ds.nuclearStrikesCount)) ? Math.round(Number(ds.nuclearStrikesCount)) : 0;
const fissile = Number.isFinite(Number(arms.fissileStock)) ? Math.round(Number(arms.fissileStock)) : 0;
const stolenPatents = Array.isArray(esp.stolenPatents) ? [...esp.stolenPatents].map(String).sort().join(',') : '';
const trophiesCanon = safeP.trophies && typeof safeP.trophies === 'object'
? Object.keys(safeP.trophies).filter(k => Boolean(safeP.trophies[k])).sort().join(',')
: '';
const spDone = Array.isArray(safeP.spaceProgram?.completedStages) ? [...safeP.spaceProgram.completedStages].map(String).sort().join(',') : '';
const spaceWinner = String(safeP.spaceProgram?.worldFirstFinalWinner || '');
const projDone = Array.isArray(safeP.completedProjects) ? [...safeP.completedProjects].map(String).sort().join(',') : '';
const fedMembers = Array.isArray(safeP.federation?.members) ? [...safeP.federation.members].map(String).sort().join(',') : '';
const loyal = Number.isFinite(Number(safeP.armyLoyalty))
? Math.round(Number(safeP.armyLoyalty))
: (Number.isFinite(Number(safeP.revolution?.armyLoyalty)) ? Math.round(Number(safeP.revolution.armyLoyalty)) : 0);
const nationsSummary = summarizeNationsForSeal(safeP.nations, safeP.playerId);
const effRegime = String(safeP.regime || safeP.orientation || '');
return [
SALT_V2,
String(safeP.playerId || ''),
Math.round(Number(safeP.turn) || 0),
effRegime,
String(safeP.difficulty || ''),
String(safeP.scenario || ''),
Math.round(Number(st.pop) || 0),
Math.round(Number(st.pib) || 0),
Math.round(Number(st.pouv) || 0),
Math.round(Number(st.bud) || 0),
Math.round(Number(st.arm) || 0),
Math.round(Number(safeP.softPower) || 0),
Math.round(Number(safeP.defconTension) || 0),
Math.round(Number(safeP.threatLevel) || 0),
loyal,
resDone,
resActive,
worldFirsts,
debtSummary,
`${corpPts}:${corpCount}`,
`${warheads}:${progStage}:${nukeStrikes}:${fissile}:${stolenPatents}`,
trophiesCanon,
spDone,
spaceWinner,
projDone,
fedMembers,
nationsSummary,
safeP.integrityCompromised ? '1' : '0'
].join('|');
}
function canonicalExtendedPayloadString(p) {
const base = canonicalPayloadString(p);
if (!p || typeof p !== 'object') return base;
const safeP = stripUiFieldsForChecksum(p);
const rules = safeP.campaignRules || {};
const warsCount = Array.isArray(safeP.wars) ? safeP.wars.length : 0;
const formedId = String(safeP.formedNation?.id || safeP.formedNation?.name || '');
return [
EXT_SALT_V2,
base,
rules.ironman ? '1' : '0',
rules.noNukes ? '1' : '0',
rules.freeDiplomacy ? '1' : '0',
rules.bonusTreasury ? '1' : '0',
warsCount,
safeP.endlessMode ? '1' : '0',
safeP.nukeUsed ? '1' : '0',
Math.round(Number(safeP.defcon) || 5),
formedId
].join('|');
}
function signPayloadSyncLegacy(p) {
const canon = canonicalPayloadStringLegacyV8(p);
return `H26-${fnv64Hex(canon)}-${fnv64Hex(canon.split('').reverse().join(''))}`;
}
function signPayloadExtendedSyncLegacy(p) {
const canon = canonicalExtendedPayloadStringLegacyV8(p);
return `H26X-${fnv64Hex(canon)}-${fnv64Hex(canon.split('').reverse().join(''))}`;
}
function signPayloadSync(p) {
const canon = canonicalPayloadString(p);
return `H26-${fnv64Hex(canon)}-${fnv64Hex(canon.split('').reverse().join(''))}`;
}
function signPayloadExtendedSync(p) {
const canon = canonicalExtendedPayloadString(p);
return `H26X-${fnv64Hex(canon)}-${fnv64Hex(canon.split('').reverse().join(''))}`;
}
async function sha256HexOfString(text) {
try {
if (typeof crypto === 'undefined' || !crypto.subtle || typeof TextEncoder === 'undefined') return null;
const buf = new TextEncoder().encode(String(text || ''));
const hashBuf = await crypto.subtle.digest('SHA-256', buf);
return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('');
} catch (_) {
return null;
}
}
async function signPayloadSha256(p) {
return sha256HexOfString(canonicalExtendedPayloadString(p));
}
async function signPayloadSha256Legacy(p) {
return sha256HexOfString(canonicalExtendedPayloadStringLegacyV8(p));
}
async function verifyPayloadSha256(entry) {
if (!entry || typeof entry !== 'object' || !entry.payload || typeof entry.payload !== 'object') {
return { checked: false, valid: false, reason: 'Structure de sauvegarde invalide.' };
}
const rawSig = entry.sigSha256;
// Tolérance explicite de l'absence de sigSha256 lors de l'import d'anciennes sauvegardes v8
if (rawSig === undefined || rawSig === null || rawSig === '') {
return { checked: false, valid: true, reason: '' };
}
const normSig = String(rawSig).trim().toLowerCase();
if (!/^[0-9a-f]{64}$/.test(normSig)) {
return { checked: true, valid: false, reason: 'Format d’empreinte SHA-256 invalide.' };
}
const expectedV2 = await signPayloadSha256(entry.payload);
if (!expectedV2) {
return { checked: false, valid: true, reason: '' };
}
if (constantTimeEqual(normSig, expectedV2)) {
return { checked: true, valid: true, reason: '' };
}
// Compatibilité ascendante avec les sauvegardes v8 déjà signées sous l'ancien format canonique
const syncCheck = validateSaveEntry(entry);
if (syncCheck.valid && !syncCheck.tampered && syncCheck.legacySeal) {
const expectedLegacy = await signPayloadSha256Legacy(entry.payload);
if (expectedLegacy && constantTimeEqual(normSig, expectedLegacy)) {
return { checked: true, valid: true, reason: '' };
}
}
return { checked: true, valid: false, reason: 'Empreinte cryptographique SHA-256 de sauvegarde altérée.' };
}
function validateSaveEntry(entry) {
if (!entry || typeof entry !== 'object' || !entry.payload || typeof entry.payload !== 'object') {
return { valid: false, tampered: true, reason: 'Structure de sauvegarde invalide.' };
}
const p = entry.payload;
if (typeof p.playerId !== 'string' || !COUNTRIES_MAP[p.playerId]) {
return { valid: false, tampered: true, reason: 'Identifiant de nation invalide.' };
}
if (typeof p.turn !== 'number' || !Number.isFinite(p.turn) || p.turn < 1 || p.turn > 12000) {
return { valid: false, tampered: true, reason: 'Numéro de tour hors bornes.' };
}
const st = p.stats;
if (!st || typeof st !== 'object') {
return { valid: false, tampered: true, reason: 'Statistiques nationales manquantes.' };
}
for (const k of ['pop', 'pib', 'pouv', 'bud', 'arm']) {
if (typeof st[k] !== 'number' || !Number.isFinite(st[k]) || st[k] < 0 || st[k] > 100) {
return { valid: false, tampered: true, reason: `Jauge "${k}" hors limites (0–100).` };
}
}
if (p.softPower !== undefined && (typeof p.softPower !== 'number' || !Number.isFinite(p.softPower) || p.softPower < 0 || p.softPower > 100)) {
return { valid: false, tampered: true, reason: 'Rayonnement Culturel hors limites.' };
}
if (p.defconTension !== undefined && (typeof p.defconTension !== 'number' || !Number.isFinite(p.defconTension) || p.defconTension < 0 || p.defconTension > 100)) {
return { valid: false, tampered: true, reason: 'Tension DEFCON hors limites.' };
}
if (p.armyLoyalty !== undefined && (typeof p.armyLoyalty !== 'number' || !Number.isFinite(p.armyLoyalty) || p.armyLoyalty < 0 || p.armyLoyalty > 100)) {
return { valid: false, tampered: true, reason: 'Loyauté militaire hors limites.' };
}
if (p.debt && p.debt.ratioPct !== undefined && (typeof p.debt.ratioPct !== 'number' || !Number.isFinite(p.debt.ratioPct) || p.debt.ratioPct < 0 || p.debt.ratioPct > 1200)) {
return { valid: false, tampered: true, reason: 'Ratio de dette souveraine hors limites.' };
}
if (p.corporate && p.corporate.points !== undefined && (typeof p.corporate.points !== 'number' || !Number.isFinite(p.corporate.points) || p.corporate.points < 0 || p.corporate.points > 1000000)) {
return { valid: false, tampered: true, reason: 'Indice boursier hors limites.' };
}
if (p.defconSystem && p.defconSystem.warheads !== undefined && (typeof p.defconSystem.warheads !== 'number' || !Number.isFinite(p.defconSystem.warheads) || p.defconSystem.warheads < 0 || p.defconSystem.warheads > 50000)) {
return { valid: false, tampered: true, reason: 'Arsenal nucléaire hors limites.' };
}
const validTechIds = new Set(RESEARCH_TECHS_DEF.map(t => t.id));
if (typeof __BRIDGE__ !== 'undefined' && __BRIDGE__.techSystem && __BRIDGE__.techSystem.LEGACY_TECH_ID_MAP) {
  Object.keys(__BRIDGE__.techSystem.LEGACY_TECH_ID_MAP).forEach(oldId => validTechIds.add(oldId));
}
if (Array.isArray(p.research?.completed)) {
for (const tid of p.research.completed) {
if (!validTechIds.has(tid)) {
return { valid: true, tampered: true, reason: `Technologie inconnue détectée (${String(tid).slice(0, 20)}).` };
}
}
}
const validSpaceIds = new Set(SPACE_MILESTONES_DEF.map(s => s.id));
if (Array.isArray(p.spaceProgram?.completedStages)) {
for (const sid of p.spaceProgram.completedStages) {
if (!validSpaceIds.has(sid)) {
return { valid: true, tampered: true, reason: `Étape spatiale inconnue détectée (${String(sid).slice(0, 20)}).` };
}
}
}
const expectedSigV2 = signPayloadSync(p);
let matchedV2 = false;
let matchedLegacy = false;
if (entry.checksum) {
const rawChecksum = String(entry.checksum);
if (constantTimeEqual(rawChecksum, expectedSigV2)) {
matchedV2 = true;
} else if (constantTimeEqual(rawChecksum, signPayloadSyncLegacy(p))) {
matchedLegacy = true;
} else {
return { valid: true, tampered: true, reason: 'Signature cryptographique de sauvegarde altérée.' };
}
} else if ((entry.version || 0) >= 7) {
return { valid: true, tampered: true, reason: 'Signature de sauvegarde manquante.' };
}
if (entry.integritySeal) {
const rawSeal = String(entry.integritySeal);
const expectedExtV2 = signPayloadExtendedSync(p);
const matchesExtV2 = constantTimeEqual(rawSeal, expectedExtV2);
const matchesExtLegacy = matchedLegacy && constantTimeEqual(rawSeal, signPayloadExtendedSyncLegacy(p));
if (!matchesExtV2 && !matchesExtLegacy) {
return { valid: true, tampered: true, reason: 'Sceau d’intégrité étendu altéré (paramètres stratégiques modifiés).' };
}
}
// Si sigSha256 est présente, vérifier son format hexadécimal (son absence reste tolérée pour les anciennes sauvegardes v8)
if (entry.sigSha256 !== undefined && entry.sigSha256 !== null && entry.sigSha256 !== '') {
if (!/^[0-9a-f]{64}$/i.test(String(entry.sigSha256).trim())) {
return { valid: true, tampered: true, reason: 'Format d’empreinte SHA-256 invalide.' };
}
}
if (p.integrityCompromised) {
return { valid: true, tampered: true, reason: p.integrityReason || 'Sauvegarde marquée comme modifiée.' };
}
return { valid: true, tampered: false, reason: '', legacySeal: matchedLegacy && !matchedV2 };
}
function captureSnapshotMetrics() {
let owned = 0;
for (const id in state.nations) {
const n = state.nations[id];
if (!n) continue;
if (id === state.playerId || n.annexedBy === state.playerId || n.vassalOf === state.playerId) owned++;
}
const warheads = Math.max(0, Math.round(Number(state.defconSystem?.warheads || 0)));
const ironmanBit = state.campaignRules && state.campaignRules.ironman ? 1 : 0;
return {
turn: (Math.round(state.turn || 1) ^ MASK) >>> 0,
pop: (Math.round(state.stats?.pop || 0) ^ MASK) >>> 0,
pib: (Math.round(state.stats?.pib || 0) ^ MASK) >>> 0,
pouv: (Math.round(state.stats?.pouv || 0) ^ MASK) >>> 0,
bud: (Math.round(state.stats?.bud || 0) ^ MASK) >>> 0,
arm: (Math.round(state.stats?.arm || 0) ^ MASK) >>> 0,
owned: (owned ^ MASK) >>> 0,
techs: ((state.research?.completed?.length || 0) ^ MASK) >>> 0,
space: ((state.spaceProgram?.completedStages?.length || 0) ^ MASK) >>> 0,
warheads: (warheads ^ MASK) >>> 0,
ironman: (ironmanBit ^ MASK) >>> 0
};
}
function syncShadow() {
if (!state.started) { _shadow = null; return; }
_shadow = captureSnapshotMetrics();
}
function flagTampering(reason) {
if (!state.integrityCompromised) {
state.integrityCompromised = true;
state.integrityReason = String(reason || 'Altération d’intégrité détectée');
if (typeof addChronicle === 'function') {
addChronicle(`⚠️ MODE SANDBOX : Intégrité de session altérée (${state.integrityReason}). Trophées officiels et Cloud désactivés.`, 'danger');
}
}
const badge = document.getElementById('hud-integrity-badge');
if (badge) badge.style.display = 'inline-flex';
}
function auditRuntime(context = 'turn') {
if (!state.started || state.ended) return true;
for (const k of ['pop', 'pib', 'pouv', 'bud', 'arm']) {
const v = state.stats[k];
if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 100) {
flagTampering(`Jauge ${k} hors bornes (${v})`);
state.stats[k] = clamp(Number(v) || 50, 0, 100);
return false;
}
}
if (!_shadow) {
syncShadow();
return true;
}
const prevTurn = (_shadow.turn ^ MASK) >>> 0;
const prevPop = (_shadow.pop ^ MASK) >>> 0;
const prevPib = (_shadow.pib ^ MASK) >>> 0;
const prevBud = (_shadow.bud ^ MASK) >>> 0;
const prevArm = (_shadow.arm ^ MASK) >>> 0;
const prevTechs = (_shadow.techs ^ MASK) >>> 0;
const prevSpace = (_shadow.space ^ MASK) >>> 0;
const prevWarheads = (_shadow.warheads ^ MASK) >>> 0;
const prevIronman = (_shadow.ironman ^ MASK) >>> 0;
const curTechs = state.research?.completed?.length || 0;
const curSpace = state.spaceProgram?.completedStages?.length || 0;
const curWarheads = Math.max(0, Math.round(Number(state.defconSystem?.warheads || 0)));
const curIronman = state.campaignRules && state.campaignRules.ironman ? 1 : 0;
const turnJump = (state.turn || 1) - prevTurn;
if (turnJump < 0 || turnJump > 6) {
flagTampering(`Saut temporel impossible (${prevTurn} → ${state.turn}, ${context})`);
syncShadow();
return false;
}
if (prevIronman !== curIronman) {
flagTampering(`Modification non autorisée du statut Ironman (${context})`);
syncShadow();
return false;
}
if (curWarheads - prevWarheads > 60) {
flagTampering(`Prolifération nucléaire anormale (+${curWarheads - prevWarheads} ogives en un cycle)`);
syncShadow();
return false;
}
if (curTechs - prevTechs > 2) {
flagTampering(`Déblocage R&D non autorisé (+${curTechs - prevTechs} techs en un cycle)`);
syncShadow();
return false;
}
if (curSpace - prevSpace > 1) {
flagTampering(`Progression spatiale non autorisée (+${curSpace - prevSpace} étapes)`);
syncShadow();
return false;
}
if (
(state.stats.pop - prevPop > 45) ||
(state.stats.pib - prevPib > 45) ||
(state.stats.bud - prevBud > 50) ||
(state.stats.arm - prevArm > 45)
) {
flagTampering(`Saut de statistiques anormal détecté (${context})`);
syncShadow();
return false;
}
return true;
}
function reset() {
_shadow = null;
state.integrityCompromised = false;
state.integrityReason = '';
const badge = document.getElementById('hud-integrity-badge');
if (badge) badge.style.display = 'none';
}
return Object.freeze({
signPayloadSync,
signPayloadExtendedSync,
signPayloadSha256,
verifyPayloadSha256,
validateSaveEntry,
syncShadow,
auditRuntime,
flagTampering,
reset
});
})();
function freezeStaticGameData(includeGeometry = false) {
try {
if (typeof RESEARCH_TECHS_DEF !== 'undefined') deepFreeze(RESEARCH_TECHS_DEF);
if (typeof FORMABLE_NATIONS_DEF !== 'undefined') deepFreeze(FORMABLE_NATIONS_DEF);
if (includeGeometry && typeof STRAITS_DEF !== 'undefined') deepFreeze(STRAITS_DEF);
if (typeof GRAND_PROJECTS_DEF !== 'undefined') deepFreeze(GRAND_PROJECTS_DEF);
if (typeof REAL_2026_BASE_STATS !== 'undefined') deepFreeze(REAL_2026_BASE_STATS);
if (typeof SPACE_MILESTONES_DEF !== 'undefined') deepFreeze(SPACE_MILESTONES_DEF);
if (typeof WORLD_MARKET_RESOURCES !== 'undefined') deepFreeze(WORLD_MARKET_RESOURCES);
if (typeof INITIAL_BLOCS_DEF !== 'undefined') deepFreeze(INITIAL_BLOCS_DEF);
if (typeof POWER_STATURE_BASE !== 'undefined') deepFreeze(POWER_STATURE_BASE);
if (includeGeometry && typeof CONTINENTAL_COUNCILS !== 'undefined') deepFreeze(CONTINENTAL_COUNCILS);
if (typeof FISCAL_POLICIES_DEF !== 'undefined') deepFreeze(FISCAL_POLICIES_DEF);
if (typeof COUNTRIES_DEF !== 'undefined') {
Object.seal(COUNTRIES_DEF);
const immutableKeys = ['id', 'name', 'capital', 'tier', 'tierLabel', 'warCostMult', 'metropoleId', 'isoNum', 'continent', 'baseStats', 'passiveTrait'];
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const d = COUNTRIES_DEF[i];
if (!d || Object.isFrozen(d)) continue;
if (d.baseStats) deepFreeze(d.baseStats);
if (d.passiveTrait) deepFreeze(d.passiveTrait);
if (d.landNeighbors) Object.freeze(d.landNeighbors);
if (d.seaLinks) Object.freeze(d.seaLinks);
if (d.neighbors) Object.freeze(d.neighbors);
if (includeGeometry) {
deepFreeze(d);
} else {
for (let k = 0; k < immutableKeys.length; k++) {
const prop = immutableKeys[k];
if (Object.prototype.hasOwnProperty.call(d, prop)) {
const desc = Object.getOwnPropertyDescriptor(d, prop);
if (desc && desc.configurable) {
Object.defineProperty(d, prop, { value: d[prop], writable: false, configurable: false, enumerable: true });
}
}
}
}
}
if (includeGeometry) Object.freeze(COUNTRIES_DEF);
}
} catch (_) {}
}
