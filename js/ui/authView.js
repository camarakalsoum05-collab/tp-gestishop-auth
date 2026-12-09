// On importe les fonctions de connexion/inscription depuis notre service auth.js
import { inscrire, connecter } from "../services/auth.js";
// On importe l'outil qui vérifie si les champs sont bien remplis
import { validerInscription } from "../utils/validators.js";
// On importe la petite notification (toast) qui s'affiche en bas de l'écran
import { toast } from "../utils/helpers.js";

// Petite fonction outil pour afficher les messages d'erreur en rouge sous chaque champ
const afficherErreurs = (form, erreurs) => {
  // 1. On efface d'abord tous les anciens messages d'erreur
  form.querySelectorAll("[data-erreur]").forEach((p) => (p.textContent = ""));
  // 2. Pour chaque champ qui a une erreur, on écrit le message dans son <p data-erreur="...">
  Object.entries(erreurs).forEach(([champ, message]) => {
    const zoneErreur = form.querySelector(`[data-erreur="${champ}"]`);
    if (zoneErreur) zoneErreur.textContent = message;
  });
};

// =========================================================================
// ÉCRAN M2 : FORMULAIRE D'INSCRIPTION (#/inscription)
// =========================================================================
export const afficherInscription = (conteneur) => {
  // On injecte le code HTML du formulaire dans la page (Prénom et Nom côte à côte)
  conteneur.innerHTML = `
    <section class="carte">
      <h1>Créer un compte</h1>
      <form id="form-inscription" novalidate>
        <div class="grille-2">
          <div>
            <label for="prenom">Prénom *</label>
            <input type="text" id="prenom" name="prenom" />
            <p class="erreur" data-erreur="prenom"></p>
          </div>
          <div>
            <label for="nom">Nom *</label>
            <input type="text" id="nom" name="nom" />
            <p class="erreur" data-erreur="nom"></p>
          </div>
        </div>

        <label for="email">Adresse email *</label>
        <input type="email" id="email" name="email" />
        <p class="erreur" data-erreur="email"></p>

        <label for="motDePasse">Mot de passe *</label>
        <input type="password" id="motDePasse" name="motDePasse" />
        <small>8 caractères minimum, dont 1 majuscule et 1 chiffre.</small>
        <p class="erreur" data-erreur="motDePasse"></p>

        <label for="confirmation">Confirmer le mot de passe *</label>
        <input type="password" id="confirmation" name="confirmation" />
        <p class="erreur" data-erreur="confirmation"></p>

        <button type="submit" class="btn btn--primary">Créer mon compte</button>
      </form>
      <p>Déjà inscrit ? <a href="#/connexion">Se connecter</a></p>
    </section>
  `;

  // On récupère le formulaire et on écoute le clic sur "Créer mon compte"
  const form = conteneur.querySelector("#form-inscription");
  form.addEventListener("submit", (event) => {
    event.preventDefault(); // Empêche la page de se recharger toute seule

    // Récupère toutes les valeurs tapées dans le formulaire sous forme d'objet
    const donnees = Object.fromEntries(new FormData(form));

    // Vérifie les règles (longueur du nom, format email, mot de passe...)
    const erreurs = validerInscription(donnees);
    afficherErreurs(form, erreurs);
    // S'il y a au moins une erreur, on s'arrête là
    if (Object.keys(erreurs).length > 0) return;

    try {
      // On enlève "confirmation" et on garde le reste dans "compte"
      const { confirmation, ...compte } = donnees;
      // On enregistre le compte
      inscrire(compte);
      // On connecte automatiquement le nouvel utilisateur
      connecter(compte.email, compte.motDePasse);
      // On affiche un message de bienvenue et on va vers la page Produits
      toast(`Bienvenue ${compte.prenom} !`);
      location.hash = "#/produits";
    } catch ({ message }) {
      // Si l'email existe déjà, on affiche l'erreur sous le champ email
      afficherErreurs(form, { email: message });
    }
  });
};

// =========================================================================
// ÉCRAN M3 : FORMULAIRE DE CONNEXION (#/connexion)
// =========================================================================
export const afficherConnexion = (conteneur) => {
  // On injecte le code HTML du formulaire de connexion
  conteneur.innerHTML = `
    <section class="carte">
      <h1>Connexion</h1>
      <p class="erreur" id="erreur-globale"></p>
      <form id="form-connexion" novalidate>
        <label for="email">Adresse email</label>
        <input type="email" id="email" name="email" />

        <label for="motDePasse">Mot de passe</label>
        <input type="password" id="motDePasse" name="motDePasse" />

        <button type="submit" class="btn btn--primary">Se connecter</button>
      </form>
      <p>Pas encore de compte ? <a href="#/inscription">Créer un compte</a></p>
    </section>
  `;

  const form = conteneur.querySelector("#form-connexion");
  const zoneErreur = conteneur.querySelector("#erreur-globale");

  // On écoute le clic sur "Se connecter"
  form.addEventListener("submit", (event) => {
    event.preventDefault(); // Empêche le rechargement de la page
    zoneErreur.textContent = ""; // Efface l'ancienne erreur

    // Récupère l'email et le mot de passe tapés
    const { email, motDePasse } = Object.fromEntries(new FormData(form));

    try {
      // Tente de connecter l'utilisateur
      const session = connecter(email, motDePasse);
      toast(`Bienvenue ${session.prenom} !`);
      location.hash = "#/produits";
    } catch ({ message }) {
      // Si l'email ou le mot de passe est faux, affiche "Email ou mot de passe incorrect."
      zoneErreur.textContent = message;
    }
  });
};
