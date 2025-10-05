// ========== GESTION DES DONNÉES UTILISATEUR ==========

// Structure de données dans localStorage
const STORAGE_KEYS = {
    UTILISATEURS: 'creatormarket_utilisateurs',
    BOUTIQUES: 'creatormarket_boutiques',
    PRODUITS: 'creatormarket_produits',
    SESSION_ACTIVE: 'creatormarket_session'
};

// Classe pour gérer les données
class DataManager {
    
    // Sauvegarder un utilisateur
    static sauvegarderUtilisateur(donneesUtilisateur) {
        const utilisateurs = this.getUtilisateurs();
        const id = 'user_' + Date.now();
        
        const nouvelUtilisateur = {
            id: id,
            nom: donneesUtilisateur.nom,
            adresse: donneesUtilisateur.adresse,
            whatsapp: donneesUtilisateur.whatsapp,
            services: donneesUtilisateur.services,
            description: donneesUtilisateur.description,
            logo: donneesUtilisateur.logo,
            dateCreation: new Date().toISOString(),
            produits: []
        };
        
        utilisateurs[id] = nouvelUtilisateur;
        localStorage.setItem(STORAGE_KEYS.UTILISATEURS, JSON.stringify(utilisateurs));
        
        // Créer une session active
        this.creerSession(id);
        
        return nouvelUtilisateur;
    }
    
    // Récupérer tous les utilisateurs
    static getUtilisateurs() {
        const data = localStorage.getItem(STORAGE_KEYS.UTILISATEURS);
        return data ? JSON.parse(data) : {};
    }
    
    // Créer une session active
    static creerSession(userId) {
        localStorage.setItem(STORAGE_KEYS.SESSION_ACTIVE, userId);
    }
    
    // Récupérer l'utilisateur actuel
    static getUtilisateurActuel() {
        const sessionId = localStorage.getItem(STORAGE_KEYS.SESSION_ACTIVE);
        if (!sessionId) return null;
        
        const utilisateurs = this.getUtilisateurs();
        return utilisateurs[sessionId] || null;
    }
    
    // Ajouter un produit pour l'utilisateur actuel
    static ajouterProduit(produit) {
        const utilisateurActuel = this.getUtilisateurActuel();
        if (!utilisateurActuel) {
            console.error('Aucun utilisateur connecté');
            return false;
        }
        
        const produitId = 'prod_' + Date.now();
        const nouveauProduit = {
            id: produitId,
            nom: produit.nom,
            prix: produit.prix,
            description: produit.description,
            image: produit.image,
            boutique_id: utilisateurActuel.id,
            boutique_nom: utilisateurActuel.nom,
            dateAjout: new Date().toISOString()
        };
        
        // Mettre à jour l'utilisateur
        const utilisateurs = this.getUtilisateurs();
        utilisateurs[utilisateurActuel.id].produits.push(nouveauProduit);
        localStorage.setItem(STORAGE_KEYS.UTILISATEURS, JSON.stringify(utilisateurs));
        
        // Ajouter au marketplace global
        this.ajouterAuMarketplace(nouveauProduit);
        
        return nouveauProduit;
    }
    
    // Ajouter au marketplace global
    static ajouterAuMarketplace(produit) {
        const produits = this.getProduits();
        produits[produit.id] = produit;
        localStorage.setItem(STORAGE_KEYS.PRODUITS, JSON.stringify(produits));
    }
    
    // Récupérer tous les produits du marketplace
    static getProduits() {
        const data = localStorage.getItem(STORAGE_KEYS.PRODUITS);
        return data ? JSON.parse(data) : {};
    }
    
    // Récupérer les produits d'un utilisateur spécifique
    static getProduitsUtilisateur(userId) {
        const utilisateurs = this.getUtilisateurs();
        return utilisateurs[userId]?.produits || [];
    }
    
    // Supprimer un produit
    static supprimerProduit(produitId) {
        const utilisateurActuel = this.getUtilisateurActuel();
        if (!utilisateurActuel) return false;
        
        // Supprimer du profil utilisateur
        const utilisateurs = this.getUtilisateurs();
        utilisateurs[utilisateurActuel.id].produits = 
            utilisateurs[utilisateurActuel.id].produits.filter(p => p.id !== produitId);
        localStorage.setItem(STORAGE_KEYS.UTILISATEURS, JSON.stringify(utilisateurs));
        
        // Supprimer du marketplace
        const produits = this.getProduits();
        delete produits[produitId];
        localStorage.setItem(STORAGE_KEYS.PRODUITS, JSON.stringify(produits));
        
        return true;
    }
}

