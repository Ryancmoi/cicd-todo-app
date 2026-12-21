describe("Ajout d'un todo", () => {
  const password = 'secret123';

  const ajouter = (texte: string) => {
    cy.get('input[name="text"]').type(texte, { parseSpecialCharSequences: false });
    cy.contains('button', 'Ajouter').click();
  };

  beforeEach(() => {
    // Arrange : un compte neuf, connecté via le formulaire
    const email = `ajout-${Date.now()}@test.com`;
    cy.clearCookies();
    cy.request('POST', '/api/user/add', { email, password });
    cy.visit('/login');
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password);
    cy.contains('button', 'Connecter').click();
    cy.location('pathname').should('eq', '/');
    cy.contains('h2', 'Mes tâches').should('be.visible');
  });

  it("ajoute un todo avec un texte et il n'est pas terminé", () => {
    // Act
    ajouter('Acheter du pain');

    // Assert
    cy.contains('li', 'Acheter du pain').should('be.visible');
    cy.contains('li', 'Acheter du pain')
      .find('input[type="checkbox"]')
      .should('not.be.checked');
  });

  it('refuse un todo vide avec un message et ne crée rien', () => {
    // Arrange
    cy.intercept('POST', '/api/todo/add').as('add');

    // Act
    cy.contains('button', 'Ajouter').click();

    // Assert
    cy.contains('Vous devez renseigner ce champ').should('be.visible');
    cy.get('input[type="checkbox"]').should('not.exist');
    cy.get('@add.all').should('have.length', 0);
  });

  it('garde le todo dans la liste après rechargement de la page', () => {
    // Act
    ajouter('Sortir le chien');
    cy.contains('li', 'Sortir le chien').should('be.visible');
    cy.reload();

    // Assert
    cy.contains('li', 'Sortir le chien').should('be.visible');
    cy.get('input[type="checkbox"]').should('have.length', 1);
  });

  it('crée et affiche correctement un texte long', () => {
    // Arrange
    const long = 'Texte très long '.repeat(15).trim();

    // Act
    ajouter(long);

    // Assert
    cy.contains('li', long).should('be.visible');
    cy.reload();
    cy.contains('li', long).should('be.visible');
  });

  it('crée et affiche correctement des caractères spéciaux sans les interpréter', () => {
    // Arrange
    const special = `<b>gras</b> é à ç & "guillemets" 'apostrophes' 50% #1 !?`;

    // Act
    ajouter(special);

    // Assert
    cy.contains('li', special).should('be.visible');
    cy.get('ul[role="list"] li b').should('not.exist');
  });
});
