import {
  listerCategories,
  creerCategorie,
  modifierCategorie,
  supprimerCategorie,
  compterProduits,
} from "../services/categories.js";
import { getSession } from "../services/auth.js";
import { escapeHtml, slugify, toast } from "../utils/helpers.js";

// Point d'entrée appelé par le routeur (main.js)
export const afficherCategories = (conteneur) => {
  dessiner(conteneur, getSession());
};

// Dessine l'écran : tableau des catégories + formulaire
const dessiner = (conteneur, session, editId = null) => {
  const peutModifier = Boolean(session);
  const categories = listerCategories();
  const edition = categories.find((c) => c.id === editId) || null;

  // Lignes du tableau
  const lignes = categories.length
    ? categories
        .map(
          ({ id, code, libelle, description }) => `
      <tr>
        <td><span class="badge">${escapeHtml(libelle)}</span></td>
        <td><code>${escapeHtml(code)}</code></td>
        <td>${escapeHtml(description || "—")}</td>
        <td class="num">${compterProduits(code)}</td>
        ${
          peutModifier
            ? `<td class="actions">
                <button class="btn-icone" data-action="editer" data-id="${id}" title="Modifier">✏️</button>
                <button class="btn-icone btn-icone--danger" data-action="supprimer" data-id="${id}" title="Supprimer">🗑️</button>
              </td>`
            : ""
        }
      </tr>`
        )
        .join("")
    : `<tr><td colspan="${peutModifier ? 5 : 4}">Aucune catégorie enregistrée.</td></tr>`;

  // Formulaire de création / édition (visible uniquement si connecté)
  const formulaire = peutModifier
    ? `
    <form id="form-categorie" class="carte" novalidate>
      <h2>${edition ? "Modifier la catégorie" : "Nouvelle catégorie"}</h2>
      <p class="aide">Le code est généré automatiquement à partir du libellé.</p>
      
      <div class="champ">
        <label for="libelle">Libellé *</label>
        <input type="text" id="libelle" name="libelle" value="${edition ? escapeHtml(edition.libelle) : ""}" required />
        <small>Code : <code id="apercu-code">${edition ? escapeHtml(edition.code) : "—"}</code></small>
        <p class="erreur" data-erreur="libelle"></p>
      </div>

      <div class="champ">
        <label for="description">Description</label>
        <textarea id="description" name="description" rows="2">${edition ? escapeHtml(edition.description || "") : ""}</textarea>
      </div>

      <div class="actions-form">
        <button type="submit" class="btn btn--primaire">
          ${edition ? "Enregistrer" : "Ajouter"}
        </button>
        ${
          edition
            ? `<button type="button" id="btn-annuler" class="btn btn--secondaire">Annuler</button>`
            : ""
        }
      </div>
    </form>`
    : "";

  conteneur.innerHTML = `
    <section class="page-categories">
      <h1>Catégories (${categories.length})</h1>
      <div class="grille-contenu">
        <div class="carte">
          <table class="tableau">
            <thead>
              <tr>
                <th>Libellé</th>
                <th>Code</th>
                <th>Description</th>
                <th class="num">Produits</th>
                ${peutModifier ? "<th>Actions</th>" : ""}
              </tr>
            </thead>
            <tbody>${lignes}</tbody>
          </table>
        </div>
        ${formulaire}
      </div>
    </section>
  `;

  brancherEvenements(conteneur, session, editId);
};

// Attache les écouteurs d'événements
const brancherEvenements = (conteneur, session, editId) => {
  const form = conteneur.querySelector("#form-categorie");
  const inputLibelle = conteneur.querySelector("#libelle");
  const apercuCode = conteneur.querySelector("#apercu-code");
  const btnAnnuler = conteneur.querySelector("#btn-annuler");

  // Mise à jour en direct du code (slug) lors de la saisie
  if (inputLibelle && apercuCode) {
    inputLibelle.addEventListener("input", () => {
      apercuCode.textContent = slugify(inputLibelle.value) || "—";
    });
  }

  // Annuler l'édition
  if (btnAnnuler) {
    btnAnnuler.addEventListener("click", () => {
      dessiner(conteneur, session, null);
    });
  }

  // Soumission du formulaire (création ou modification)
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const donnees = {
        libelle: form.libelle.value,
        description: form.description.value,
      };

      try {
        if (editId) {
          modifierCategorie(editId, donnees);
          toast("Catégorie modifiée avec succès");
        } else {
          creerCategorie(donnees);
          toast("Catégorie ajoutée avec succès");
        }
        dessiner(conteneur, session, null);
      } catch (err) {
        const zoneErreur = form.querySelector('[data-erreur="libelle"]');
        if (zoneErreur) zoneErreur.textContent = err.message;
        toast(err.message, "erreur");
      }
    });
  }

  // Clics sur les boutons Modifier / Supprimer du tableau
  conteneur.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const { action, id } = btn.dataset;
      if (action === "editer") {
        dessiner(conteneur, session, id);
      } else if (action === "supprimer") {
        if (!confirm("Voulez-vous vraiment supprimer cette catégorie ?")) return;
        try {
          supprimerCategorie(id);
          toast("Catégorie supprimée");
          dessiner(conteneur, session, null);
        } catch (err) {
          toast(err.message, "erreur");
        }
      }
    });
  });
};