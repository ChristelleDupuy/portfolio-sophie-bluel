document.addEventListener('DOMContentLoaded', () => {
  const gallery = document.querySelector('.gallery');
  const filtersContainer = document.querySelector('.filters');
  const editBanner = document.getElementById("edit-banner");
  const editButton = document.getElementById("edit-button");
  const loginLink = document.querySelector('a[href="login.html"]');
  let allWorks = [];
  window.allWorks = allWorks;

  // Fonction pour décrypter le JWT
  function isLoggedIn() {
    let loggedIn;
    const token = window.localStorage.getItem("token");
    if (token != null) {
      const arrayToken = token.split(".");
      const tokenPayload = JSON.parse(atob(arrayToken[1]));
  
      const expiration = new Date(tokenPayload.exp * 1000);
  
      loggedIn = expiration > Date.now();
    } else {
      loggedIn = false;
    }
    return loggedIn;
  }

  // Fonction pour afficher la galerie
  function renderGallery(works) {
    gallery.innerHTML = '';
    works.forEach((work) => {
      const figure = document.createElement('figure');
      const img = document.createElement('img');
      img.src = work.imageUrl;
      img.alt = work.title;

      const caption = document.createElement('figcaption');
      caption.textContent = work.title;

      figure.appendChild(img);
      figure.appendChild(caption);
      gallery.appendChild(figure);
    });
  }

  // Fonction pour afficher la galerie dans la modale
  function renderModalGallery(works) {
    const modalGallery = document.querySelector(".modal-gallery");
    modalGallery.innerHTML = "";

    works.forEach(work => {
      const figure = document.createElement("figure");

      const img = document.createElement("img");
      img.src = work.imageUrl;
      img.alt = work.title;

      // Icône poubelle
      const deleteIcon = document.createElement("span");
      deleteIcon.classList.add("delete-icon");
      deleteIcon.innerHTML = '<i class="fa-solid fa-trash-can"></i>';

      // Suppression
      deleteIcon.addEventListener("click", () => {
        fetch(`http://localhost:5678/api/works/${work.id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        })
          .then(res => {
            if (!res.ok) throw new Error("Erreur suppression API");

            // 1. On enlève du tableau
            allWorks = allWorks.filter(w => w.id !== work.id);

            // 2. On met à jour la galerie et la modale
            renderGallery(allWorks);
            renderModalGallery(allWorks);
          })
          .catch(err => {
            console.error("Erreur suppression :", err);
            alert("Impossible de supprimer ce projet.");
          });
      });

      figure.appendChild(img);
      figure.appendChild(deleteIcon);
      modalGallery.appendChild(figure);
    });
  }

  // --- Vérifier si on est connecté ---
  const token = localStorage.getItem("token");
  if (token) {
    editBanner.classList.remove("hidden");
    editButton.classList.remove("hidden");
    filtersContainer.classList.add("hidden");

    loginLink.textContent = "logout";
    loginLink.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("token");
      window.location.href = "index.html";
    });
  } else {
    editBanner.classList.add("hidden");
    editButton.classList.add("hidden");
    filtersContainer.classList.remove("hidden");
  }

  // --- Gestion de la modale ---
  const modal = document.getElementById("modal");

  // Création dynamique du contenu de la modale
  const modalContent = document.createElement("div");
  modalContent.classList.add("modal-content");

  // Bouton fermeture
  const closeModalSpan = document.createElement("span");
  closeModalSpan.classList.add("close");
  closeModalSpan.innerHTML = "&times;";

  // Vue galerie
  const modalGalleryView = document.createElement("div");
  modalGalleryView.id = "modal-gallery-view";
  modalGalleryView.innerHTML = `
    <h3>Galerie photo</h3>
    <div class="modal-gallery"></div>
    <hr>
    <button id="open-add-photo">Ajouter une photo</button>
  `;

  // Vue formulaire
  const modalFormView = document.createElement("div");
  modalFormView.id = "modal-form-view";
  modalFormView.classList.add("hidden");
  modalFormView.innerHTML = `
    <span class="back-arrow"><i class="fa-solid fa-arrow-left"></i></span>
    <h3>Ajout photo</h3>
    <form id="add-photo-form">
      <div class="upload-area" id="upload-label-id">
        <i class="fa-regular fa-image"></i>
        <p class="upload-label">+ Ajouter photo</p>
        <input type="file" id="photo" accept="image/*" required hidden>
        <p>jpg, png : 4mo max</p>
      </div>

      <label for="title">Titre</label>
      <input type="text" id="title" required>

      <label for="category">Catégorie</label>
      <select id="category" required>
        <option value="">-- Choisir une catégorie --</option>
      </select>
      <hr>
      <button type="submit" class="btn-submit" disabled>Valider</button>
    </form>
    <p id="form-error" style="color:red; text-align:center; display:none;"></p>
  `;

  // On assemble
  modalContent.appendChild(closeModalSpan);
  modalContent.appendChild(modalGalleryView);
  modalContent.appendChild(modalFormView);
  modal.appendChild(modalContent);

  // Récupération des éléments créés
  const closeModal = closeModalSpan;
  const openModalBtn = document.getElementById("edit-button");
  const openAddPhoto = modalGalleryView.querySelector("#open-add-photo");
  const backArrow = modalFormView.querySelector(".back-arrow");
  const uploadLabelId = modalFormView.querySelector("#upload-label-id");

  const addPhotoForm = modalFormView.querySelector("#add-photo-form");
  const submitBtn = addPhotoForm.querySelector(".btn-submit");
  const uploadArea = modalFormView.querySelector(".upload-area");
  const photoInput = modalFormView.querySelector("#photo");
  const titleInput = modalFormView.querySelector("#title");
  const categorySelect = modalFormView.querySelector("#category");
  const errorMsg = modalFormView.querySelector("#form-error");

  // Vérification du formulaire
  function checkFormValidity() {
    const photo = photoInput && photoInput.files.length > 0;
    const title = titleInput && titleInput.value.trim() !== "";
    const category = categorySelect && categorySelect.value !== "";

    submitBtn.disabled = !(photo && title && category);
    errorMsg.style.display = "none"; // cache l’erreur à chaque saisie
  }

  // Aperçu photo
  function bindPhotoInput() {
    photoInput.addEventListener("change", () => {
      checkFormValidity();

      const file = photoInput.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
          uploadArea.innerHTML = "";

          const imgPreview = document.createElement("img");
          imgPreview.src = e.target.result;
          imgPreview.alt = "Aperçu de la photo";
          imgPreview.style.maxHeight = "100%";
          imgPreview.style.maxWidth = "100%";
          imgPreview.style.objectFit = "contain";

          uploadArea.appendChild(imgPreview);

          checkFormValidity();
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Écouteurs
  titleInput.addEventListener("input", checkFormValidity);
  categorySelect.addEventListener("change", checkFormValidity);
  photoInput.addEventListener("change", checkFormValidity);
  checkFormValidity();
  bindPhotoInput();

  // Ouvrir / fermer la modale
  openModalBtn.addEventListener("click", () => {
    modal.classList.remove("hidden");
    modalGalleryView.classList.remove("hidden");
    modalFormView.classList.add("hidden");
  });
  closeModal.addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
  openAddPhoto.addEventListener("click", () => {
    modalGalleryView.classList.add("hidden");
    modalFormView.classList.remove("hidden");
  });
  uploadLabelId.addEventListener("click", () => {
    photoInput.click();
  });
  backArrow.addEventListener("click", () => {
    modalFormView.classList.add("hidden");
    modalGalleryView.classList.remove("hidden");
  });

  // Soumission ajout photo
  addPhotoForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!photoInput.files[0] || !titleInput.value.trim() || !categorySelect.value) {
      errorMsg.textContent = "Merci de remplir tous les champs.";
      errorMsg.style.display = "block";
      return;
    }

    const formData = new FormData();
    formData.append("image", photoInput.files[0]);
    formData.append("title", titleInput.value.trim());
    formData.append("category", Number(categorySelect.value));

    fetch("http://localhost:5678/api/works", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: formData
    })
      .then(res => {
        if (!res.ok) throw new Error(`Erreur API : ${res.status}`);
        return res.json();
      })
      .then(newWork => {
        allWorks.push(newWork);
        renderGallery(allWorks);
        renderModalGallery(allWorks);

        // Réinitialiser le formulaire et l'aperçu
        addPhotoForm.reset();
        photoInput.value = "";
        uploadArea.innerHTML = `
          <i class="fa-regular fa-image"></i>
          <label for="photo" class="upload-label">+ Ajouter photo</label>
          <p>jpg, png : 4mo max</p>
        `;
        submitBtn.disabled = true;
        errorMsg.style.display = "none";

        modalFormView.classList.add("hidden");
        modalGalleryView.classList.remove("hidden");
      })
      .catch(err => {
        console.error("Erreur ajout projet :", err);
        errorMsg.textContent = "Impossible d’ajouter le projet. Vérifie ton image et réessaie.";
        errorMsg.style.display = "block";
      });
  });

  // Charger travaux + catégories
  fetch('http://localhost:5678/api/works')
    .then(res => res.json())
    .then(works => {
      allWorks = works;
      window.allWorks = allWorks;
      renderGallery(allWorks);
      renderModalGallery(allWorks);
      return fetch('http://localhost:5678/api/categories');
    })
    .then(res => res.json())
    .then(categories => {
      categorySelect.innerHTML = '<option value="">-- Choisir une catégorie --</option>';
      categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat.id;
        option.textContent = cat.name;
        categorySelect.appendChild(option);
      });

      if (!token) {
        const btnAll = document.createElement('button');
        btnAll.textContent = 'Tous';
        btnAll.classList.add('active');
        btnAll.addEventListener('click', () => {
          document.querySelectorAll('.filters button').forEach(b => b.classList.remove('active'));
          btnAll.classList.add('active');
          renderGallery(allWorks);
        });
        filtersContainer.appendChild(btnAll);

        categories.forEach(cat => {
          const btn = document.createElement('button');
          btn.textContent = cat.name;
          btn.addEventListener('click', () => {
            document.querySelectorAll('.filters button').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filtered = allWorks.filter(w => Number(w.categoryId) === Number(cat.id));
            renderGallery(filtered);
          });
          filtersContainer.appendChild(btn);
        });
      }
    })
    .catch(err => console.error('[ERROR] Chargement :', err));
});
