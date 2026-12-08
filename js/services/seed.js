import { produits } from "../data.js";
import { KEYS, lire, ecrire } from "./storage.js";

const LIBELLES = {
  informatique: "Informatique",
  telephonie: "Téléphonie",
  bureautique: "Bureautique",
};

export const initialiserDonnees = () => {
  // 1. Catégories déduites des produits
  if (lire(KEYS.CATEGORIES, null) === null) {
    // Explication (Étape 1) : produits.map(...) extrait toutes les catégories,
    // new Set(...) supprime automatiquement les doublons, et le spread [...]
    // reconvertit cet ensemble unique en un tableau standard manipulable.
    const codes = [...new Set(produits.map(({ categorie }) => categorie))];
    const categories = codes.map((code, index) => ({
      id: index + 1,
      code,
      libelle: LIBELLES[code] ?? code,
      description: "",
    }));
    ecrire(KEYS.CATEGORIES, categories);
  }

  // 2. Produits : copie de chaque objet (on ne modifie jamais data.js)
  if (lire(KEYS.PRODUITS, null) === null) {
    ecrire(KEYS.PRODUITS, produits.map((produit) => ({ ...produit })));
  }

  // 3. Premier administrateur (sinon personne ne pourrait en créer)
  if (lire(KEYS.USERS, null) === null) {
    ecrire(KEYS.USERS, [
      {
        id: 1,
        prenom: "Admin",
        nom: "GestiShop",
        email: "admin@gestishop.sn",
        motDePasse: "Admin@2026",
        role: "admin",
        creeLe: new Date().toISOString(),
      },
    ]);
  }
};
