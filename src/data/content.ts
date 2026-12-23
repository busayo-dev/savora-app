import { I } from '@/lib/images';

const countries = (...c: [string, string][]) => c.map(([v, l]) => ({ v, l }));
const ERR_EN = { name: 'Enter your full name', email: 'Enter a valid email address', phone: 'Enter a valid phone number', country: 'Choose your country', receipt: 'Use 4 to 30 letters, numbers or dashes', consent: 'Please accept the terms to enter', media: 'Choose a photo or video first', code: 'Enter the code from your pack', codeUsed: 'That code is not valid or has already been used', closed: 'Entries are closed', type: 'Use a JPG, PNG, WebP or MP4 file', size: 'That file is too large. Photos can be up to 5 MB and videos up to 30 MB', unavailable: 'Something went wrong. Please try again', rate: 'Too many entries from your connection. Please try again later', save: 'We could not save your entry. Please try again', missing: 'We could not find your upload. Please try again' };
const TERMS_EN = [
  'This is sample wording for a demonstration. It is not legal advice, and it must be replaced by terms reviewed by a lawyer before any real competition.',
  'Who can enter: people aged 18 or over who live in the countries listed on the entry form. Savora staff and their families cannot enter.',
  'How to enter: one entry per qualifying purchase. Send a photo or short video of a dish cooked with Savora Tomato Mix, together with the receipt number.',
  'Prizes and winners: a hamper is awarded each week and one grand prize at the end. Winners are chosen by a recorded draw and contacted by email and phone. A winner who does not reply within 14 days may be replaced.',
  'Your data: we use your details only to run this competition. You can ask to see or delete your data at any time. Entries are stored securely with restricted access, and every access is recorded.',
];

export const THEMES = {
  red: { '--main': '#C9291A', '--deep': '#8F1A10', '--paper': '#FFF4E0', '--paper2': '#F8E3BC', '--spot': '#F2A900' },
  green: { '--main': '#1B4332', '--deep': '#0F2B1F', '--paper': '#FFF4E0', '--paper2': '#F3E3BF', '--spot': '#F2A900' },
};
export const HEROES = {
  kitchen: { desktop: I.heroDesktop, mobile: I.heroMobile, alt: { en: 'A woman stirring a pot of jollof rice in a bright kitchen, with a Savora pouch on the counter', fr: 'Une femme remue une marmite de riz jollof dans une cuisine lumineuse, avec un sachet Savora sur le plan de travail' } },
  courtyard: { desktop: I.raffleDesktop, mobile: I.raffleMobile, alt: { en: 'A family sharing a festive lunch at a long table in a courtyard, with Savora pouches among the dishes', fr: "Une famille partage un repas de fête autour d'une longue table dans une cour, avec des sachets Savora parmi les plats" } },
};

