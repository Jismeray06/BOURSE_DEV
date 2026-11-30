// Rattache aux établissements les logos suivis par Git (uploads/establishments).
// Git transporte les images, mais pas la base de données : à lancer une fois sur chaque nouvelle machine.
// Un établissement qui a déjà un logo n'est jamais modifié.
import { PrismaClient } from '@prisma/client';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LOGOS = {
  'ENS': '645ae7b0-6dfc-4f1f-8da4-b209d5b3a0d6.jpg',
  'FSTE': '34c24e4d-caf6-4ba0-b50f-ad79888984f7.jpg',
  'IOSTM': '5b0b4bec-a7fc-4227-b1aa-32ddf91eb453.jpg',
  'ISSTM': 'ff34e2a4-f212-4feb-9171-e52bb8a25c20.jpg',
  'IUGM': 'd794efb0-ea7e-4755-8ca2-3d635c41469f.jpg',
  'IUTAM': '6d343fcf-cd5c-4e33-8c72-5c36a2ac2a8a.jpg',
  'EDSP': '0e0c99f5-7286-4a80-8d3d-a70fd4cb95b8.jpg',
  'École de Pharmacie': 'c587748b-a4b8-4a31-89ea-50444bc469ce.jpg',
  'ELCI': '3a9e2c2e-e2df-412c-9f59-bbf856de2dbe.jpg',
  'École de Vétérinaire': 'ce7c51ad-ce8b-4206-82bf-7074f3182582.jpg',
};

const prisma = new PrismaClient();

async function main() {
  for (const [name, file] of Object.entries(LOGOS)) {
    if (!existsSync(fileURLToPath(new URL(`../uploads/establishments/${file}`, import.meta.url)))) {
      console.log(`✗ ${name} : image introuvable (${file})`);
      continue;
    }
    const { count } = await prisma.establishment.updateMany({ where: { name, logoUrl: null }, data: { logoUrl: `/uploads/establishments/${file}` } });
    console.log(count ? `✓ ${name} : logo rattaché` : `– ${name} : inchangé (logo déjà présent ou établissement absent)`);
  }
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
