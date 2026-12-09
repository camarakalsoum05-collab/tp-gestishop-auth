``
import {
    listerProduits,
    creerProduit,
    modifierProduit,
    supprimerProduit
} from "../services/produits.js";

import { listerCategories } from "../services/categories.js";

import {
    escapeHtml,
    formatPrix,
    toast
} from "../utils/helpers.js";

import { validerProduit } from "../utils/validators.js";

// ============== CREATION DU TABLEAU ==============

const ligneProduit = ({ id, nom, categorie, prix, stock, note }, peutModifier) => `
<tr>
    <td>${escapeHtml(nom)}</td>
    <td><span class="badge">${escapeHtml(libelleDe(categorie))}</span></td>
    <td class="num">${formatPrix(prix)}</td>
    <td class="num">
        ${stock === 0
        ? '<span class="badge badge--danger">Rupture</span>'
        : stock}
    </td>
    <td class="num">★ ${Number(note).toFixed(1)}</td>

    ${peutModifier ? `
        <td class="actions">
            <button class="btn-icone"
                data-action="modifier" data-id="${id}">
                Modifier
            </button>

            <button class="btn-icone btn-icone--danger"
                data-action="supprimer" data-id="${id}">
                Supprimer
            </button>
        </td>
    ` : ""}
</tr>`;

// Récupérer le libellé d'une catégorie
const libelleDe = (code) => {
    const categorie = listerCategories().find(
        (cat) => cat.code === code
    );

    return categorie ? categorie.libelle : code;
};

// ============== FONCTION afficherProduits ==============

