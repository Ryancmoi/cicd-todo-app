describe('Gestion du profil', () => {
  const password = 'secret123';
  let email: string;

  const creerEtConnecter = () => {
    email = `profil-${Date.now()}@test.com`;
    cy.request('POST', '/api/user/add', { name: 'Alice Test', email, password });
    cy.visit('/login');
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password);
    cy.contains('button', 'Connecter').click();
    cy.location('pathname').should('eq', '/');
  };

  const remplir = (champ: string, valeur: string) => {
    cy.get(`input[name="${champ}"]`).clear();
    cy.get(`input[name="${champ}"]`).type(valeur);
  };

  beforeEach(() => {
    creerEtConnecter();
    cy.intercept('PATCH', '/api/user/edit').as('edit');
    cy.visit('/profile');
  });

  it("affiche les informations de l'utilisateur", () => {
    cy.contains('h1', 'Mon Profile').should('be.visible');
    cy.contains(email).should('be.visible');
    cy.get('input[name="name"]').should('have.value', 'Alice Test');
  });

  it("modifie le nom, l'adresse, le NPA et le lieu et les garde après rechargement", () => {
    remplir('name', 'Bob Test');
    remplir('address', 'Rue du Test 1');
    remplir('zip', '1000');
    remplir('location', 'Lausanne');
    cy.contains('button', 'Modifier').click();

    cy.wait('@edit').its('response.statusCode').should('eq', 200);

    cy.reload();
    cy.get('input[name="name"]').should('have.value', 'Bob Test');
    cy.get('input[name="address"]').should('have.value', 'Rue du Test 1');
    cy.get('input[name="zip"]').should('have.value', '1000');
    cy.get('input[name="location"]').should('have.value', 'Lausanne');
  });

  it('affiche un message de confirmation après la modification', () => {
    remplir('name', 'Bob Test');
    cy.contains('button', 'Modifier').click();
    cy.wait('@edit');

    cy.contains(/profil (a été |bien )*(modifié|mis à jour)/i).should('be.visible');
  });

  it('refuse un NPA avec des lettres', () => {
    remplir('zip', 'abcd');
    cy.contains('button', 'Modifier').click();

    cy.get('input[name="zip"]').siblings('p').should('be.visible');

    cy.reload();
    cy.get('input[name="zip"]').should('not.have.value', 'abcd');
  });

  it('supprime le compte et redirige vers le login', () => {
    cy.request('POST', '/api/todo/add', { text: 'Todo à supprimer' });
    cy.intercept('DELETE', '/api/user/delete').as('delete');

    cy.contains('Supprimer votre compte').click();

    cy.wait('@delete').its('response.statusCode').should('eq', 200);
    cy.location('pathname').should('eq', '/login');

    cy.request({
      method: 'POST',
      url: '/api/auth',
      body: { email, password },
      failOnStatusCode: false
    })
      .its('status')
      .should('eq', 400);
  });
});