export const COOK_EN = {
  nav: { how: 'How it works', prizes: 'Prizes', gallery: 'Gallery', winners: 'Winners' }, enter: 'Enter your dish', learn: 'How it works',
  hero: { desktop: I.heroDesktop, mobile: I.heroMobile, alt: HEROES.kitchen.alt.en },
  title: 'Show us what you cooked with Savora',
  lede: 'Buy a pack, cook your best dish and upload a photo with your receipt number. The best plate each week wins a hamper. One entry wins a whole kitchen.',
  closesIn: 'Entries close in', units: ['days', 'hours', 'minutes', 'seconds'], closed: 'Entries are closed. Thank you for cooking with us.', ribbon: 'Cook & Win',
  howTitle: 'Three steps from pot to prize',
  steps: [
    { title: 'Buy a Savora pack', body: 'Pick up Savora Tomato Mix from any shop and keep your receipt.', img: I.stepBuy, alt: 'Hands holding a Savora pouch at a market stall piled with tomatoes and peppers' },
    { title: 'Cook something good', body: 'Use the mix in any dish you like: jollof, stew, soup or shakshuka.', img: I.stepCook, alt: 'A pot of red tomato stew simmering on a gas hob next to an open Savora pouch' },
    { title: 'Photograph and upload', body: 'Send a photo or short video of your dish with the receipt number before entries close.', img: I.stepUpload, alt: 'A woman photographing a plate of jollof rice with her phone' },
  ],
  prizesTitle: 'A hamper every week. A kitchen at the end.',
  prizes: [
    { name: 'Every week', body: 'A non-stick pan, wooden spoons, a blender, kitchen towels and a stack of Savora packs, for the best plate of the week.', img: I.prizeWeekly, alt: 'A wicker hamper with cookware, a blender and four Savora pouches' },
    { name: 'Grand prize', body: 'A gas cooker with oven, a fridge-freezer and a microwave, drawn from every approved entry.', img: I.prizeGrand, alt: 'A gas cooker, a fridge-freezer and a microwave with a red bow' },
  ],
  freshTitle: 'Fresh from other kitchens',
  fresh: [
    { img: I.entry1, dish: 'Party jollof, chicken and plantain', name: 'Ada', country: 'Nigeria', alt: 'Jollof rice with grilled chicken and fried plantain on a white plate' },
    { img: I.entry2, dish: 'Tomato stew with rice and fish', name: 'Kofi', country: 'Ghana', alt: 'A bowl of white rice with red tomato stew and fried fish' },
    { img: I.entry3, dish: 'Spaghetti jollof with sausage and egg', name: 'Tunde', country: 'Nigeria', alt: 'Spaghetti in orange tomato sauce with sausage slices and a fried egg' },
    { img: I.entry4, dish: 'Chakchouka for Friday lunch', name: 'Amel', country: 'Algeria', alt: 'A cast iron skillet of tomato sauce with poached eggs' },
    { img: I.entry5, dish: 'Stuffed peppers with tomato rice', name: 'Chantal', country: 'DR Congo', alt: 'Baked red and yellow peppers stuffed with tomato rice' },
    { img: I.entry6, dish: 'Tomato soup and toast', name: 'Efua', country: 'Ghana', alt: 'A bowl of tomato soup with cream and two slices of toast' },
  ],
  form: {
    title: 'Enter your dish', intro: 'It takes about two minutes. Have your receipt and a photo or short video of your dish ready.',
    side: { img: I.formSide, alt: 'A laid table with jollof rice, chicken and plantain, and a Savora pouch' },
    name: 'Full name', email: 'Email', phone: 'Phone number', country: 'Country', countryPick: 'Choose your country',
    countries: countries(['Nigeria', 'Nigeria'], ['Ghana', 'Ghana'], ['Algeria', 'Algeria'], ['DR Congo', 'DR Congo'], ['South Africa', 'South Africa'], ['Other', 'Other']),
    receipt: 'Receipt number', receiptHint: 'Find it on your Savora receipt. Keep the receipt in case we ask to see it.',
    media: 'Your dish', mediaPick: 'Choose a photo or video', mediaHint: 'JPG, PNG or WebP up to 5 MB, or MP4 up to 30 MB.',
    code: 'Pack code', codeHint: 'The code is printed in the small white box on the back of the pack.',
    consent: 'I accept the competition terms and agree that Savora may use my details to run this competition.', termsLink: 'Terms',
    submit: 'Send my entry', sending: 'Sending your entry', errors: ERR_EN,
    thanks: { title: 'Your dish is in', body: 'We check every entry within three working days. Winners are contacted by email and phone. Keep your receipt safe.', refLabel: 'Your reference', back: 'Back to the competition' },
  },
  winnersTitle: 'Our winners', winnersIntro: 'Every winner here has agreed to be named. Congratulations to them, and thank you to everyone who cooked with us.', winnersEmpty: 'The first winners will be announced soon.',
  termsTitle: 'Competition terms', termsNote: 'Sample wording for a demonstration only. It is not legal advice.', terms: TERMS_EN,
  lastTitle: 'Your plate could be next', footer: 'Demonstration build by LibertyEdge. Fictional brand. Images are AI-generated.',
};
export type Content = typeof COOK_EN;

