describe('Connexion', () => {
  const password = 'secret123';
  let email: string;

  beforeEach(() => {
    // Arrange
    email = `alice-${Date.now()}@test.com`;
    cy.request('POST', '/api/user/add', { email, password });
    cy.clearCookies();
  });

  const connecter = (mail: string, mdp: string) => {
    cy.visit('/login');
    cy.get('input[name="email"]').type(mail);
    cy.get('input[name="password"]').type(mdp);
    cy.contains('button', 'Connecter').click();
  };

  it('crée le cookie token et affiche les todos avec des identifiants corrects', () => {
    cy.intercept('POST', '/api/auth').as('login');

    //Act
    connecter(email, password);

    //Assert
    cy.wait('@login').its('response.statusCode').should('eq', 200);
    cy.getCookie('token').should('exist');
    cy.location('pathname').should('eq', '/');
    cy.contains('Mes tâches').should('be.visible');
  });

  it('affiche une erreur avec un mot de passe incorrect', () => {
    cy.intercept('POST', '/api/auth').as('login');

    //Act
    connecter(email, 'mauvais123');

    //Assert
    cy.wait('@login').then(({ response }) => {
      expect(response?.statusCode).to.eq(400);
    });
    cy.contains('Mauvais email ou mot de passe!').should('be.visible');
    cy.getCookie('token').should('not.exist');
    cy.location('pathname').should('eq', '/login');
  });

  it('redirige vers le login quand on accède à une page protégée sans être connecté', () => {
    //Act
    cy.visit('/');

    //Assert
    cy.location('pathname').should('eq', '/login');
  });

  it('supprime le cookie token et redirige vers le login au logout', () => {
    //Arrange
    cy.intercept('POST', '/api/auth').as('login');
    connecter(email, password);
    cy.wait('@login').its('response.statusCode').should('eq', 200);
    cy.getCookie('token').should('exist');
    cy.location('pathname').should('eq', '/');

    //Act
    cy.get('.profile-menu button').click();
    cy.contains('a', 'Déconnection').click();

    //Assert
    cy.getCookie('token').should('not.exist');
    cy.location('pathname').should('eq', '/login');
  });

  it("redirige vers le login quand on tente d'accéder aux todos après le logout", () => {
    //Arrange
    cy.intercept('POST', '/api/auth').as('login');
    connecter(email, password);
    cy.wait('@login').its('response.statusCode').should('eq', 200);
    cy.location('pathname').should('eq', '/');
    cy.get('.profile-menu button').click();
    cy.contains('a', 'Déconnection').click();
    cy.location('pathname').should('eq', '/login');
    cy.getCookie('token').should('not.exist');

    //Act
    cy.visit('/');

    //Assert
    cy.location('pathname').should('eq', '/login');
    cy.contains('Mes tâches').should('not.exist');
  });
});
