import { lire, ecrire } from "./storage.js";
import { slugify } from "../utils/helpers.js";
import { listerProduits } from "./produits.js";

const CLE_CATEGORIES = "gestishop_categories";

export const listerCategories = () => {
  return lire(CLE_CATEGORIES) || [];
};

export const compterProduits = (codeCategorie) => {
  const produits = listerProduits();
  return produits.filter((p) => p.categorie === codeCategorie).length;
};

export const creerCategorie = ({ libelle, description = "" }) => {
  const categories = listerCategories();
  const code = slugify(libelle);

  if (!libelle || libelle.trim().length < 2) {
    throw new Error("Le libellé doit contenir au moins 2 caractères.");
  }

  if (categories.some((c) => c.code === code)) {
    throw new Error("Une catégorie avec ce nom existe déjà.");
  }

  const nouvelle = {
    id: Date.now().toString(),
    code,
    libelle: libelle.trim(),
    description: description.trim(),
  };

  categories.push(nouvelle);
  ecrire(CLE_CATEGORIES, categories);
  return nouvelle;
};

export const modifierCategorie = (id, { libelle, description = "" }) => {
  const categories = listerCategories();
  const index = categories.findIndex((c) => c.id === id);

  if (index === -1) {
    throw new Error("Catégorie introuvable.");
  }

  if (!libelle || libelle.trim().length < 2) {
    throw new Error("Le libellé doit contenir au moins 2 caractères.");
  }

  const nouveauCode = slugify(libelle);
  if (categories.some((c) => c.code === nouveauCode && c.id !== id)) {
    throw new Error("Une autre catégorie porte déjà ce nom.");
  }

  categories[index] = {
    ...categories[index],
    code: nouveauCode,
    libelle: libelle.trim(),
    description: description.trim(),
  };

  ecrire(CLE_CATEGORIES, categories);
  return categories[index];
};

export const supprimerCategorie = (id) => {
  const categories = listerCategories();
  const categorie = categories.find((c) => c.id === id);

  if (!categorie) {
    throw new Error("Catégorie introuvable.");
  }

  if (compterProduits(categorie.code) > 0) {
    throw new Error("Impossible de supprimer : des produits utilisent cette catégorie.");
  }

  ecrire(
    CLE_CATEGORIES,
    categories.filter((c) => c.id !== id)
  );
};