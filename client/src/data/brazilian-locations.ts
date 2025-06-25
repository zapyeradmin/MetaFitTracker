export const brazilianStates = [
  { value: "AC", label: "Acre" },
  { value: "AL", label: "Alagoas" },
  { value: "AP", label: "Amapá" },
  { value: "AM", label: "Amazonas" },
  { value: "BA", label: "Bahia" },
  { value: "CE", label: "Ceará" },
  { value: "DF", label: "Distrito Federal" },
  { value: "ES", label: "Espírito Santo" },
  { value: "GO", label: "Goiás" },
  { value: "MA", label: "Maranhão" },
  { value: "MT", label: "Mato Grosso" },
  { value: "MS", label: "Mato Grosso do Sul" },
  { value: "MG", label: "Minas Gerais" },
  { value: "PA", label: "Pará" },
  { value: "PB", label: "Paraíba" },
  { value: "PR", label: "Paraná" },
  { value: "PE", label: "Pernambuco" },
  { value: "PI", label: "Piauí" },
  { value: "RJ", label: "Rio de Janeiro" },
  { value: "RN", label: "Rio Grande do Norte" },
  { value: "RS", label: "Rio Grande do Sul" },
  { value: "RO", label: "Rondônia" },
  { value: "RR", label: "Roraima" },
  { value: "SC", label: "Santa Catarina" },
  { value: "SP", label: "São Paulo" },
  { value: "SE", label: "Sergipe" },
  { value: "TO", label: "Tocantins" }
];

