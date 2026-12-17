// Suíte principal que agrupa todos os testes relacionados ao site SENAI Bahia
describe('Testes Completos da Home - SENAI Bahia', () => {
  // Hook executado automaticamente antes de CADA caso de teste ('it')
  beforeEach(() => {
    // Intercepta requisições de arquivos .mp4 e retorna status 204 (Sem Conteúdo),
    // evitando carregar vídeos pesados que consomem memória e deixam o teste lento
    cy.intercept('**/*.mp4', { statusCode: 204 })

    cy.viewport(1366, 768)
    // Acessa a página inicial configurada na baseUrl do Cypress
    cy.visit('/')

    // Aguarda um pouco para o pop-up promocional carregar na tela
    cy.wait(2000)

    // Fecha qualquer pop-up (Popup Maker / Elementor / Modal) que estiver na tela
    cy.get('body').then(($body) => {
      // Seletores comuns para o botão "X" de fechar pop-ups no site
      const seletoresFechar = [
        '.pum-close',
        '.popmake-close',
        '.dialog-close-button',
        'button[aria-label="Close"]',
        'button[aria-label="Fechar"]'
      ]

      const seletorEncontrado = seletoresFechar.find((sel) => $body.find(sel).length > 0)

      if (seletorEncontrado) {
        // Clica no botão X visível
        cy.get(seletorEncontrado).filter(':visible').first().click({ force: true })
        cy.wait(500)
      }

      // Garantia extra: se o fundo escuro (overlay) ainda estiver travando a tela, esconde ele
      if ($body.find('.pum-overlay, .dialog-lightbox-widget').length > 0) {
        cy.get('.pum-overlay, .dialog-lightbox-widget').invoke('hide')
      }
    })
  })

  // SEÇÃO inicío: POP-UP INICIAL 

  // Teste : Garante que o pop-up promocional foi fechado e a home está livre
  it('Deve garantir que o pop-up promocional foi fechado e a home está visível', () => {
    cy.get('body').then(($body) => {
      const botaoX = $body.find('.pum-close:visible, .popmake-close:visible, .dialog-close-button:visible, button[aria-label="Close"]:visible')
      if (botaoX.length > 0) {
        cy.wrap(botaoX).first().click({ force: true })
        cy.wait(1000)
      }
    })

    // Confirma que a página inicial ficou livre para uso
    cy.contains('A educação profissional abre caminhos.').should('be.visible')
  })

  // SEÇÃO 1: CABEÇALHO E MENU 

  // Teste 1: Valida a exibição da logo e o redirecionamento para a página inicial
  it('1. deve exibir a logo do SENAI no cabeçalho e redirecionar para a home', () => {
    cy.get('header.topo-desktop .marca a, header a[href*="senaibahia.com.br"]')
      .filter(':visible')
      .first()
      .should('be.visible')
      .click({ force: true })

    cy.wait(1200)
    cy.url().should('eq', 'https://www.senaibahia.com.br/')
  })

  // Teste 2: Percorre e interage com os principais itens do menu de navegação
  it('2. deve clicar em cada item da barra superior pausadamente', () => {
    const itensMenu = ['Cursos', 'Aluno', 'Empresas', 'O SENAI', 'Atendimento']
    cy.get('header.topo-desktop').should('be.visible').trigger('mouseover', { force: true })
    cy.wait(1200)

    itensMenu.forEach((item) => {
      cy.get('header.topo-desktop').contains(item).should('be.visible').trigger('mouseover', { force: true })
        .click({ force: true })

      cy.wait(1500)
    })
  })

  // Teste 3: Valida a abertura e o fechamento manual de um submenu
  it('3. deve abrir o submenu de Cursos e fechar no botão X', () => {
    cy.get('header.topo-desktop').contains('Cursos').click({ force: true })

    cy.wait(1500)
    cy.get('header.topo-desktop .fecha-submenu, header.topo-desktop button, header.topo-desktop a').filter(':visible').last()
      .click({ force: true })

    cy.wait(1500)
  })

  // Teste 4: Valida o acionamento da busca e a digitação no campo de pesquisa
  it('4. deve abrir a barra de pesquisa na lupa e digitar um termo pausadamente', () => {
    cy.get('header.topo-desktop .abre-busca, header.topo-desktop [class*="busca"], header.topo-desktop [class*="search"]')
      .filter(':visible')
      .first()
      .click({ force: true })

    cy.wait(1500)
    cy.get('input[type="search"]:visible, input[type="text"]:visible').first().should('be.visible').type('Técnico{enter}', { delay: 150 })
    cy.wait(2000)
  })

  //  SEÇÃO 2: BANNER PRINCIPAL (HERO) 

  // Teste 5: Valida o texto principal e o botão de ação do banner
  it('5. deve exibir o banner principal e clicar em Encontrar cursos', () => {
    cy.contains('A educação profissional abre caminhos.').scrollIntoView().should('be.visible')

    cy.wait(1000)

    cy.contains('a, button', 'Encontrar cursos').filter(':visible').first().should('be.visible').click({ force: true })
    cy.wait(2000)
  })

  // SEÇÃO 3: CAMINHOS PROFISSIONAIS 

  // Teste 6: Valida a exibição de todos os cards de Caminhos Profissionais
  it('6. deve exibir todos os cards da seção Caminhos Profissionais', () => {
    const caminhos = [
      'Jovem Aprendiz','Cursos técnicos',
      'Pós-técnico',
      'Cursos gratuitos',
      'Cursos Profissionalizantes',
      'Encontre uma unidade'
    ]

    cy.contains('Descubra seu caminho').scrollIntoView().should('be.visible')
    cy.wait(1000)

    caminhos.forEach((caminho) => {
      cy.get('main, body').first().contains(new RegExp(caminho, 'i')).scrollIntoView()
        .should('exist')
      cy.wait(400)
    })
  })

  //SEÇÃO 4: BUSCA INTERNA ("Não achou o que procura?")

  // Teste 7 (CORRIGIDO): Restringe os cliques à seção da busca para não clicar em links aleatórios
  it('7. deve validar os filtros e realizar uma busca na seção Não achou o que procura', () => {
    const filtros = ['Tudo', 'Páginas', 'Cursos', 'Unidades', 'Empresas']

    cy.contains('h2', 'Não achou o').scrollIntoView().should('be.visible').closest('section').within(() => {
        cy.wait(1000)

        filtros.forEach((filtro) => {
          cy.contains(new RegExp(filtro, 'i')).scrollIntoView().click({ force: true })
          cy.wait(500)
        })
      })
  })

  // SEÇÃO 5: POR QUE ESCOLHER O SENAI

  // Teste 8 (CORRIGIDO): Valida a seção e seu conteúdo sem quebrar por causa do carrossel
  it('8. deve exibir a seção Por que escolher o SENAI e o indicador', () => {
    cy.contains('Por que escolher o SENAI?').scrollIntoView().should('be.visible')
    cy.wait(1000)

    cy.contains('Por que escolher o SENAI?').closest('section, div').should('be.visible').and(($el) => {
        expect($el.text().trim().length).to.be.greaterThan(0)
      })

    cy.wait(1200)
  })

  // SEÇÃO 6: SERVIÇOS PARA INDÚSTRIA 

  // Teste 9: Valida os cards de soluções voltadas para empresas
  it('9. deve exibir os serviços para a indústria', () => {
    const servicos = [
      'Inovação e qualificação para indústria',
      'Programa de Jovem Aprendiz',
      'Programa de Competitividade',
      'CSI - Centro de Serviços Industriais'
    ]

    cy.contains('Soluções para Empresas').scrollIntoView().should('be.visible')

    cy.wait(1000)

    servicos.forEach((servico) => {
      cy.contains(new RegExp(servico, 'i')).scrollIntoView().should('exist')
      cy.wait(400)
    })
  })

  // SEÇÃO 7: ACESSOS RECORRENTES 

  // Teste 10: Valida os links de acesso rápido para alunos e docentes
  it('10. deve exibir os cards da seção Acessos Recorrentes', () => {
    const acessos = [
      'Portal do aluno',
      'Portal do docente',
      'Cursos Profissionalizantes',
      'SENAI On'
    ]

    cy.contains('Faz ou já fez parte do SENAI?').scrollIntoView().should('be.visible')

    cy.wait(1000)

    cy.contains('Faz ou já fez parte do SENAI?').closest('section').within(() => {
        acessos.forEach((acesso) => {
          cy.contains(new RegExp(acesso, 'i'))
            .scrollIntoView()
            .should('exist')
          cy.wait(400)
        })
      })
  })

  // SEÇÃO 8: PRECISA DE AJUDA? E ATENDIMENTO -

  // Teste 11: Valida telefones, unidades e ouvidoria
  it('11. deve exibir os canais de atendimento, telefones, unidades e ouvidoria', () => {
    cy.contains('PRECISA DE AJUDA?')
      .scrollIntoView()
      .should('be.visible')

    cy.contains('(71) 3534-8090').should('be.visible')
    cy.contains('(71) 3368-8100').should('be.visible')
    cy.contains('Iniciar atendimento').should('be.visible')

    cy.contains('Ver unidades').scrollIntoView().should('be.visible')
    cy.contains('Ouvidoria').scrollIntoView().should('be.visible')
    cy.contains('Acessar ouvidoria').should('be.visible')
    cy.wait(1200)
  })

  // SEÇÃO 9: CANAIS OFICIAIS RODAPÉ

  // Teste 12: Valida a seção final de redes sociais no rodapé
  it('12. deve rolar até os canais oficiais no rodapé', () => {
    cy.contains('Siga o SENAI').scrollIntoView().should('be.visible')

    cy.contains('Acompanhe oportunidades, projetos e notícias nas redes.').should('be.visible')

    cy.wait(1200)
  })
})