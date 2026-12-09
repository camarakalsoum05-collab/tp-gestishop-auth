// On importe les outils pour lire, écrire et supprimer dans le localStorage
import { KEYS, lire, ecrire, supprimer } from "./storage.js";
// On importe la fonction qui calcule le prochain numéro (id) disponible
import { nextId } from "../utils/helpers.js";

// Récupère les infos de la personne connectée (ou null si personne n'est connecté)
export const getSession = () => lire(KEYS.SESSION, null);

// Répond VRAI (true) si quelqu'un est connecté, sinon FAUX (false)
export const estConnecte = () => getSession() !== null;

// Répond VRAI si la personne connectée est un administrateur 
export const estAdmin = () => getSession()?.role === "admin";

// Récupère la liste complète de tous les utilisateurs inscrits
export const listerUsers = () => lire(KEYS.USERS);

// Bloque l'action et lance un message d'erreur si l'utilisateur n'est pas connecté
export const exigerConnexion = () => {
  if (!estConnecte()) {
    throw new Error("Vous n'êtes pas connecté");
  }
};

// Fonction pour créer un nouveau compte
export const inscrire = ({ prenom, nom, email, motDePasse, role = "user" }) => {
  // 1. On récupère la liste actuelle des utilisateurs
  const users = lire(KEYS.USERS);
  // 2. On enlève les espaces inutiles et on met l'email en minuscules
  const emailPer = email.trim().toLowerCase();

  // 3. On cherche si un compte utilise déjà cet email
  const existeDeja = users.find((u) => u.email === emailPer);
  // Si oui, on arrête tout et on affiche une erreur
  if (existeDeja) {
    throw new Error("Un compte existe déjà avec cet email.");
  }

  // 4. On donne le rôle "admin" UNIQUEMENT si la personne qui crée le compte est déjà un admin
  const roleF = role === "admin" && estAdmin() ? "admin" : "user";

  // 5. On prépare la fiche du nouvel utilisateur avec les infos propres
  const NewCompte = {
    id: nextId(users),
    prenom: prenom.trim(),
    nom: nom.trim(),
    email: emailPer,
    motDePasse,
    role: roleF,
    creeLe: new Date().toISOString(), // Enregistre la date et l'heure d'aujourd'hui
  };

  // 6. On ajoute ce nouveau compte à la fin de la liste existante et on sauvegarde
  ecrire(KEYS.USERS, [...users, NewCompte]);
  return NewCompte;
};

// Fonction pour connecter un utilisateur
export const connecter = (email, motDePasse) => {
  // 1. On récupère tous les comptes enregistrés
  const users = lire(KEYS.USERS);
  // 2. On nettoie l'email tapé (sans espaces et en minuscules)
  const emailPer = email.trim().toLowerCase();

  // 3. On cherche le compte qui a à la fois le bon email ET le bon mot de passe
  const utilisateur = users.find(
    (u) => u.email === emailPer && u.motDePasse === motDePasse
  );

  // Si aucun compte ne correspond, on arrête tout et on signale l'erreur
  if (!utilisateur) {
    throw new Error("Email ou mot de passe incorrect.");
  }

  // 4. On met le mot de passe de côté ("cache") et on garde tout le reste dans "session"
  const { motDePasse: cache, ...session } = utilisateur;
  // 5. On enregistre la session dans le navigateur pour rester connecté
  ecrire(KEYS.SESSION, session);
  return session;
};

// Fonction pour déconnecter l'utilisateur (supprime la session du navigateur)
export const deconnecter = () => supprimer(KEYS.SESSION);
