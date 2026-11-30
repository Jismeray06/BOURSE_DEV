// Petite présentation de chaque établissement, affichée à côté de la roue en haut de la page d'accueil.
// La clé est le nom exact de l'établissement (tel qu'il apparaît dans la liste).
// Un établissement absent d'ici s'affiche avec son nom et son logo, sans présentation.
// Textes courts (environ 170 caractères au plus) pour ne pas recouvrir les établissements voisins.
// Dates issues de recherches sur le web (novembre 2026) : à faire confirmer par chaque établissement.
export const ESTABLISHMENT_INFO: Record<string, string> = {
  'ENS': 'École Normale Supérieure de l’Université de Mahajanga, destinée à la formation des futurs enseignants.',
  'FSTE': 'Faculté des Sciences, de Technologies et de l’Environnement. Fondée en 1988, elle est présentée comme le premier établissement de l’université.',
  'IOSTM': 'Née en 1977 comme école de chirurgie dentaire, devenue institut en 1993. En 2023, elle avait déjà formé 1 428 chirurgiens-dentistes.',
  'ISSTM': 'Institut Supérieur des Sciences et Technologies de Mahajanga. Parcours en génie : informatique, civil, industriel, biomédical, électrique et d’autres.',
  'IUGM': 'Issu d’une formation en gestion ouverte en 2001, devenu institut en 2005. Premières filières en 2002 : commerce international et informatique de gestion.',
  'IUTAM': 'Ses origines remontent à 1996 : une formation en agriculture et élevage, rattachée à la Faculté des Sciences, complétée en 2002 par l’environnement.',
  'EDSP': 'École de Droit et Science Politique de l’Université de Mahajanga : droit privé et science politique.',
  'École de Pharmacie': 'Ouverte en 2020 à l’Université de Mahajanga, elle est la seconde école de pharmacie de Madagascar.',
  'ELCI': 'École des Langues Commerciales Internationales de l’Université de Mahajanga.',
  'École de Vétérinaire': 'École de formation vétérinaire de l’Université de Mahajanga.',
};