// ========== MODIFICATIONS POUR LE FORMULAIRE D'INSCRIPTION ==========

// À ajouter dans votre formulaire d'inscription (premier fichier)
function modifierFormulaire() {
    // Remplacer la fonction crer_boutique existante
    window.crer_boutique = function() {
        const nom = document.getElementById('nom-salon').value.trim();
        const service = document.getElementById('services-salon').value.trim();
        const description = document.getElementById('descriptions-salon').value.trim();
        const whatsapp = document.getElementById('whatsapp-salon').value.trim();
        const localisation = document.getElementById('adresse-salon').value.trim();
        const logoFile = document.getElementById('fichier-logo').files[0];
        
        if(!nom || !service || !description || !whatsapp || !localisation){
            alert("Veuillez remplir tous les champs obligatoires");
            return;
        }
        
        // Traiter le logo
        let logoData = null;
        if (logoFile) {
            const reader = new FileReader();
            reader.onload = function(e) {
                logoData = e.target.result;
                
                // Sauvegarder l'utilisateur
                const nouvelUtilisateur = DataManager.sauvegarderUtilisateur({
                    nom: nom,
                    adresse: localisation,
                    whatsapp: whatsapp,
                    services: service,
                    description: description,
                    logo: logoData
                });
                
                console.log('Utilisateur créé:', nouvelUtilisateur);
                
                // Créer le dashboard et rediriger
                creerDashboard(nouvelUtilisateur);
            };
            reader.readAsDataURL(logoFile);
        } else {
            // Sans logo
            const nouvelUtilisateur = DataManager.sauvegarderUtilisateur({
                nom: nom,
                adresse: localisation,
                whatsapp: whatsapp,
                services: service,
                description: description,
                logo: null
            });
            
            console.log('Utilisateur créé:', nouvelUtilisateur);
            creerDashboard(nouvelUtilisateur);
        }
    };
    
    function creerDashboard(utilisateur) {
        // Cacher le formulaire
        document.getElementById('tous').style.display = "none";
        
        // Créer le dashboard avec les vraies données
        const conteneur = document.getElementById('notre_div');
        conteneur.style.display = "block";
        
        const div = document.createElement('div');
        div.className = "dashbord";
        div.innerHTML = `
            <header>
                <div class="titre">
                    <div class="autre">
                        <div class="menu-hamburger" onclick="toggleMenu()">
                            <div></div>
                            <div></div>
                            <div></div>
                        </div>
                        <blockquote style="color: blue;" class="entete">
                            <i class="fas fa-envelope"></i>
                            <span>Creator market</span>
                        </blockquote>
                        <div class="ceux" id="ceux">
                            <button id="acceuil" class="marcher">
                                <i class="fas fa-home"></i>
                                <span>Acceuil</span>
                            </button>
                            <button class="marcher" onclick="afficherMarketplace()">
                                <i class="fas fa-search"></i>
                                <span>Market Place</span>
                            </button>
                            <button onclick="window.location.href='templates.html'" class="marcher">
                                <i class="fas fa-crown"></i>
                                <span>Créer</span>
                            </button>
                            <button class="marcher">
                                <i class="fas fa-arrow-right"></i>
                                <span>Dashboard</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <div class="commande">
                <span id="logo" class="logo">${utilisateur.logo ? 
                    `<img src="${utilisateur.logo}" style="width:40px;height:40px;border-radius:50%;">` : 
                    utilisateur.nom.charAt(0)}</span>
                <span id="nom" class="nom">${utilisateur.nom}</span>
                <div class="autre-coter">
                    <button><i id="notif" class="fas fa-bell"></i></button>
                    <span class="notification-badge">3</span>
                    <button class="voir" id="voir" onclick="voirBoutique()">
                        <i class="fas fa-eye"></i> Voir ma Boutique
                    </button>
                </div>
            </div>

            <div class="appercu">
                <button class="tableau active"><i class="fa-solid fa-bookmark"></i> Aperçu</button>
                <button class="tableau"><i class="fa-solid fa-cart-shopping"></i> Commandes</button>
                <button class="tableau" onclick="afficherAjoutProduit()">
                    <i class="fas fa-plus"></i> Produits
                </button>
                <button class="tableau"><i class="fas fa-user"></i> Clients</button>
                <button class="tableau"><i class="fa-solid fa-chart-line"></i> Analytics</button>
                <button class="tableau"><i class="fa-solid fa-gear"></i> Paramètres</button>
            </div>
            
            <!-- Section ajout produit (cachée par défaut) -->
            <div id="section-ajout-produit" style="display:none; padding:20px; background:white; margin:20px; border-radius:10px;">
                <h3>Ajouter un nouveau produit</h3>
                <form id="form-ajout-produit">
                    <div style="margin-bottom:15px;">
                        <label>Nom du produit:</label>
                        <input type="text" id="nom-produit" style="width:100%; padding:10px; margin-top:5px;">
                    </div>
                    <div style="margin-bottom:15px;">
                        <label>Prix (FCFA):</label>
                        <input type="number" id="prix-produit" style="width:100%; padding:10px; margin-top:5px;">
                    </div>
                    <div style="margin-bottom:15px;">
                        <label>Description:</label>
                        <textarea id="description-produit" style="width:100%; padding:10px; margin-top:5px; height:100px;"></textarea>
                    </div>
                    <div style="margin-bottom:15px;">
                        <label>Image du produit:</label>
                        <input type="file" id="image-produit" accept="image/*" style="width:100%; padding:10px; margin-top:5px;">
                    </div>
                    <button type="submit" style="background:#007bff; color:white; padding:10px 20px; border:none; border-radius:5px;">
                        Ajouter le produit
                    </button>
                </form>
            </div>

            <!-- Reste du dashboard existant -->
            <div class="verbas">
                <div style="display: grid;">
                    <h2>Boostez votre visibilité! 🚀</h2>
                    <p style="color: white;">Passez à Premium pour 2x plus de clients</p>
                    <button class="premium" id="preminum">
                        <i class="fas fa-crown"></i> Découvrir Premium
                    </button>
                </div>
                <div class="cote"><i class="fa-solid fa-chart-line"></i></div>
            </div>

            <div class="conteneur">
                <div class="contenu1">
                    <i class="fas fa-eye"></i>
                    <p class="vues" id="vues">0</p>
                    <p>Total de Vues</p>
                </div>
                <div class="contenu1">
                    <i class="fas fa-users"></i>
                    <p>0</p>
                    <p>Visiteurs Uniques</p>
                </div>
                <div class="contenu1">
                    <i class="fas fa-chart-line"></i>
                    <p>0%</p>
                    <p>Taux de Conversion</p>
                </div>
                <div class="contenu1">
                    <i class="fas fa-heart"></i>
                    <p>0</p>
                    <p>J'aime Reçus</p>
                </div>
                <div class="contenu1">
                    <i class="fas fa-dollar-sign"></i>
                    <p>0 FCFA</p>
                    <p>Revenus Générés</p>
                </div>
            </div>

            <div class="action">
                <div class="contenu">
                    <i class="fas fa-share-alt"></i>
                    <button class="gestion" onclick="partagerBoutique()">Partager Votre Boutique</button>
                </div>
                <div class="contenu">
                    <i class="fas fa-plus"></i>
                    <button class="gestion" onclick="afficherAjoutProduit()">Ajouter un Produit</button>
                </div>
                <div class="contenu">
                    <i class="fas fa-pencil-alt"></i>
                    <button class="gestion">Modifier un Produit</button>
                </div>
                <div class="contenu">
                    <i class="fas fa-trash-alt"></i>
                    <button class="gestion">Supprimer un Produit</button>
                </div>
            </div>
        `;
        
        conteneur.appendChild(div);
        
        // Ajouter les event listeners
        ajouterEventListenersDashboard();
    }
}

