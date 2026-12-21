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

## Récapitulatif des bugs

| N°  | Fonctionnalité         | Bug identifié                                                                    | Sévérité | Priorité |
| --- | ---------------------- | -------------------------------------------------------------------------------- | -------- | -------- |
| 1   | Création de compte     | Message d'erreur incohérent : indique 5 caractères minimum alors qu'il en faut 8 | Mineure  | Moyenne x|
| 2   | Création de compte     | Pas de confirmation lors de la création du compte                                | Mineure  | Moyenne x|
| 3   | Création de compte     | Validation du format d'email incorrecte (`123@123` accepté)                      | Majeure  | Haute x  |
| 4   | Login                  | Lien Mot de passe oublié non fonctionnel                                         | Majeure  | Haute x  |
| 5   | Modification du profil | Pas de feedback au clic sur Modifier                                             | Mineure  | Moyenne x|
| 6   | Modification du profil | Aucun validator dans les champs du profil                                        | Mineure  | Basse x  |
| 7   | Logout                 | Pas de redirection vers la page de login                                         | Majeure  | Haute x  |
| 8   | Logout                 | Disparition de la photo de profil (comportement normal, pas un bug)              | Mineure  | Basse x  |
| 9   | Général                | Fautes d'orthographe                                                             | Mineure  | Basse x  |