export const afficherProduits = (conteneur, session) => {

    const peutModifier = Boolean(session);
    const aucuneCategorie = listerCategories().length === 0;

    conteneur.innerHTML = gabaritPage({
        peutModifier,
        aucuneCategorie
    });

    const tbody = conteneur.querySelector("tbody");
    const champRecherche = conteneur.querySelector("#rechercher");
    const filtreCategorie = conteneur.querySelector("#filtreCategorie");
    const modale = document.querySelector("#modale");

    // ============== ACTUALISER LE TABLEAU ==============

    const actualiserProduits = () => {
        const produits = listerProduits({
            recherche: champRecherche.value,
            categorie: filtreCategorie.value
        });

        tbody.innerHTML = produits
            .map((p) => ligneProduit(p, peutModifier))
            .join("");
    };

    champRecherche.addEventListener("input", actualiserProduits);
    filtreCategorie.addEventListener("change", actualiserProduits);

    actualiserProduits();

    // ============== AFFICHER LES ERREURS ==============

    const afficherErreurs = (form, erreurs) => {
        form.querySelectorAll("[data-erreur]").forEach((element) => {
            element.textContent = "";
        });

        Object.entries(erreurs).forEach(([champ, message]) => {
            const zoneErreur = form.querySelector(
                `[data-erreur="${champ}"]`
            );

            if (zoneErreur) {
                zoneErreur.textContent = message;
            }
        });
    };

    // ============== OUVRIR LE FORMULAIRE ==============

    const ouvrirFormulaire = (id = null) => {

        const categories = listerCategories();

        const optionsCategories = categories.map((categorie) => `
            <option value="${escapeHtml(categorie.code)}">
                ${escapeHtml(categorie.libelle)}
            </option>
        `).join("");

        const produit = id !== null
            ? listerProduits().find((p) => p.id === id)
            : null;

        if (id !== null && !produit) return;

        modale.innerHTML = `
            <form id="form">
                <h2>${id !== null ? "Modifier un produit" : "Nouveau produit"}</h2>

                <input type="hidden" name="id"
                    value="${produit ? produit.id : ""}">

                <label for="nom">Nom du produit</label>
                <input type="text" id="nom" name="nom"
                    value="${produit ? escapeHtml(produit.nom) : ""}"
                    required>
                <small data-erreur="nom"></small>

                <label for="categorie">Catégorie</label>
                <select id="categorie" name="categorie" required>
                    <option value="">Choisir une catégorie</option>
                    ${optionsCategories}
                </select>
                <small data-erreur="categorie"></small>

                <label for="prix">Prix</label>
                <input type="number" id="prix" name="prix"
                    min="1" step="1"
                    value="${produit ? produit.prix : ""}"
                    required>
                <small data-erreur="prix"></small>

                <label for="stock">Stock</label>
                <input type="number" id="stock" name="stock"
                    min="0" step="1"
                    value="${produit ? produit.stock : ""}"
                    required>
                <small data-erreur="stock"></small>

                <label for="note">Note</label>
                <input type="number" id="note" name="note"
                    min="0" max="5" step="0.1"
                    value="${produit ? produit.note : ""}"
                    required>
                <small data-erreur="note"></small>

                <button type="submit">
                    ${id !== null ? "Enregistrer" : "Ajouter"}
                </button>

                <button type="button" id="annuler">
                    Annuler
                </button>
            </form>
        `;

        const form = modale.querySelector("#form");

        if (produit) {
            form.elements.categorie.value = produit.categorie;
        }

        modale.showModal();

        // Annuler
        form.querySelector("#annuler").addEventListener("click", () => {
            modale.close();
        });

        // ============== SOUMISSION DU FORMULAIRE ==============

        form.addEventListener("submit", (event) => {
            event.preventDefault();

            const {
                id,
                nom,
                categorie,
                prix,
                stock,
                note
            } = Object.fromEntries(new FormData(form));

            const produitFormulaire = {
                nom: nom.trim(),
                categorie,
                prix: Number(prix),
                stock: Number(stock),
                note: Number(note)
            };

            const erreurs = validerProduit(produitFormulaire);

            afficherErreurs(form, erreurs);

            if (Object.keys(erreurs).length > 0) return;

            try {
                if (id) {
                    modifierProduit(Number(id), produitFormulaire);
                    toast("Produit modifié.");
                } else {
                    creerProduit(produitFormulaire);
                    toast("Produit ajouté.");
                }

                modale.close();
                actualiserProduits();

            } catch (erreur) {
                toast(erreur.message, "erreur");
            }
        });
    };

    // ============== BOUTON NOUVEAU PRODUIT ==============

    const btnNouvProduit = conteneur.querySelector("#nouveauProduit");

    if (btnNouvProduit) {
        btnNouvProduit.addEventListener("click", () => {
            ouvrirFormulaire();
        });
    }

    // ============== CONFIRMER LA SUPPRESSION ==============

    const confirmerSuppression = (id) => {

        const confirmation = window.confirm(
            "Voulez-vous vraiment supprimer ce produit ?"
        );

        if (!confirmation) return;

        try {
            supprimerProduit(id);
            toast("Produit supprimé.");
            actualiserProduits();

        } catch (erreur) {
            toast(erreur.message, "erreur");
        }
    };

    // ============== DELEGATION DES EVENEMENTS ==============

    tbody.addEventListener("click", ({ target }) => {

        const bouton = target.closest("button[data-action]");

        if (!bouton) return;

        const { action, id } = bouton.dataset;

        if (action === "modifier") {
            ouvrirFormulaire(Number(id));
        }

        if (action === "supprimer") {
            confirmerSuppression(Number(id));
        }
    });
};

// ============== GABARIT DE LA PAGE ==============

const gabaritPage = ({ peutModifier, aucuneCategorie }) => {

    const categories = listerCategories();

    const optionsCategories = categories.map((categorie) => `
        <option value="${escapeHtml(categorie.code)}">
            ${escapeHtml(categorie.libelle)}
        </option>
    `).join("");

    return `
            <div class="entete-catalogue">
                <h1>Catalogue produits</h1>
            </div>

        ${aucuneCategorie ? `
            <p>
                Aucune catégorie disponible.
                <a href="#/categories">Créer une catégorie</a>
            </p>
        ` : ""}

        ${peutModifier ? `
            <button id="nouveauProduit"
                ${aucuneCategorie ? "disabled" : ""}>
                Nouveau produit
            </button>
        ` : ""}

        <div class="barre-filtres">
            <input
                placeholder="Rechercher un produit"
                id="rechercher"
            >

            <select id="filtreCategorie">
                <option value="">Toutes les catégories</option>
                ${optionsCategories}
            </select>
        </div>

        <table class="table-produits">
            <thead>
                <tr>
                    <th>Produit</th>
                    <th>Catégorie</th>
                    <th>Prix</th>
                    <th>Stock</th>
                    <th>Note</th>
                    ${peutModifier ? "<th>Actions</th>" : ""}
                </tr>
            </thead>

            <tbody class="tbody"></tbody>
        </table>
    `;
};