export const BUY_EN: Content = {
  ...COOK_EN, hero: { desktop: I.raffleDesktop, mobile: I.raffleMobile, alt: HEROES.courtyard.alt.en }, enter: 'Enter your code', ribbon: 'Buy & Win',
  title: 'Enter your Savora code and win', lede: 'Buy a Savora Tomato Mix pack, find the code on the back and enter it on this site. A hamper is drawn every week, and a full kitchen at the end.',
  howTitle: 'Three steps to a chance to win',
  steps: [
    { title: 'Buy a Savora pack', body: 'Find Savora Tomato Mix at your usual shop.', img: I.stepBuy, alt: COOK_EN.steps[0].alt },
    { title: 'Find the code', body: 'Turn the pack over. The code is printed in the small white box on the back.', img: I.codeCloseup, alt: 'The back of a Savora pouch held in a hand, showing a printed code in a white box' },
    { title: 'Enter it online', body: 'Type in your code and your details before the competition closes.', img: I.stepUpload, alt: COOK_EN.steps[2].alt },
  ],
  prizes: [{ ...COOK_EN.prizes[0], body: 'A non-stick pan, wooden spoons, a blender, kitchen towels and a stack of Savora packs, drawn from valid entries.' }, COOK_EN.prizes[1]],
  fresh: [], freshTitle: '',
  form: { ...COOK_EN.form, title: 'Enter your code', intro: 'It takes about two minutes. Keep your pack handy.', side: { img: I.codeCloseup, alt: 'The back of a Savora pouch showing where the code is printed' }, thanks: { ...COOK_EN.form.thanks, title: 'Your entry is in', body: 'We check every entry within three working days. Winners are contacted by email and phone. Keep your pack safe.', back: 'Back to the competition' } },
  terms: [TERMS_EN[0], TERMS_EN[1], 'How to enter: one entry per code. Enter the code printed on the back of a Savora Tomato Mix pack. Each code can be used once.', TERMS_EN[3], TERMS_EN[4]],
  lastTitle: 'Your code could win',
};

