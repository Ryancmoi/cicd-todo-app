describe('Gestion des todos', () => {
  const password = 'secret123';
  let email: string;

  const creerCompte = (mail: string) =>
    cy.request('POST', '/api/user/add', { email: mail, password });

  const connecterAvecTodos = (mail: string, textes: string[]) => {
    cy.request('POST', '/api/auth', { email: mail, password });
    textes.forEach((text) => cy.request('POST', '/api/todo/add', { text }));
    cy.clearCookies();
    cy.visit('/login');
    cy.get('input[name="email"]').type(mail);
    cy.get('input[name="password"]').type(password);
    cy.contains('button', 'Connecter').click();
    cy.location('pathname').should('eq', '/');
  };

  beforeEach(() => {
    // Arrange
    email = `alice-${Date.now()}@test.com`;
    cy.clearCookies();
    creerCompte(email);
  });

  it("affiche uniquement les todos de l'utilisateur connecté", () => {
    // Arrange
    const emailBob = `bob-${Date.now()}@test.com`;
    creerCompte(emailBob);
    cy.request('POST', '/api/auth', { email: emailBob, password });
    cy.request('POST', '/api/todo/add', { text: 'Todo de Bob' });
    cy.clearCookies();

    // Act
    connecterAvecTodos(email, ["Todo d'Alice 1", "Todo d'Alice 2"]);

    // Assert
    cy.get('ul[role="list"] li').should('have.length', 2);
    cy.contains('label', "Todo d'Alice 1").should('be.visible');
    cy.contains('label', "Todo d'Alice 2").should('be.visible');
    cy.contains('Todo de Bob').should('not.exist');
  });

  it('coche un todo et il reste coché après rechargement', () => {
    // Arrange
    connecterAvecTodos(email, ['Acheter du pain']);
    cy.intercept('PATCH', '/api/todo/*').as('update');
    cy.contains('label', 'Acheter du pain').should('be.visible');

    // Act
    cy.get('input[type="checkbox"]').check();

    // Assert
    cy.wait('@update').its('response.statusCode').should('eq', 200);
    cy.reload();
    cy.get('input[type="checkbox"]').should('be.checked');
  });

  it("décoche un todo et il n'est plus terminé", () => {
    // Arrange
    connecterAvecTodos(email, ['Acheter du pain']);
    cy.intercept('PATCH', '/api/todo/*').as('update');
    cy.get('input[type="checkbox"]').check();
    cy.wait('@update');

    // Act
    cy.get('input[type="checkbox"]').uncheck();

    // Assert
    cy.wait('@update').its('response.statusCode').should('eq', 200);
    cy.get('input[type="checkbox"]').should('not.be.checked');
    cy.reload();
    cy.get('input[type="checkbox"]').should('not.be.checked');
  });

  it('supprime un todo et il disparaît de la liste', () => {
    // Arrange
    connecterAvecTodos(email, ['Acheter du pain', 'Sortir le chien']);
    cy.intercept('POST', '/api/todo/*').as('delete');
    cy.contains('li', 'Acheter du pain').should('be.visible');

    // Act
    cy.contains('li', 'Acheter du pain').find('svg').click();

    // Assert
    cy.wait('@delete').its('response.statusCode').should('eq', 200);
    cy.contains('Acheter du pain').should('not.exist');
    cy.contains('Sortir le chien').should('be.visible');
    cy.reload();
    cy.contains('Acheter du pain').should('not.exist');
  });
});
