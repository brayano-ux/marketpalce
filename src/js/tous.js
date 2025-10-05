//acceuil
// Sélectionne le bouton de changement de langue
  const btnLangue = document.getElementById('langue');

  // Fonction pour changer la langue
  function toggleLanguage() {
    // Vérifie la langue actuelle (FR ou EN)
    const currentLang = btnLangue.textContent.trim();

    // Sélectionne tous les éléments qui ont l'attribut data-lang-en
    const elements = document.querySelectorAll('[data-lang-en]');

    if (currentLang === 'FR') {
      // Passe en anglais
      elements.forEach(el => {
        // Si c'est un input, change le placeholder
        if (el.tagName === 'INPUT') {
          el.placeholder = el.getAttribute('data-lang-en');
        } else {
          el.textContent = el.getAttribute('data-lang-en');
        }
      });
      btnLangue.textContent = 'EN';
    } else {
      // Passe en français (remet le texte original)
      elements.forEach(el => {
        // On récupère le texte original à partir de l'attribut data-lang-fr si besoin
        if (el.tagName === 'INPUT') {
          el.placeholder = el.getAttribute('data-lang-fr') || el.placeholder;
        } else {
          el.textContent = el.getAttribute('data-lang-fr') || el.textContent;
        }
      });
      btnLangue.textContent = 'FR';
    }
  }

  // Ajoute l'événement au clic
  btnLangue.addEventListener('click', toggleLanguage);

  // Initialisation : stocke les textes FR originaux dans data-lang-fr
  document.querySelectorAll('[data-lang-en]').forEach(el => {
    if (el.tagName === 'INPUT') {
      el.setAttribute('data-lang-fr', el.placeholder);
    } else {
      el.setAttribute('data-lang-fr', el.textContent);
    }
  });

        function inscrireNewsletter() {
            const email = document.querySelector('.champ-email').value;
            if (email) {
                const message = currentLang === 'fr' 
                    ? 'Merci ! Vous êtes inscrit à notre newsletter avec : ' + email
                    : 'Thank you! You are subscribed to our newsletter with: ' + email;
                alert(message);
                document.querySelector('.champ-email').value = '';
            } else {
                const message = currentLang === 'fr' 
                    ? 'Veuillez saisir votre email'
                    : 'Please enter your email';
                alert(message);
            }
        }
  

        // Effet hover sur les réseaux sociaux
        document.querySelectorAll('.bouton-reseau').forEach(bouton => {
            bouton.addEventListener('click', function(e) {
                e.preventDefault();
                const reseau = this.id;
                alert('Redirection vers ' + reseau);
            });
        });
 
   function toggleMenu() {
            const hamburger = document.querySelector('.menu-hamburger');
            const menu = document.querySelector('.ceux');
            hamburger.classList.toggle('ouvert');
            menu.classList.toggle('menu-ouvert');
        }
          //marcher
    //partage
    document.addEventListener('DOMContentLoaded', () => {
  const partageButtons = document.querySelectorAll('.partage');

  partageButtons.forEach(button => {
    button.addEventListener('click', async () => {
      const title = "Mon Restaurant";
      const text = "Découvrez ce restaurant !";
      const url = window.location.href;

      if (navigator.share) {
        try {
          await navigator.share({ title, text, url });
        } catch (err) {
          console.log("Partage annulé ou erreur :", err);
        }
      }
    });
  });
});


    //gestion des likes 
const coeurs = document.querySelectorAll(".coeur");

coeurs.forEach(coeur => {
    coeur.addEventListener("click", (e) => {
        e.preventDefault();
                if (coeur.classList.contains("red") || coeur.disabled) {
            return;
        }
                const avis = coeur.closest('.business-info').querySelector(".avis");
        let nb = parseInt(avis.dataset.nb, 10);
        const rating = parseFloat(avis.dataset.rating);
        
        // Validation du nombre
        if (isNaN(nb) || nb < 0 || isNaN(rating)) {
            console.error("Données invalides");
            return;
        }
        
        nb++;
                avis.dataset.nb = nb;
        avis.textContent = `${rating} (${nb} avis)`;
        
        // Marquer comme liké
        coeur.classList.add("red");
        coeur.disabled = true;
        coeur.setAttribute("aria-pressed", "true");
                coeur.style.transform = "scale(1.2)";
        setTimeout(() => {
            coeur.style.transform = "scale(1)";
        }, 150);
    });
});


        // Gestion des boutons de catégorie
        const categorie = document.querySelectorAll('.res');
        categorie.forEach(boutton=>{
            boutton.addEventListener('click', ()=>{
categorie.forEach(btn=>{btn.classList.remove('active')});
                boutton.classList.add('active');
            });
        });

        // Animation au scroll
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        // Observer toutes les cartes business
        document.querySelectorAll('.business-card').forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = 'all 0.6s ease';
            observer.observe(card);
        });

        // Recherche interactive
        const searchInput = document.querySelector('input[type="search"]');
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const businessCards = document.querySelectorAll('.business-card');
            
            businessCards.forEach(card => {
                const businessName = card.querySelector('.business-name').textContent.toLowerCase();
                const businessCategory = card.querySelector('.business-category').textContent.toLowerCase();
                
                if (businessName.includes(searchTerm) || businessCategory.includes(searchTerm)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = searchTerm === '' ? 'block' : 'none';
                }
            });
        });