export const BUY_FR: Content = {
  nav: { how: 'Comment participer', prizes: 'Lots', gallery: 'Galerie', winners: 'Gagnants' }, enter: 'Saisir mon code', learn: 'Comment participer',
  hero: { desktop: I.raffleDesktop, mobile: I.raffleMobile, alt: HEROES.courtyard.alt.fr },
  title: 'Saisissez votre code Savora et tentez de gagner',
  lede: "Achetez un sachet Savora Tomato Mix, trouvez le code au dos et saisissez-le sur ce site. Un panier garni est tiré au sort chaque semaine, puis une cuisine équipée à la fin du jeu.",
  closesIn: 'Fin de la participation dans', units: ['jours', 'heures', 'minutes', 'secondes'], closed: "La participation est terminée. Merci d'avoir cuisiné avec nous.", ribbon: 'Achetez et gagnez',
  howTitle: 'Trois étapes pour tenter sa chance',
  steps: [
    { title: 'Achetez un sachet Savora', body: 'Trouvez Savora Tomato Mix dans votre boutique habituelle.', img: I.stepBuy, alt: 'Des mains tiennent un sachet Savora devant un étal de marché rempli de tomates et de poivrons' },
    { title: 'Trouvez le code', body: 'Retournez le sachet. Le code est imprimé dans le petit rectangle blanc au dos.', img: I.codeCloseup, alt: "Le dos d'un sachet Savora tenu à la main, avec un code imprimé dans un rectangle blanc" },
    { title: 'Saisissez-le en ligne', body: 'Entrez votre code et vos coordonnées avant la fin du jeu.', img: I.stepUpload, alt: 'Une femme photographie une assiette de riz jollof avec son téléphone' },
  ],
  prizesTitle: 'Un panier chaque semaine. Une cuisine à la fin.',
  prizes: [
    { name: 'Chaque semaine', body: 'Une poêle antiadhésive, des cuillères en bois, un blender, des torchons et des sachets Savora, tirés au sort parmi les participations valides.', img: I.prizeWeekly, alt: 'Un panier en osier avec des ustensiles de cuisine, un blender et quatre sachets Savora' },
    { name: 'Grand prix', body: 'Une cuisinière à gaz avec four, un réfrigérateur-congélateur et un micro-ondes.', img: I.prizeGrand, alt: 'Une cuisinière à gaz, un réfrigérateur-congélateur et un micro-ondes ornés d\'un ruban rouge' },
  ],
  freshTitle: '', fresh: [],
  form: {
    title: 'Participez avec votre code', intro: 'Cela prend environ deux minutes. Gardez votre sachet à portée de main.',
    side: { img: I.codeCloseup, alt: "Le dos d'un sachet Savora montrant où le code est imprimé" },
    name: 'Nom et prénom', email: 'E-mail', phone: 'Numéro de téléphone', country: 'Pays', countryPick: 'Choisissez votre pays',
    countries: countries(['Algeria', 'Algérie'], ['DR Congo', 'RD Congo'], ['Nigeria', 'Nigeria'], ['Ghana', 'Ghana'], ['South Africa', 'Afrique du Sud'], ['Other', 'Autre']),
    receipt: 'Numéro de ticket', receiptHint: '', media: 'Votre plat', mediaPick: 'Choisir une photo ou une vidéo', mediaHint: '',
    code: 'Code du sachet', codeHint: 'Le code est imprimé dans le petit rectangle blanc au dos du sachet.',
    consent: "J'accepte le règlement du jeu et j'autorise Savora à utiliser mes données pour organiser ce jeu.", termsLink: 'Règlement',
    submit: 'Envoyer ma participation', sending: 'Envoi en cours',
    errors: { name: 'Saisissez votre nom complet', email: 'Saisissez une adresse e-mail valide', phone: 'Saisissez un numéro de téléphone valide', country: 'Choisissez votre pays', receipt: 'Utilisez 4 à 30 lettres, chiffres ou tirets', consent: 'Veuillez accepter le règlement pour participer', media: "Choisissez d'abord une photo ou une vidéo", code: 'Saisissez le code de votre sachet', codeUsed: "Ce code n'est pas valide ou a déjà été utilisé", closed: 'La participation est terminée', type: 'Utilisez un fichier JPG, PNG, WebP ou MP4', size: 'Ce fichier est trop volumineux', unavailable: 'Une erreur est survenue. Veuillez réessayer', rate: 'Trop de participations depuis votre connexion. Veuillez réessayer plus tard', save: "Nous n'avons pas pu enregistrer votre participation. Veuillez réessayer", missing: "Nous n'avons pas trouvé votre fichier. Veuillez réessayer" },
    thanks: { title: 'Votre participation est enregistrée', body: 'Nous vérifions chaque participation sous trois jours ouvrés. Les gagnants sont contactés par e-mail et par téléphone. Conservez votre sachet.', refLabel: 'Votre référence', back: 'Retour au jeu' },
  },
  winnersTitle: 'Nos gagnants', winnersIntro: "Chaque gagnant a accepté d'être cité ici. Félicitations à eux, et merci à tous ceux qui ont participé.", winnersEmpty: 'Les premiers gagnants seront annoncés bientôt.',
  termsTitle: 'Règlement du jeu', termsNote: "Texte d'exemple pour la démonstration uniquement. Il ne constitue pas un avis juridique.",
  terms: [
    "Ceci est un texte d'exemple pour une démonstration. Il ne constitue pas un avis juridique et doit être remplacé par un règlement validé par un juriste avant tout jeu réel.",
    'Qui peut participer : les personnes majeures résidant dans les pays proposés dans le formulaire. Le personnel de Savora et leurs familles ne peuvent pas participer.',
    "Comment participer : une participation par code. Saisissez le code imprimé au dos d'un sachet Savora Tomato Mix. Chaque code ne peut être utilisé qu'une seule fois.",
    "Lots et gagnants : un panier garni est attribué chaque semaine et un grand prix à la fin du jeu. Les gagnants sont désignés par un tirage enregistré et contactés par e-mail et par téléphone. Un gagnant qui ne répond pas sous 14 jours peut être remplacé.",
    "Vos données : nous utilisons vos informations uniquement pour organiser ce jeu. Vous pouvez demander à les consulter ou à les supprimer à tout moment. Les participations sont conservées de façon sécurisée avec un accès restreint, et chaque accès est enregistré.",
  ],
  lastTitle: 'Votre code peut gagner', footer: 'Version de démonstration par LibertyEdge. Marque fictive. Images générées par IA.',
};
export const TEMPLATES = { cook: { type: 'media' as const, name: 'Cook & Win (photo and receipt)', content: { en: COOK_EN } }, buy: { type: 'code' as const, name: 'Buy & Win (pack code raffle)', content: { en: BUY_EN, fr: BUY_FR } } };
