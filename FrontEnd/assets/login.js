// login.js
console.log("login.js chargé");

// On cible le formulaire
const form = document.querySelector(".login-form");

form.addEventListener("submit", function (event) {
  event.preventDefault();

  // Récupération des valeurs
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  // Construction de l’objet à envoyer
  const payload = { email, password };

  // Envoi de la requête POST
  fetch("http://localhost:5678/api/users/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Identifiants incorrects");
      }
      return response.json();
    })
    .then((data) => {
      console.log("Connexion réussie :", data);

      // On sauvegarde le token dans le localStorage
      localStorage.setItem("token", data.token);
      console.log("Token sauvegardé :", localStorage.getItem("token"));

      // Redirection vers la page d’accueil
      window.location.href = "index.html";
    })
    .catch((error) => {
      console.error("Erreur :", error);

      // Vérifie si un message d'erreur existe déjà
      let errorMsg = document.querySelector(".error-message");
      if (!errorMsg) {
        errorMsg = document.createElement("p");
        errorMsg.classList.add("error-message");
        errorMsg.style.color = "red";
        form.appendChild(errorMsg);
      }
      errorMsg.textContent = "E-mail ou mot de passe incorrect.";
    });
});