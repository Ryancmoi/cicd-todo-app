describe('Inscription', () => {
  it('crée un compte avec des données valides et redirige vers le login', () => {
    // Arrange
    const email = `alice-${Date.now()}@test.com`
    const password = 'secret123'
    cy.intercept('POST', '/api/user/add').as('signup')
    cy.visit('/register')

    //Act
    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type(password)
    cy.get('input[name="confirmation"]').type(password)
    cy.contains('button', 'Créer un compte').click()

    //Assert
    cy.wait('@signup').then(({ response }) => {
      expect(response?.statusCode).to.eq(200)
      expect(response?.body.email).to.eq(email)
    })

    //Assert
    cy.location('pathname').should('eq', '/login')

    //Assert
    cy.contains('Votre compte a bien été créé').should('be.visible')
  })

  const inscrire = (email: string, password: string, confirmation: string) => {
    cy.visit('/register')
    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type(password)
    cy.get('input[name="confirmation"]').type(confirmation)
    cy.contains('button', 'Créer un compte').click()
  }

  it('refuse un email au mauvais format', () => {
    inscrire('123@123', 'secret123', 'secret123')

    cy.contains('Format email incorrect').should('be.visible')
    cy.location('pathname').should('eq', '/register')
  })

  it('refuse un mot de passe de moins de 8 caractères', () => {
    //teste avec 7 caractères
    inscrire('alice@test.com', 'secret1', 'secret1')

    cy.contains('Le mot de passe doit faire au moins 8 caractères').should('be.visible')
    cy.location('pathname').should('eq', '/register')
  })

  it('refuse des champs vides', () => {
    cy.visit('/register')
    cy.contains('button', 'Créer un compte').click()

    cy.get('p:contains("Vous devez renseigner ce champ")').should('have.length', 3)
    cy.location('pathname').should('eq', '/register')
  })

  it('refuse une confirmation différente du mot de passe', () => {
    inscrire('alice@test.com', 'secret123', 'secret456')

    cy.contains('Les mots de passe ne correspondent pas').should('be.visible')
    cy.location('pathname').should('eq', '/register')
  })
})
