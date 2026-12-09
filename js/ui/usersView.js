// On importe les fonctions depuis notre service auth.js (sans toucher au localStorage directement)
import { listerUsers, inscrire } from "../services/auth.js";
// On importe la validation des formulaires
import { validerInscription } from "../utils/validators.js";
// On importe l'anti-XSS (escapeHtml) et les notifications (toast)
import { escapeHtml, toast } from "../utils/helpers.js";

// =========================================================================
// ÉCRAN M8 : GESTION DES UTILISATEURS (#/utilisateurs)
// =========================================================================
export const afficherUtilisateurs = (conteneur) => {
  // 1. On récupère la liste de tous les comptes enregistrés
  const users = listerUsers();

  // 2. On transforme chaque utilisateur en une ligne de tableau HTML
  // Le rest (...u) retire le mot de passe pour qu'il ne soit jamais affiché
  const lignesHtml = users
    .map(({ motDePasse, ...u }) => `
      <tr>
        <td>${escapeHtml(u.prenom)} ${escapeHtml(u.nom)}</td>
        <td>${escapeHtml(u.email)}</td>
        <td><span class="badge badge--${u.role}">${u.role}</span></td>
        <td>${new Date(u.creeLe).toLocaleDateString("fr-FR")}</td>
      </tr>
    `)
    .join("");

  // 3. On affiche le tableau à gauche et le formulaire de création à droite
  conteneur.innerHTML = `
    <section class="page-admin">
      <div>
        <h1>Utilisateurs (${users.length} comptes)</h1>
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Créé le</th>
            </tr>
          </thead>
          <tbody>${lignesHtml}</tbody>
        </table>
      </div>

      <div class="carte">
        <h2>Nouveau compte</h2>
        <form id="form-admin-user" novalidate>
          <label for="prenom">Prénom *</label>
          <input type="text" id="prenom" name="prenom" />
          <p class="erreur" data-erreur="prenom"></p>

          <label for="nom">Nom *</label>
          <input type="text" id="nom" name="nom" />
          <p class="erreur" data-erreur="nom"></p>

          <label for="email">Email *</label>
          <input type="email" id="email" name="email" />
          <p class="erreur" data-erreur="email"></p>

          <label for="motDePasse">Mot de passe *</label>
          <input type="password" id="motDePasse" name="motDePasse" />
          <small>8 caractères min., 1 majuscule et 1 chiffre.</small>
          <p class="erreur" data-erreur="motDePasse"></p>

          <label for="role">Rôle *</label>
          <select id="role" name="role">
            <option value="user">Utilisateur (user)</option>
            <option value="admin">Administrateur (admin)</option>
          </select>

          <button type="submit" class="btn btn--primary">Créer le compte</button>
        </form>
      </div>
    </section>
  `;

  // 4. On écoute l'envoi du formulaire "Nouveau compte"
  const form = conteneur.querySelector("#form-admin-user");
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // Récupère les champs tapés
    const donnees = Object.fromEntries(new FormData(form)); // fromEntries transforme une liste en objet
    

    // Réutilise validerInscription en copiant le mot de passe dans "confirmation"
    const erreurs = validerInscription({
      ...donnees,
      confirmation: donnees.motDePasse,
    });

    // Affiche les éventuelles erreurs sous les champs
    form.querySelectorAll("[data-erreur]").forEach((p) => (p.textContent = ""));
    Object.entries(erreurs).forEach(([champ, message]) => { // object.entries transforme l objet en une liste pour pouvoir parcourir avec forEach
      const zone = form.querySelector(`[data-erreur="${champ}"]`);
      if (zone) zone.textContent = message;
    });
    if (Object.keys(erreurs).length > 0) return;

    try {
      // Crée le compte (user ou admin puisque c'est un admin qui est connecté)
      inscrire(donnees);
      toast(`Compte ${donnees.prenom} (${donnees.role}) créé !`);
      // Recharge cet écran pour voir le nouveau compte dans le tableau
      afficherUtilisateurs(conteneur);
    } catch ({ message }) {
      form.querySelector('[data-erreur="email"]').textContent = message;
    }
  });
};