export const brazilianCities: Record<string, string[]> = {
  "AC": ["Rio Branco", "Cruzeiro do Sul", "Sena Madureira", "Tarauacá", "Feijó", "Xapuri", "Brasileia", "Plácido de Castro", "Acrelândia", "Senador Guiomard", "Epitaciolândia", "Capixaba", "Assis Brasil", "Bujari", "Mâncio Lima", "Rodrigues Alves", "Marechal Thaumaturgo", "Porto Walter", "Jordão", "Santa Rosa do Purus", "Manoel Urbano", "Porto Acre"],
  
  "AL": ["Maceió", "Arapiraca", "Palmeira dos Índios", "Rio Largo", "Penedo", "União dos Palmares", "São Miguel dos Campos", "Santana do Ipanema", "Delmiro Gouveia", "Coruripe", "Campo Alegre", "Murici", "Pilar", "Marechal Deodoro", "Girau do Ponciano", "Viçosa", "São Sebastião", "Ibateguara", "Campestre", "Limoeiro de Anadia"],
  
  "AP": ["Macapá", "Santana", "Laranjal do Jari", "Oiapoque", "Mazagão", "Porto Grande", "Tartarugalzinho", "Vitória do Jari", "Calçoene", "Amapá", "Ferreira Gomes", "Cutias", "Itaubal", "Pracuúba", "Pedra Branca do Amapari", "Serra do Navio"],
  
  "AM": ["Manaus", "Parintins", "Itacoatiara", "Manacapuru", "Coari", "Tefé", "Tabatinga", "Maués", "São Gabriel da Cachoeira", "Humaitá", "Lábrea", "Manicoré", "Eirunepé", "Benjamin Constant", "Fonte Boa", "Carauari", "Barcelos", "Presidente Figueiredo", "Novo Airão", "Iranduba", "Rio Preto da Eva", "Autazes", "Careiro", "Manaquiri", "Borba", "Nova Olinda do Norte", "Urucará", "São Sebastião do Uatumã", "Itapiranga", "Silves", "Urucurituba", "Anori", "Beruri", "Anamã", "Caapiranga", "Codajás"],
  
  "BA": ["Salvador", "Feira de Santana", "Vitória da Conquista", "Camaçari", "Juazeiro", "Ilhéus", "Itabuna", "Lauro de Freitas", "Jequié", "Teixeira de Freitas", "Alagoinhas", "Porto Seguro", "Simões Filho", "Paulo Afonso", "Eunápolis", "Santo Antônio de Jesus", "Valença", "Candeias", "Guanambi", "Jacobina", "Serrinha", "Senhor do Bonfim", "Dias d'Ávila", "Luís Eduardo Magalhães", "Itapetinga", "Irecê", "Campo Formoso", "Casa Nova", "Bom Jesus da Lapa", "Conceição do Coité", "Itamaraju", "Livramento de Nossa Senhora", "Brumado", "Ipirá", "Seabra", "Ribeira do Pombal", "Valente", "Cruz das Almas", "Euclides da Cunha", "Itaberaba"],
  
  "CE": ["Fortaleza", "Caucaia", "Juazeiro do Norte", "Sobral", "Crato", "Maracanaú", "Maranguape", "Iguatu", "Quixadá", "Canindé", "Aquiraz", "Pacatuba", "Crateús", "Itapipoca", "Pacajus", "Icó", "Aracati", "Cascavel", "Russas", "Limoeiro do Norte", "Quixeramobim", "Barbalha", "Camocim", "Viçosa do Ceará", "Tianguá", "Acaraú", "Redenção", "Tauá", "Horizonte", "São Gonçalo do Amarante", "Eusébio", "Morada Nova", "Baturité", "Jaguaribe", "Guaraciaba do Norte", "Granja", "Ubajara", "Croatá", "Lavras da Mangabeira", "Nova Russas"],
  
  "DF": ["Brasília", "Taguatinga", "Ceilândia", "Samambaia", "Planaltina", "Águas Claras", "Guará", "Santa Maria", "São Sebastião", "Recanto das Emas", "Sobradinho", "Gama", "Núcleo Bandeirante", "Riacho Fundo", "Paranoá", "Itapoã", "Jardim Botânico", "Lago Sul", "Lago Norte", "Sudoeste/Octogonal", "Cruzeiro", "Candangolândia", "Asa Norte", "Asa Sul", "Park Way", "SCIA", "Sobradinho II", "Fercal", "Vicente Pires"],
  
  "ES": ["Vitória", "Vila Velha", "Cariacica", "Serra", "Cachoeiro de Itapemirim", "Linhares", "São Mateus", "Colatina", "Guarapari", "Venda Nova do Imigrante", "Aracruz", "Castelo", "Marataízes", "Nova Venécia", "Barra de São Francisco", "Santa Teresa", "Domingos Martins", "Itapemirim", "Afonso Cláudio", "Alegre", "Baixo Guandu", "Conceição da Barra", "Iúna", "Jaguaré", "João Neiva", "Mimoso do Sul", "Montanha", "Piúma", "Santa Leopoldina", "Santa Maria de Jetibá", "São Gabriel da Palha", "Sooretama", "Vargem Alta", "Viana", "Vila Pavão"],
  
  "GO": ["Goiânia", "Aparecida de Goiânia", "Anápolis", "Rio Verde", "Luziânia", "Águas Lindas de Goiás", "Valparaíso de Goiás", "Trindade", "Formosa", "Novo Gama", "Itumbiara", "Senador Canedo", "Catalão", "Jataí", "Planaltina", "Caldas Novas", "Santo Antônio do Descoberto", "Goianésia", "Cidade Ocidental", "Mineiros", "Cristalina", "Inhumas", "Ipatinga", "Uruaçu", "Morrinhos", "Pontalina", "Quirinópolis", "Posse", "Caixas", "Goiás", "Piracanjuba", "Bela Vista de Goiás", "Silvânia", "Nerópolis", "Palmeiras de Goiás", "São Luís de Montes Belos", "Padre Bernardo", "Iporá", "Alexânia", "Ceres"],
  
  "MA": ["São Luís", "Imperatriz", "São José de Ribamar", "Timon", "Caxias", "Codó", "Paço do Lumiar", "Açailândia", "Bacabal", "Balsas", "Barra do Corda", "Santa Inês", "Pinheiro", "Pedreiras", "Chapadinha", "Santa Rita", "Viana", "Rosário", "Zé Doca", "Presidente Dutra", "Coroatá", "Itapecuru Mirim", "Grajaú", "São João Batista", "Tutóia", "Alcântara", "Barreirinhas", "Carolina", "São Bento", "Estreito", "Porto Franco", "Araioses", "Riachão", "São Domingos do Maranhão", "Lago da Pedra", "Colinas", "São Mateus do Maranhão", "Coelho Neto", "Pindaré Mirim", "Tuntum"],
  
  "MT": ["Cuiabá", "Várzea Grande", "Rondonópolis", "Sinop", "Tangará da Serra", "Cáceres", "Sorriso", "Lucas do Rio Verde", "Primavera do Leste", "Barra do Garças", "Pontes e Lacerda", "Diamantino", "Alta Floresta", "Juína", "Nova Mutum", "Colíder", "Águas Lindas", "Guarantã do Norte", "Peixoto de Azevedo", "Jaciara", "Mirassol d'Oeste", "Campo Verde", "Poconé", "Vila Rica", "Chapada dos Guimarães", "São José do Rio Claro", "Confresa", "Nossa Senhora do Livramento", "Alto Araguaia", "Araputanga", "Matupá", "São Félix do Araguaia", "Canarana", "Castanheira", "Feliz Natal", "Água Boa", "Comodoro", "Cuiabá", "Juara", "São José dos Quatro Marcos"],
  
  "MS": ["Campo Grande", "Dourados", "Três Lagoas", "Corumbá", "Ponta Porã", "Naviraí", "Nova Andradina", "Sidrolândia", "Maracaju", "São Gabriel do Oeste", "Coxim", "Aquidauana", "Paranaíba", "Amambai", "Ribas do Rio Pardo", "Miranda", "Caarapó", "Bonito", "Ivinhema", "Jardim", "Bela Vista", "Anastácio", "Cassilândia", "Chapadão do Sul", "Costa Rica", "Aparecida do Taboado", "Iguatemi", "Bataguassu", "Terenos", "Sonora", "Dois Irmãos do Buriti", "Pedro Gomes", "Nova Alvorada do Sul", "Sete Quedas", "Rochedo", "Rio Verde de Mato Grosso", "Camapuã", "Eldorado", "Bandeirantes", "Mundo Novo"],
  
  "MG": ["Belo Horizonte", "Uberlândia", "Contagem", "Juiz de Fora", "Betim", "Montes Claros", "Ribeirão das Neves", "Uberaba", "Governador Valadares", "Ipatinga", "Sete Lagoas", "Divinópolis", "Santa Luzia", "Ibirité", "Poços de Caldas", "Patos de Minas", "Pouso Alegre", "Teófilo Otoni", "Barbacena", "Sabará", "Varginha", "Conselheiro Lafaiete", "Vespasiano", "Itabira", "Araguari", "Passos", "Ubá", "Coronel Fabriciano", "Muriaé", "Ituiutaba", "Lavras", "Nova Serrana", "São João del Rei", "Itaúna", "Sarzedo", "Três Corações", "Cataguases", "Ouro Preto", "Janaúba", "São Sebastião do Paraíso"],
  
  "PA": ["Belém", "Ananindeua", "Santarém", "Marabá", "Parauapebas", "Castanhal", "Abaetetuba", "Cametá", "Marituba", "Tucuruí", "Bragança", "Altamira", "Paragominas", "Redenção", "Itaituba", "Oriximiná", "Barcarena", "Capanema", "Tailândia", "Benevides", "Xinguara", "São Félix do Xingu", "Óbidos", "Tomé-Açu", "Vigia", "Moju", "Igarapé-Açu", "Monte Alegre", "Conceição do Araguaia", "Santa Izabel do Pará", "Dom Eliseu", "Novo Progresso", "Breves", "Salinópolis", "Soure", "Medicilândia", "Brasil Novo", "Rondon do Pará", "Goianésia do Pará", "Juruti"],
  
  "PB": ["João Pessoa", "Campina Grande", "Santa Rita", "Patos", "Bayeux", "Sousa", "Cajazeiras", "Cabedelo", "Guarabira", "Mamanguape", "Esperança", "São Bento", "Pombal", "Itabaiana", "Monteiro", "Princesa Isabel", "Conde", "Sapé", "Rio Tinto", "Areia", "Picuí", "Conceição", "Sumé", "Catolé do Rocha", "Cuité", "Queimadas", "São João do Cariri", "Solânea", "Alagoa Grande", "Taperoá", "Piancó", "Itaporanga", "Alagoinha", "Ingá", "Caldas Brandão", "Pedras de Fogo", "Bananeiras", "Congo", "Cruz do Espírito Santo", "Lucena"],
  
  "PR": ["Curitiba", "Londrina", "Maringá", "Ponta Grossa", "Cascavel", "São José dos Pinhais", "Foz do Iguaçu", "Colombo", "Guarapuava", "Paranaguá", "Araucária", "Toledo", "Apucarana", "Pinhais", "Campo Largo", "Almirante Tamandaré", "Umuarama", "Piraquara", "Cambé", "Campo Mourão", "Fazenda Rio Grande", "Sarandi", "Fazenda Rancharia", "Paranavaí", "Francisco Beltrão", "Pato Branco", "Cianorte", "Telêmaco Borba", "Castro", "Rolândia", "Irati", "União da Vitória", "Ibiporã", "Prudentópolis", "Arapongas", "Cornélio Procópio", "Palmas", "São Mateus do Sul", "Medianeira", "Dois Vizinhos"],
  
  "PE": ["Recife", "Jaboatão dos Guararapes", "Olinda", "Bandeira", "Caruaru", "Petrolina", "Paulista", "Cabo de Santo Agostinho", "Camaragibe", "Garanhuns", "Vitória de Santo Antão", "Igarassu", "São Lourenço da Mata", "Santa Cruz do Capibaribe", "Abreu e Lima", "Ipojuca", "Serra Talhada", "Araripina", "Gravatá", "Carpina", "Goiana", "Belo Jardim", "Arcoverde", "Ouricuri", "Escada", "Pesqueira", "Surubim", "Palmares", "Bezerros", "Salgueiro", "São Bento do Una", "Buíque", "Limoeiro", "Paudalho", "Timbaúba", "São José do Egito", "Tabira", "Casinhas", "Afogados da Ingazeira", "Triunfo"],
  
  "PI": ["Teresina", "Parnaíba", "Picos", "Piripiri", "Floriano", "Campo Maior", "Barras", "União", "Altos", "Pedro II", "Valença do Piauí", "José de Freitas", "Oeiras", "São Raimundo Nonato", "Esperantina", "Corrente", "Cocal", "São João do Piauí", "Simplício Mendes", "Água Branca", "Bom Jesus", "Castelo do Piauí", "Demerval Lobão", "Luzilândia", "Miguel Alves", "Amarante", "Regeneração", "Paulistana", "Batalha", "Fronteiras", "Luís Correia", "Monsenhor Gil", "Canto do Buriti", "Buriti dos Lopes", "Hugo Napoleão", "Beneditinos", "Santo Antônio de Lisboa", "Inhuma", "São José do Divino", "Capitão de Campos"],
  
  "RJ": ["Rio de Janeiro", "São Gonçalo", "Duque de Caxias", "Nova Iguaçu", "Niterói", "Belford Roxo", "São João de Meriti", "Campos dos Goytacazes", "Petrópolis", "Volta Redonda", "Magé", "Macaé", "Itaboraí", "Cabo Frio", "Angra dos Reis", "Nova Friburgo", "Barra Mansa", "Teresópolis", "Mesquita", "Nilópolis", "Maricá", "Queimados", "Rio das Ostras", "Resende", "Araruama", "Tanguá", "Saquarema", "Paracambi", "Itaguaí", "Seropédica", "Três Rios", "Valença", "Rio Bonito", "Guapimirim", "Cachoeiras de Macacu", "Itaperuna", "São Pedro da Aldeia", "Mangaratiba", "São Francisco de Itabapoana", "Cantagalo"],
  
  "RN": ["Natal", "Mossoró", "Parnamirim", "São Gonçalo do Amarante", "Macaíba", "Ceará-Mirim", "Caicó", "Açu", "Currais Novos", "São José de Mipibu", "Santa Cruz", "Nova Cruz", "João Câmara", "Canguaretama", "Touros", "Extremoz", "Areia Branca", "Apodi", "Pau dos Ferros", "São Paulo do Potengi", "Goianinha", "Vera Cruz", "Nísia Floresta", "Baraúna", "Macau", "Jucurutu", "Lajes", "Pedro Velho", "São José do Campestre", "Martins", "Alexandria", "Upanema", "Lagoa Nova", "Campo Redondo", "Guamaré", "Tibau do Sul", "Monte Alegre", "Pendências", "Jardim de Piranhas", "Ipanguaçu"],
  
  "RS": ["Porto Alegre", "Caxias do Sul", "Pelotas", "Canoas", "Santa Maria", "Gravataí", "Viamão", "Novo Hamburgo", "São Leopoldo", "Rio Grande", "Alvorada", "Passo Fundo", "Sapucaia do Sul", "Uruguaiana", "Santa Cruz do Sul", "Cachoeirinha", "Bagé", "Bento Gonçalves", "Erechim", "Guaíba", "Cachoeira do Sul", "Santana do Livramento", "Ijuí", "Sapiranga", "Santo Ângelo", "Alegrete", "Lajeado", "Marau", "Santa Rosa", "Venâncio Aires", "São Borja", "Cruz Alta", "Montenegro", "São Gabriel", "Carazinho", "Taquara", "Canguçu", "Parobé", "Santiago", "Quaraí"],
  
  "RO": ["Porto Velho", "Ji-Paraná", "Ariquemes", "Vilhena", "Cacoal", "Rolim de Moura", "Guajará-Mirim", "Jaru", "Ouro Preto do Oeste", "Machadinho d'Oeste", "Presidente Médici", "Espigão d'Oeste", "Colorado do Oeste", "Cerejeiras", "Pimenta Bueno", "Buritis", "São Miguel do Guaporé", "Alta Floresta d'Oeste", "Costa Marques", "São Francisco do Guaporé", "Candeias do Jamari", "Nova Brasilândia d'Oeste", "Cacaulândia", "Campo Novo de Rondônia", "Ministro Andreazza", "Alvorada d'Oeste", "Theobroma", "Mirante da Serra", "Nova Mamoré", "Monte Negro", "Governador Jorge Teixeira", "Vale do Anari", "Nova União", "Urupá", "São Felipe d'Oeste", "Seringueiras", "Teixeirópolis", "Vale do Paraíso", "Parecis", "Castanheiras"],
  
  "RR": ["Boa Vista", "Rorainópolis", "Caracaraí", "Alto Alegre", "Mucajaí", "São João da Baliza", "São Luiz", "Caroebe", "Iracema", "Amajari", "Normandia", "Pacaraima", "Uiramutã", "Cantá", "Bonfim"],
  
  "SC": ["Florianópolis", "Joinville", "Blumenau", "São José", "Criciúma", "Chapecó", "Itajaí", "Lages", "Jaraguá do Sul", "Palhoça", "Balneário Camboriú", "Biguaçu", "Tubarão", "São Bento do Sul", "Caçador", "Camboriú", "Navegantes", "Concórdia", "Rio do Sul", "Araranguá", "Gaspar", "Brusque", "Canoinhas", "São Francisco do Sul", "Itapema", "Mafra", "Videira", "Indaial", "Tijucas", "Araquari", "Imbituba", "Joaçaba", "Laguna", "Ibirama", "Içara", "Herval d'Oeste", "Porto Belo", "Timbó", "São Lourenço do Oeste", "Fraiburgo"],
  
  "SP": ["São Paulo", "Guarulhos", "Campinas", "São Bernardo do Campo", "São José dos Campos", "Santo André", "Ribeirão Preto", "Osasco", "Sorocaba", "Mauá", "São José do Rio Preto", "Mogi das Cruzes", "Diadema", "Jundiaí", "Carapicuíba", "Piracicaba", "Bauru", "São Vicente", "Franca", "Itaquaquecetuba", "Guarujá", "Taubaté", "Praia Grande", "Limeira", "Suzano", "Taboão da Serra", "Sumaré", "Barueri", "Embu das Artes", "São Carlos", "Marília", "Indaiatuba", "Cotia", "Americana", "Jacareí", "Araraquara", "Santos", "Hortolândia", "São Caetano do Sul"],
  
  "SE": ["Aracaju", "Nossa Senhora do Socorro", "Lagarto", "Itabaiana", "São Cristóvão", "Estância", "Tobias Barreto", "Simão Dias", "Propriá", "Glória", "Barra dos Coqueiros", "Laranjeiras", "Canindé de São Francisco", "Aquidabã", "Carmópolis", "Rosário do Catete", "Maruim", "Riachuelo", "Divina Pastora", "Indiaroba", "Santo Amaro das Brotas", "Boquim", "São Domingos", "Ribeirópolis", "Campo do Brito", "Porto da Folha", "Poço Redondo", "Cristinápolis", "Pedra Mole", "Umbaúba", "Arauá", "Neópolis", "Pacatuba", "Japaratuba", "General Maynard", "Santa Luzia do Itanhy", "São Francisco", "Pirambu", "Feira Nova", "Frei Paulo"],
  
  "TO": ["Palmas", "Araguaína", "Gurupi", "Porto Nacional", "Paraíso do Tocantins", "Colinas do Tocantins", "Guaraí", "Tocantinópolis", "Miracema do Tocantins", "Araguatins", "Dianópolis", "Taguatinga", "Pedro Afonso", "Xambioá", "Augustinópolis", "Colméia", "Arraias", "Miranorte", "Formoso do Araguaia", "Wanderlândia", "Babaçulândia", "Ananás", "Alvorada", "Axixá do Tocantins", "Goiatins", "Nova Olinda", "Filadélfia", "Araguacema", "Couto Magalhães", "Cristalândia", "Buriti do Tocantins", "São Miguel do Tocantins", "Peixe", "Natividade", "Campos Lindos", "Palmeirópolis", "Combinado", "Pequizeiro", "Ponte Alta do Tocantins", "São Félix do Tocantins"]
};

export const getCitiesByState = (stateCode: string): string[] => {
  return brazilianCities[stateCode] || [];
};