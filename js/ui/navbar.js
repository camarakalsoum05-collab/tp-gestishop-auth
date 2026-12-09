import { escapeHtml } from "../utils/helpers.js";

export const renderNavbar = (session) => {
  const navLiens = document.querySelector("#nav-liens");
  const navCompte = document.querySelector("#nav-compte");
  const hashActuel = location.hash || "#/produits";

  // 1. Liens de navigation au centre (le lien Utilisateurs n'apparaît que pour l'admin)
  const liens = [
    { href: "#/produits", texte: "Produits" },
    { href: "#/categories", texte: "Catégories" },
    ...(session?.role === "admin" ? [{ href: "#/utilisateurs", texte: "Utilisateurs" }] : []),
  ];

  navLiens.innerHTML = liens
    .map(
      ({ href, texte }) =>
        `<a href="${href}" class="${hashActuel === href ? "actif" : ""}">${texte}</a>`
    )
    .join("");

  // 2. Partie droite : Visiteur OU Utilisateur/Admin connecté
  if (!session) {
    navCompte.innerHTML = `
      <span class="badge badge--visiteur">Visiteur</span>
      <a href="#/connexion" class="btn btn--ghost">Se connecter</a>
      <a href="#/inscription" class="btn btn--primary">Créer un compte</a>
    `;
    return;
  }

  // Calcule les 2 initiales (ex: "Admin" + "GestiShop" -> "AG")
  const initiales = `${session.prenom[0] ?? ""}${session.nom[0] ?? ""}`.toUpperCase();

  navCompte.innerHTML = `
    <span class="avatar">${escapeHtml(initiales)}</span>
    <span class="nav__identite">
      <strong>${escapeHtml(session.prenom)} ${escapeHtml(session.nom)}</strong>
      <small>${session.role === "admin" ? "Administrateur" : "Utilisateur"}</small>
    </span>
    <button type="button" id="btn-deconnexion" class="btn btn--ghost">Déconnexion</button>
  `;
};