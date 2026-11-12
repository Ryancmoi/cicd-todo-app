# cicd-todo-app

```
 ██████╗ ██╗████████╗██╗  ██╗██╗   ██╗██████╗
██╔════╝ ██║╚══██╔══╝██║  ██║██║   ██║██╔══██╗
██║  ███╗██║   ██║   ███████║██║   ██║██████╔╝
██║   ██║██║   ██║   ██╔══██║██║   ██║██╔══██╗
╚██████╔╝██║   ██║   ██║  ██║╚██████╔╝██████╔╝
 ╚═════╝ ╚═╝   ╚═╝   ╚═╝  ╚═╝ ╚═════╝ ╚═════╝

 █████╗  ██████╗████████╗██╗ ██████╗ ███╗   ██╗
██╔══██╗██╔════╝╚══██╔══╝██║██╔═══██╗████╗  ██║
███████║██║        ██║   ██║██║   ██║██╔██╗ ██║
██╔══██║██║        ██║   ██║██║   ██║██║╚██╗██║
██║  ██║╚██████╗   ██║   ██║╚██████╔╝██║ ╚████║
╚═╝  ╚═╝ ╚═════╝   ╚═╝   ╚═╝ ╚═════╝ ╚═╝  ╚═══╝
```

**THOMAS REYNAUD AND RYAN LAUPPI**

## Spécificités de test

### Création de compte

    - si le mdp est par exemple 12345 il est refusé (erreur : Le mot de passe doit faire au moins 5 caractères). Il faut minimum 8caractères
    - pas de confirmation au moment de création
    - le format d'email n'est pas bon (123@123 fonctionne)

### Login

    - lien mot de passe oublier non fonctionel

### Gestion des todos

    - Tout fonctionne (C'est pas très beau et il manque des features)

### Modification du profil

    - Pas de feedback au moment de cliquer sur modifier
    - Mauvais Champs sur le formulaire profil (Exemple : NPA)

### Logout

    - Pas de redirection pour se login
    - Disparition de la pdp

### Mode clair / sombre

    Fonctionne bien !
