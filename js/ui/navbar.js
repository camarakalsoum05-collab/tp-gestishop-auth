import { deconnecter } from "../services/auth.js";
import { escapeHtml } from "../utils/helpers.js";

/**
 * Génère et affiche la barre de navigation avec les classes exactes de style.css
 * @param {Object|null} session - L'utilisateur connecté ou null
 */
export const renderNavbar = (session) => {
  const conteneur =
    document.querySelector("#navbar") || document.querySelector("header");
  if (!conteneur) return;

  const hashActuel = location.hash || "#/produits";

  // Liens principaux
  let liensHtml = `
    <a href="#/produits" class="${hashActuel === "#/produits" ? "actif" : ""}">
      Produits
    </a>
    <a href="#/categories" class="${hashActuel === "#/categories" ? "actif" : ""}">
      Catégories
    </a>
  `;

  // Lien réservé aux administrateurs (RG06)
  if (session && session.role === "admin") {
    liensHtml += `
      <a href="#/utilisateurs" class="${hashActuel === "#/utilisateurs" ? "actif" : ""}">
        Utilisateurs
      </a>
    `;
  }

  // Zone droite : compte connecté OU visiteur (Connexion / Inscription)
  let compteHtml = "";
  if (session) {
    const initiales = `${(session.prenom || "U")[0]}${(session.nom || "")[0]}`.toUpperCase();
    const classeBadge = session.role === "admin" ? "badge--admin" : "badge--user";

    compteHtml = `
      <div class="nav__compte">
        <div class="avatar">${escapeHtml(initiales)}</div>
        <div class="nav__identite">
          <strong>${escapeHtml(session.prenom || "")} ${escapeHtml(session.nom || "")}</strong>
          <small>${escapeHtml(session.email || "")}</small>
        </div>
        <span class="badge ${classeBadge}">${escapeHtml(session.role || "user")}</span>
        <button type="button" id="btn-deconnexion" class="btn btn--ghost">
          Déconnexion
        </button>
      </div>
    `;
  } else {
    compteHtml = `
      <div class="nav__compte">
        <span class="badge badge--visiteur">Visiteur</span>
        <a href="#/connexion" class="btn btn--ghost">Connexion</a>
        <a href="#/inscription" class="btn btn--primary">Inscription</a>
      </div>
    `;
  }

  conteneur.innerHTML = `
    <nav class="nav">
      <a href="#/produits" class="nav__logo">
        Gesti<strong>Shop</strong>
      </a>
      <div id="nav-liens">
        ${liensHtml}
      </div>
      ${compteHtml}
    </nav>
  `;

  // Gestion du clic sur le bouton Déconnexion
  const btnDeconnexion = conteneur.querySelector("#btn-deconnexion");
  if (btnDeconnexion) {
    btnDeconnexion.addEventListener("click", () => {
      deconnecter();
      location.hash = "#/connexion";
    });
  }
};