// ========== FONCTIONS POUR LE DASHBOARD ==========

function ajouterEventListenersDashboard() {
    
    // Gestion de l'ajout de produit
    document.getElementById('form-ajout-produit').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nom = document.getElementById('nom-produit').value.trim();
        const prix = document.getElementById('prix-produit').value.trim();
        const description = document.getElementById('description-produit').value.trim();
        const imageFile = document.getElementById('image-produit').files[0];
        
        if (!nom || !prix || !description) {
            alert('Veuillez remplir tous les champs obligatoires');
            return;
        }
        
        if (imageFile) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const produit = {
                    nom: nom,
                    prix: parseInt(prix),
                    description: description,
                    image: e.target.result
                };
                
                const nouveauProduit = DataManager.ajouterProduit(produit);
                if (nouveauProduit) {
                    alert('Produit ajouté avec succès!');
                    // Réinitialiser le formulaire
                    document.getElementById('form-ajout-produit').reset();
                    document.getElementById('section-ajout-produit').style.display = 'none';
                }
            };
            reader.readAsDataURL(imageFile);
        } else {
            const produit = {
                nom: nom,
                prix: parseInt(prix),
                description: description,
                image: null
            };
            
            const nouveauProduit = DataManager.ajouterProduit(produit);
            if (nouveauProduit) {
                alert('Produit ajouté avec succès!');
                document.getElementById('form-ajout-produit').reset();
                document.getElementById('section-ajout-produit').style.display = 'none';
            }
        }
    });
}

