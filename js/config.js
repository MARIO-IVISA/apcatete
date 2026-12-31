/* =========================================================================
   GUIA DO HÓSPEDE — CATETE
   -------------------------------------------------------------------------
   Este é o ÚNICO arquivo que você precisa editar para mudar o conteúdo.

   • Campos com valor null aparecem para o hóspede como
     "Informado na entrega das chaves" e, no modo anfitrião, como PREENCHER.
   • Modo anfitrião: abra a página com  ?anfitriao  no final do endereço
     (ex.: .../catete/?anfitriao). Lá você vê o que falta preencher e gera
     links personalizados para cada hóspede (nome + datas).
   • Para adicionar fotos: coloque os arquivos em catete/img/ e liste em
     "fotos" do ambiente, ex.: fotos: [{ src: "img/sala-1.jpg", legenda: "Sofá" }]
   ========================================================================= */

window.GUIA = {
  nome: "Apê Catete",
  bairro: "Catete",

  endereco: {
    rua: "Rua Tavares Bastos, 72",
    complemento: "Apartamento 203",
    andar: "2º andar",
    bairro: "Catete",
    cidade: "Rio de Janeiro — RJ",
    // Texto usado nos links de GPS (Google Maps, Waze, Uber)
    busca: "Rua Tavares Bastos, 72 - Catete, Rio de Janeiro - RJ",
  },

  anfitrioes: {
    nomes: "Andreza & Mario",
    whatsapp: "5521987961235",
    whatsappExibicao: "(21) 98796-1235",
  },

  horarios: {
    checkin: "15:00",
    checkout: "11:00",
  },

  wifi: {
    rede: "Ap203",
    senha: "Tavares72203",
  },

  /* Chegada: não há portaria. As chaves são entregues e recolhidas pessoalmente. */
  chaves: {
    entrega: "Encontramos você na porta do prédio no horário combinado e entregamos as chaves em mãos.",
    devolucao: "No check-out, combine o horário com a gente pelo WhatsApp para devolver as chaves.",
  },

  /* Manuais dos aparelhos. Remova, edite ou adicione itens.
     "confirmar: true" faz o item aparecer na lista de pendências do modo anfitrião. */
  manuais: [
    {
      id: "tv",
      icone: "tv",
      titulo: "TV & Fire Plus",
      confirmar: true,
      resumo: "Canais ao vivo, filmes e séries pelo app Fire Plus na TV Box.",
      imagem: "img/controle-tvbox.png",
      botoes: [
        ["⏻", "Power (vermelho): liga a TV Box. A TV liga no controle dela."],
        ["⌂", "Home: volta para a tela inicial dos apps."],
        ["OK", "Setas + OK: navegue pelo catálogo e dê play."],
        ["↩", "Voltar: retorna ao menu ou canal anterior."],
      ],
      passos: [
        ["Ligue a TV e a TV Box", "Ligue a TV no controle dela e aperte o botão vermelho do controle preto da TV Box."],
        ["Abra o Fire Plus", "Na tela inicial, selecione o ícone com a chama do <strong>Fire Plus</strong> e aperte <strong>OK</strong>."],
        ["Escolha e assista", "O app já está logado: canais ao vivo, filmes e séries. É só dar play!"],
      ],
      dica: "Tela azul ou “Sem sinal”? Aperte <strong>Source / Entrada</strong> no controle da TV e escolha <strong>HDMI 1</strong>.",
    },
  ],

  /* Ambientes. Fotos em img/fotos/. Se "fotos" ficar vazio, aparece um cartão "Fotos em breve". */
  ambientes: [
    { titulo: "Sala", icone: "sofa", itens: ["🛋️ Sofá", "📺 TV + TV Box (Fire Plus)", "📶 Wi-Fi"],
      fotos: [{ src: "img/fotos/sala-1.jpg" }, { src: "img/fotos/sala-2.jpg" }, { src: "img/fotos/sala-3.jpg" }, { src: "img/fotos/sala-4.jpg" }] },
    { titulo: "Quarto", icone: "bed-double", itens: ["🛏️ Cama de casal", "🚪 Armários embutidos", "🌀 Ventilador de teto", "🧺 Roupa de cama e banho"],
      fotos: [{ src: "img/fotos/quarto-1.jpg" }, { src: "img/fotos/quarto-2.jpg" }, { src: "img/fotos/quarto-3.jpg" }, { src: "img/fotos/quarto-4.jpg" }, { src: "img/fotos/quarto-5.jpg" }, { src: "img/fotos/quarto-6.jpg" }] },
    { titulo: "Cozinha", icone: "cooking-pot", itens: ["🔥 Fogão com forno", "❄️ Geladeira", "📦 Micro-ondas", "🍳 Panelas e utensílios", "☕ Louças e copos"],
      fotos: [{ src: "img/fotos/cozinha-1.jpg" }, { src: "img/fotos/cozinha-2.jpg" }, { src: "img/fotos/cozinha-3.jpg" }, { src: "img/fotos/cozinha-4.jpg" }, { src: "img/fotos/cozinha-5.jpg" }] },
    { titulo: "Banheiro", icone: "shower-head", itens: ["🚿 Box com chuveiro", "🧴 Toalhas"],
      fotos: [{ src: "img/fotos/banheiro-1.jpg" }, { src: "img/fotos/banheiro-2.jpg" }, { src: "img/fotos/banheiro-3.jpg" }, { src: "img/fotos/banheiro-4.jpg" }] },
    { titulo: "Área de serviço", icone: "washing-machine", itens: ["🧺 Tanque"],
      fotos: [{ src: "img/fotos/servico-1.jpg" }] },
  ],

  regras: [
    { icone: "🔇", titulo: "Silêncio das 22h às 8h", texto: "O prédio é residencial. Evite música alta e barulho no fim da noite." },
    { icone: "🚭", titulo: "Proibido fumar dentro do apartamento", texto: "Vale para cigarro, charuto, narguilé e pods." },
    { icone: "🔑", titulo: "Cuide bem das chaves", texto: "Tranque a porta ao sair. Se perder a chave ou ficar trancado do lado de fora, fale com a gente na hora pelo WhatsApp." },
    { icone: "🛵", titulo: "Delivery e entregas", texto: "Como não há portaria, desça até a porta do prédio para receber o pedido. Nos apps, use: <strong>Rua Tavares Bastos, 72 — Ap 203, Catete</strong>." },
    { icone: "🗑️", titulo: "Lixo", texto: null }, // ex.: "Lixeira no térreo, ao lado da escada."
  ],

  /* Lugares por perto. "destino" vai para o Google Maps (rota a pé saindo do apê). */
  lugares: [
    { cat: "passeios", nome: "Museu da República (Palácio do Catete)", texto: "Antigo palácio presidencial com jardins lindos e arborizados — ótimo para caminhar.", destino: "Museu da República, Rua do Catete 153, Rio de Janeiro" },
    { cat: "passeios", nome: "Parque e Praia do Flamengo (Aterro)", texto: "Ciclovia, gramados e vista para o Pão de Açúcar. Perfeito no fim de tarde.", destino: "Parque do Flamengo, Rio de Janeiro" },
    { cat: "passeios", nome: "Largo do Machado", texto: "Praça movimentada com a igreja da Glória, bares e lanchonetes ao redor.", destino: "Largo do Machado, Rio de Janeiro" },
    { cat: "passeios", nome: "Santa Teresa", texto: "Bairro boêmio no alto do morro: ateliês, bares e o famoso bondinho.", destino: "Largo dos Guimarães, Santa Teresa, Rio de Janeiro" },
    { cat: "passeios", nome: "Escadaria Selarón (Lapa)", texto: "Os famosos degraus de azulejos coloridos, bem perto daqui.", destino: "Escadaria Selarón, Rio de Janeiro" },
    { cat: "passeios", nome: "Cristo Redentor — Trem do Corcovado", texto: "O trem sai do Cosme Velho, a poucos minutos de carro.", destino: "Trem do Corcovado, Rua Cosme Velho 513, Rio de Janeiro" },
    { cat: "passeios", nome: "Pão de Açúcar (Urca)", texto: "Bondinho com vista de 360° da cidade. Vá no pôr do sol!", destino: "Bondinho Pão de Açúcar, Av. Pasteur 520, Rio de Janeiro" },
    { cat: "comer", nome: "Café Lamas", texto: "Restaurante clássico do Flamengo, funcionando desde 1874.", destino: "Café Lamas, Rua Marquês de Abrantes 18, Rio de Janeiro" },
    { cat: "comer", nome: "Tacacá do Norte", texto: "Comida paraense: tacacá, açaí de verdade e maniçoba.", destino: "Tacacá do Norte, Rua Barão do Flamengo 35, Rio de Janeiro" },
    { cat: "comer", nome: "Padarias por perto", texto: "Para o café da manhã e o pão quentinho.", busca: "padaria" },
    { cat: "comer", nome: "Restaurantes por perto", texto: "Veja o que está aberto agora no mapa.", busca: "restaurante" },
    { cat: "servicos", nome: "Supermercados", texto: "Mercados mais próximos do apartamento.", busca: "supermercado" },
    { cat: "servicos", nome: "Farmácias", texto: "Inclusive as que abrem 24 horas.", busca: "farmácia" },
    { cat: "transporte", nome: "Metrô Catete", texto: "Linhas 1 e 2 — chega em Copacabana, Ipanema e Centro sem trânsito.", destino: "Estação Catete Metrô Rio" },
    { cat: "transporte", nome: "Metrô Largo do Machado", texto: "Outra estação próxima, no Largo do Machado.", destino: "Estação Largo do Machado Metrô Rio" },
  ],

  checkout: [
    { titulo: "Luzes e aparelhos desligados", texto: "Apague as luzes e desligue TV, ventilador e ar-condicionado." },
    { titulo: "Janelas fechadas", texto: "Confira as janelas da sala e do quarto." },
    { titulo: "Louça e geladeira", texto: "Deixe a louça na pia ou lavada e retire alimentos perecíveis." },
    { titulo: "Lixo descartado", texto: "Leve os sacos de lixo ao local de descarte do prédio." },
    { titulo: "Devolução das chaves", texto: "Entregue as chaves para a gente no horário combinado." },
  ],

  airbnb: "https://www.airbnb.com.br/trips",

  /* =======================================================================
     VERSÃO EM INGLÊS — aparece quando o hóspede escolhe "EN".
     As listas seguem a MESMA ORDEM das listas em português acima.
     O que não estiver aqui continua igual (ex.: Wi-Fi, horários, endereço).
     ======================================================================= */
  en: {
    nome: "Catete Apartment",
    endereco: { complemento: "Apartment 203", andar: "2nd floor" },

    chaves: {
      entrega: "We'll meet you at the building door at the agreed time and hand you the keys in person.",
      devolucao: "On check-out day, message us on WhatsApp to arrange a time to return the keys.",
    },

    manuais: [
      {
        titulo: "TV & Fire Plus",
        resumo: "Live channels, movies and series on the Fire Plus app, on the TV Box.",
        botoes: [
          ["⏻", "Power (red): turns on the TV Box. Turn the TV on with its own remote."],
          ["⌂", "Home: back to the apps home screen."],
          ["OK", "Arrows + OK: browse the catalogue and press play."],
          ["↩", "Back: returns to the previous menu or channel."],
        ],
        passos: [
          ["Turn on the TV and the TV Box", "Turn the TV on with its remote, then press the red button on the black TV Box remote."],
          ["Open Fire Plus", "On the home screen, select the <strong>Fire Plus</strong> flame icon and press <strong>OK</strong>."],
          ["Pick something and watch", "The app is already logged in: live channels, movies and series. Just press play!"],
        ],
        dica: "Blue screen or “No signal”? Press <strong>Source / Input</strong> on the TV remote and choose <strong>HDMI 1</strong>.",
      },
    ],

    ambientes: [
      { titulo: "Living room", itens: ["🛋️ Sofa", "📺 TV + TV Box (Fire Plus)", "📶 Wi-Fi"] },
      { titulo: "Bedroom", itens: ["🛏️ Double bed", "🚪 Built-in wardrobes", "🌀 Ceiling fan", "🧺 Bed linen and towels"] },
      { titulo: "Kitchen", itens: ["🔥 Stove with oven", "❄️ Fridge", "📦 Microwave", "🍳 Pots and utensils", "☕ Dishes and glasses"] },
      { titulo: "Bathroom", itens: ["🚿 Shower", "🧴 Towels"] },
      { titulo: "Laundry area", itens: ["🧺 Laundry sink"] },
    ],

    regras: [
      { titulo: "Quiet hours from 10 pm to 8 am", texto: "This is a residential building. Please avoid loud music and noise late at night." },
      { titulo: "No smoking inside the apartment", texto: "This includes cigarettes, cigars, hookah and vapes." },
      { titulo: "Take good care of the keys", texto: "Lock the door when you leave. If you lose the key or get locked out, message us on WhatsApp right away." },
      { titulo: "Delivery", texto: "There is no front desk, so go down to the building door to collect your order. In the apps, use: <strong>Rua Tavares Bastos, 72 — Apt 203, Catete</strong>." },
      { titulo: "Trash", texto: null }, // ex.: "Trash bins on the ground floor, next to the stairs."
    ],

    lugares: [
      { nome: "Museu da República (Catete Palace)", texto: "Former presidential palace with beautiful, leafy gardens — great for a walk." },
      { nome: "Flamengo Park & Beach (Aterro)", texto: "Bike path, lawns and a view of Sugarloaf Mountain. Perfect in the late afternoon." },
      { nome: "Largo do Machado", texto: "A lively square with the Glória church, bars and snack bars all around." },
      { nome: "Santa Teresa", texto: "Bohemian hilltop neighbourhood: art studios, bars and the famous tram." },
      { nome: "Selarón Steps (Lapa)", texto: "The famous staircase covered in colourful tiles, very close by." },
      { nome: "Christ the Redeemer — Corcovado Train", texto: "The train leaves from Cosme Velho, a few minutes away by car." },
      { nome: "Sugarloaf Mountain (Urca)", texto: "Cable car with a 360° view of the city. Go at sunset!" },
      { nome: "Café Lamas", texto: "A classic Flamengo restaurant, open since 1874." },
      { nome: "Tacacá do Norte", texto: "Food from Pará: tacacá, real açaí and maniçoba." },
      { nome: "Bakeries nearby", texto: "For breakfast and fresh bread.", busca: "bakery" },
      { nome: "Restaurants nearby", texto: "See what's open right now on the map.", busca: "restaurant" },
      { nome: "Supermarkets", texto: "The closest markets to the apartment.", busca: "supermarket" },
      { nome: "Pharmacies", texto: "Including 24-hour ones.", busca: "pharmacy" },
      { nome: "Catete Metro", texto: "Lines 1 and 2 — Copacabana, Ipanema and Downtown with no traffic." },
      { nome: "Largo do Machado Metro", texto: "Another nearby station, at Largo do Machado." },
    ],

    checkout: [
      { titulo: "Lights and appliances off", texto: "Turn off the lights, TV, fan and air conditioning." },
      { titulo: "Windows closed", texto: "Check the living room and bedroom windows." },
      { titulo: "Dishes and fridge", texto: "Leave the dishes in the sink or washed, and take out perishable food." },
      { titulo: "Trash out", texto: "Take the trash bags to the building's disposal area." },
      { titulo: "Return the keys", texto: "Hand the keys back to us at the agreed time." },
    ],

    airbnb: "https://www.airbnb.com/trips",
  },
};
