// Interface wording that belongs to the app, not to a campaign, so campaigns saved in the database never miss a key.
const en = {
  menu: 'Menu', close: 'Close', prev: 'Previous', next: 'Next', of: 'of', seeAll: 'See all', seeFewer: 'Show fewer', viewPhoto: 'View photo',
  daysLeft: '{n} days left', dayLeft: '1 day left', lastDay: 'Last day to enter', closes: 'Entries close', prizesLabel: 'Prizes', stepsLabel: 'Steps', dishesLabel: 'Dishes from other cooks', pastWinners: 'Winners',
  stepDish: 'Your dish', stepCode: 'Your code', stepDetails: 'Your details', continue: 'Continue', back: 'Back', progress: 'Step {a} of {b}',
  change: 'Change', remove: 'Remove', drop: 'Take a photo, choose one, or drag it here', videoReady: 'Video ready to send',
  copy: 'Copy reference', copied: 'Copied', share: 'Tell a friend', shareText: 'I just entered the Savora competition.', entryReceived: 'Entry received', yourDetails: 'Keep this for your records',
  terms: 'Terms', winners: 'Winners', home: 'Home',
};
export type UI = typeof en;
const fr: UI = {
  menu: 'Menu', close: 'Fermer', prev: 'Précédent', next: 'Suivant', of: 'sur', seeAll: 'Tout voir', seeFewer: 'Voir moins', viewPhoto: 'Voir la photo',
  daysLeft: 'Plus que {n} jours', dayLeft: 'Plus qu’un jour', lastDay: 'Dernier jour pour participer', closes: 'Fin du jeu', prizesLabel: 'Lots', stepsLabel: 'Étapes', dishesLabel: 'Les plats des autres', pastWinners: 'Gagnants',
  stepDish: 'Votre plat', stepCode: 'Votre code', stepDetails: 'Vos coordonnées', continue: 'Continuer', back: 'Retour', progress: 'Étape {a} sur {b}',
  change: 'Changer', remove: 'Retirer', drop: 'Prenez une photo, choisissez-en une ou glissez-la ici', videoReady: 'Vidéo prête à envoyer',
  copy: 'Copier la référence', copied: 'Copié', share: 'En parler à un ami', shareText: 'Je viens de participer au jeu Savora.', entryReceived: 'Participation reçue', yourDetails: 'À conserver',
  terms: 'Règlement', winners: 'Gagnants', home: 'Accueil',
};
export const ui = (locale: string): UI => (locale === 'fr' ? fr : en);