function afficherAjoutProduit() {
    const section = document.getElementById('section-ajout-produit');
    section.style.display = section.style.display === 'none' ? 'block' : 'none';
}

function voirBoutique() {
    // Rediriger vers le template de site avec les données utilisateur
    const utilisateur = DataManager.getUtilisateurActuel();
    if (utilisateur) {
        // Sauvegarder temporairement pour le template
        localStorage.setItem('temp_boutique_data', JSON.stringify(utilisateur));
        // Ici vous pouvez rediriger vers votre template
        alert('Redirection vers votre boutique avec vos produits!');
    }
}

function afficherMarketplace() {
    // Rediriger vers la marketplace avec tous les produits
    window.location.href = 'marcher.html';
}

function partagerBoutique() {
    const utilisateur = DataManager.getUtilisateurActuel();
    if (utilisateur && navigator.share) {
        navigator.share({
            title: utilisateur.nom,
            text: `Découvrez ${utilisateur.nom} - ${utilisateur.description}`,
            url: window.location.href
        });
    } else {
        // Fallback pour les navigateurs qui ne supportent pas l'API Share
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        alert('Lien copié dans le presse-papier!');
    }
}

// ========== MODIFICATIONS POUR LA MARKETPLACE ==========

function modifierMarketplace() {
    // À ajouter au chargement de la page marketplace
    document.addEventListener('DOMContentLoaded', function() {
        chargerProduitsMarketplace();
    });
    
    function chargerProduitsMarketplace() {
        const produits = DataManager.getProduits();
        const container = document.querySelector('.businesses-grid');
        
        if (!container) return;
        
        // Vider le container existant sauf les exemples fixes si vous voulez les garder
        // container.innerHTML = '';
        
        Object.values(produits).forEach(produit => {
            const card = creerCarteProduit(produit);
            container.appendChild(card);
        });
    }
    
    function creerCarteProduit(produit) {
        const div = document.createElement('div');
        div.className = 'business-card';
        
        div.innerHTML = `
            <div class="business-image" style="background: linear-gradient(45deg, #ff6b35, #f7931e);">
                ${produit.image ? 
                    `<img src="${produit.image}" style="width:100%;height:100%;object-fit:cover;">` : 
                    '<i class="fas fa-box"></i>'}
            </div>
            <div class="business-info">
                <div class="business-name">${produit.nom} <button class="coeur">❤</button></div>
                <div class="business-category">Produit - ${produit.boutique_nom}</div>
                <div class="business-prix" data-prix="${produit.prix}" style="display:none;">${produit.prix}</div>
                <div class="business-location">
                    <i class="fas fa-store"></i>
                    ${produit.boutique_nom}
                </div>
                <div class="business-rating">
                    <span class="stars">⭐⭐⭐⭐⭐</span>
                    <span data-nb="0" data-rating="5.0" class="avis">5.0 (0 avis)</span>   
                </div>
                <div class="business-actions">
                    <button class="action-btn btn-primary">
                        <i class="fas fa-shopping-cart"></i> ${produit.prix} FCFA
                    </button> 
                    <button class="action-btn btn-secondary" onclick="voirDetailsProduit('${produit.id}')">
                        <i class="fas fa-eye"></i> Détails
                    </button>
                    <button class="partage"><i class="fas fa-share-alt"></i></button>
                </div>
            </div>
        `;
        
        return div;
    }
    
    window.voirDetailsProduit = function(produitId) {
        const produits = DataManager.getProduits();
        const produit = produits[produitId];
        if (produit) {
            alert(`Produit: ${produit.nom}\nPrix: ${produit.prix} FCFA\nDescription: ${produit.description}\nBoutique: ${produit.boutique_nom}`);
        }
    };
}

// ========== MODIFICATIONS POUR LE TEMPLATE DE SITE ==========

function modifierTemplate() {
    // À ajouter au chargement du template
    document.addEventListener('DOMContentLoaded', function() {
        chargerDonneesBoutique();
    });
    
    function chargerDonneesBoutique() {
        // Essayer de récupérer les données temporaires ou de l'utilisateur actuel
        let boutique = null;
        const tempData = localStorage.getItem('temp_boutique_data');
        
        if (tempData) {
            boutique = JSON.parse(tempData);
            localStorage.removeItem('temp_boutique_data'); // Nettoyer
        } else {
            boutique = DataManager.getUtilisateurActuel();
        }
        
        if (!boutique) return;
        
        // Mettre à jour le titre et les infos de la boutique
        const titleElements = document.querySelectorAll('h1, .business-name, #nomfooter');
        titleElements.forEach(el => {
            if (el) el.textContent = boutique.nom;
        });
        
        // Mettre à jour les services si il y a une section pour ça
        const servicesSection = document.querySelector('.services');
        if (servicesSection && boutique.produits && boutique.produits.length > 0) {
            // Vider les services existants ou les compléter
            boutique.produits.forEach(produit => {
                const serviceCard = creerServiceCard(produit);
                servicesSection.appendChild(serviceCard);
            });
        }
        
        // Mettre à jour les informations de contact
        const whatsappButtons = document.querySelectorAll('.whatsapp-btn');
        whatsappButtons.forEach(btn => {
            btn.onclick = function() {
                const message = `Bonjour! Je suis intéressé par vos services chez ${boutique.nom}`;
                const url = `https://wa.me/${boutique.whatsapp}?text=${encodeURIComponent(message)}`;
                window.open(url, '_blank');
            };
        });
    }
    
    function creerServiceCard(produit) {
        const div = document.createElement('div');
        div.className = 'service fade-in';
        
        div.innerHTML = `
            ${produit.image ? `<img src="${produit.image}" alt="${produit.nom}">` : ''}
            <div class="service-content">
                <h3><i class="fas fa-star"></i> ${produit.nom}</h3>
                <div class="rating">
                    <i class="fas fa-star star"></i>
                    <i class="fas fa-star star"></i>
                    <i class="fas fa-star star"></i>
                    <i class="fas fa-star star"></i>
                    <i class="fas fa-star star"></i>
                    <span class="rating-text">(0 avis)</span>
                </div>
                <p><i class="fas fa-euro-sign"></i> Prix : ${produit.prix} FCFA</p>
                <p><i class="fas fa-info-circle"></i> ${produit.description}</p>
                <div class="availability available">
                    <i class="fas fa-circle"></i> Disponible
                </div>
                <div class="achat">
                    <button class="whatsapp-btn">
                        <i class="fab fa-whatsapp"></i>
                        Réserver
                    </button>
                    <button class="whatsapp-btn achete" data-nom="${produit.nom}" data-prix="${produit.prix}">
                        <i class="fab fa-whatsapp"></i>
                        Acheter
                    </button>
                </div>
            </div>
        `;
        
        return div;
    }
}

// ========== UTILITAIRES ==========

// Fonction pour débugger/voir les données
function voirDonnees() {
    console.log('Utilisateurs:', DataManager.getUtilisateurs());
    console.log('Utilisateur actuel:', DataManager.getUtilisateurActuel());
    console.log('Produits marketplace:', DataManager.getProduits());
}

// Fonction pour nettoyer les données (utile pour les tests)
function nettoyerDonnees() {
    Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
    });
    console.log('Toutes les données ont été effacées');
}

// ========== INITIALISATION ==========

// Fonction principale à appeler selon la page
function initialiserPage(typePage) {
    switch(typePage) {
        case 'formulaire':
            modifierFormulaire();
            break;
        case 'marketplace':
            modifierMarketplace();
            break;
        case 'template':
            modifierTemplate();
            break;
    }
}

// Export des fonctions principales
window.DataManager = DataManager;
window.initialiserPage = initialiserPage;
window.voirDonnees = voirDonnees;
window.nettoyerDonnees = nettoyerDonnees;