// Livros muito lidos no Brasil, para o chat "Livros da minha vida" reconhecer sem perguntar. Não são sugestões de leitura: aqui entra qualquer gênero.
// Uma autoria por linha: Nome|País|UF|títulos separados por ponto e vírgula. Para quem já está em livros.js, vale o país de lá.
const LIDOS={
'Da escola':`Machado de Assis|Brasil|RJ|Dom Casmurro;Memórias póstumas de Brás Cubas;Quincas Borba;O alienista;Helena;Esaú e Jacó;A mão e a luva
Clarice Lispector|Brasil|PE|A hora da estrela;Laços de família;Felicidade clandestina;Perto do coração selvagem;Água viva;A paixão segundo G.H.
Graciliano Ramos|Brasil|AL|Vidas secas;São Bernardo;Angústia;Memórias do cárcere
Jorge Amado|Brasil|BA|Capitães da areia;Gabriela, cravo e canela;Dona Flor e seus dois maridos;Mar morto;Tieta do Agreste;A morte e a morte de Quincas Berro d'Água;O gato malhado e a andorinha Sinhá
Rachel de Queiroz|Brasil|CE|O quinze;Memorial de Maria Moura
José de Alencar|Brasil|CE|Iracema;O guarani;Senhora;Lucíola;Til
Aluísio Azevedo|Brasil|MA|O cortiço;O mulato;Casa de pensão
Raul Pompeia|Brasil|RJ|O Ateneu
Lima Barreto|Brasil|RJ|Triste fim de Policarpo Quaresma;Clara dos Anjos
Euclides da Cunha|Brasil|RJ|Os sertões
Mário de Andrade|Brasil|SP|Macunaíma;Amar, verbo intransitivo
Oswald de Andrade|Brasil|SP|O rei da vela;Memórias sentimentais de João Miramar
João Guimarães Rosa|Brasil|MG|Grande sertão: veredas;Sagarana;Primeiras estórias;Manuelzão e Miguilim
Carlos Drummond de Andrade|Brasil|MG|A rosa do povo;Sentimento do mundo;Claro enigma
Cecília Meireles|Brasil|RJ|Ou isto ou aquilo;Romanceiro da Inconfidência
Manuel Bandeira|Brasil|PE|Estrela da vida inteira;Libertinagem
João Cabral de Melo Neto|Brasil|PE|Morte e vida severina
Ariano Suassuna|Brasil|PB|Auto da Compadecida;O santo e a porca;Romance d'A Pedra do Reino
Dias Gomes|Brasil|BA|O pagador de promessas;O bem-amado
Nelson Rodrigues|Brasil|RJ|Vestido de noiva;A vida como ela é
Lygia Fagundes Telles|Brasil|SP|As meninas;Ciranda de pedra;Venha ver o pôr do sol
Erico Verissimo|Brasil|RS|O tempo e o vento;Olhai os lírios do campo;Clarissa;Incidente em Antares;Um certo capitão Rodrigo
Joaquim Manuel de Macedo|Brasil|RJ|A moreninha
Bernardo Guimarães|Brasil|MG|A escrava Isaura
Manuel Antônio de Almeida|Brasil|RJ|Memórias de um sargento de milícias
Visconde de Taunay|Brasil|RJ|Inocência
Maria Firmina dos Reis|Brasil|MA|Úrsula
Castro Alves|Brasil|BA|O navio negreiro;Espumas flutuantes
Álvares de Azevedo|Brasil|SP|Noite na taverna;Lira dos vinte anos
José Lins do Rego|Brasil|PB|Menino de engenho;Fogo morto
Fernando Sabino|Brasil|MG|O encontro marcado;O grande mentecapto;O menino no espelho
Luis Fernando Verissimo|Brasil|RS|Comédias para se ler na escola;O analista de Bagé
Rubem Braga|Brasil|ES|200 crônicas escolhidas
Eça de Queirós|Portugal||O primo Basílio;O crime do padre Amaro;Os Maias;A cidade e as serras
Camilo Castelo Branco|Portugal||Amor de perdição
Gil Vicente|Portugal||Auto da barca do inferno
Luís de Camões|Portugal||Os Lusíadas
Fernando Pessoa|Portugal||Mensagem;Livro do desassossego
Mia Couto|Moçambique||Terra sonâmbula;O fio das missangas
Pepetela|Angola||Mayombe`,
'Infância e adolescência':`Antoine de Saint-Exupéry|França||O pequeno príncipe
José Mauro de Vasconcelos|Brasil|RJ|O meu pé de laranja lima
Monteiro Lobato|Brasil|SP|Reinações de Narizinho;Caçadas de Pedrinho;O Picapau Amarelo
Ziraldo|Brasil|MG|O menino maluquinho;Flicts
Ruth Rocha|Brasil|SP|Marcelo, marmelo, martelo;O reizinho mandão
Ana Maria Machado|Brasil|RJ|Bisa Bia, Bisa Bel;Menina bonita do laço de fita
Lygia Bojunga|Brasil|RS|A bolsa amarela;Os colegas
Pedro Bandeira|Brasil|SP|A droga da obediência;A marca de uma lágrima;O fantástico mistério de Feiurinha;Pântano de sangue
Marcos Rey|Brasil|SP|O mistério do cinco estrelas;O rapto do garoto de ouro
Maria José Dupré|Brasil|SP|A ilha perdida;Éramos seis;O cachorrinho Samba
Lúcia Machado de Almeida|Brasil|MG|O escaravelho do diabo;Aventuras de Xisto
João Carlos Marinho|Brasil|RJ|O gênio do crime
Thalita Rebouças|Brasil|RJ|Fala sério, mãe!
Paula Pimenta|Brasil|MG|Fazendo meu filme;Minha vida fora de série
J. K. Rowling|Reino Unido||Harry Potter e a pedra filosofal;Harry Potter e a câmara secreta;Harry Potter e o prisioneiro de Azkaban;Harry Potter e o cálice de fogo;Harry Potter e a ordem da fênix;Harry Potter e o enigma do príncipe;Harry Potter e as relíquias da morte
C. S. Lewis|Reino Unido||As crônicas de Nárnia;Cartas de um diabo a seu aprendiz
Roald Dahl|Reino Unido||A fantástica fábrica de chocolate;Matilda
Lewis Carroll|Reino Unido||Alice no País das Maravilhas;Alice através do espelho
J. M. Barrie|Reino Unido||Peter Pan
Frances Hodgson Burnett|Reino Unido||O jardim secreto;A princesinha
Rick Riordan|Estados Unidos||O ladrão de raios;Percy Jackson e os olimpianos
Stephenie Meyer|Estados Unidos||Crepúsculo;Lua nova;Eclipse;Amanhecer;A hospedeira
Suzanne Collins|Estados Unidos||Jogos vorazes;Em chamas;A esperança
John Green|Estados Unidos||A culpa é das estrelas;Quem é você, Alasca?;Cidades de papel
Veronica Roth|Estados Unidos||Divergente
Meg Cabot|Estados Unidos||O diário da princesa
R. J. Palacio|Estados Unidos||Extraordinário
Jeff Kinney|Estados Unidos||Diário de um banana
Stephen Chbosky|Estados Unidos||As vantagens de ser invisível
Eleanor H. Porter|Estados Unidos||Pollyanna;Pollyanna moça
Louisa May Alcott|Estados Unidos||Mulherzinhas
L. Frank Baum|Estados Unidos||O mágico de Oz
Mark Twain|Estados Unidos||As aventuras de Tom Sawyer;As aventuras de Huckleberry Finn
Lucy Maud Montgomery|Canadá||Anne de Green Gables
Johanna Spyri|Suíça||Heidi
Astrid Lindgren|Suécia||Píppi Meialonga
Hans Christian Andersen|Dinamarca||O patinho feio;A pequena sereia
Irmãos Grimm|Alemanha||Contos de Grimm
Michael Ende|Alemanha||A história sem fim;Momo e o senhor do tempo
Cornelia Funke|Alemanha||Coração de tinta
Jostein Gaarder|Noruega||O mundo de Sofia;A garota das laranjas;O dia do curinga
Carlo Collodi|Itália||Pinóquio
Júlio Verne|França||Vinte mil léguas submarinas;Viagem ao centro da Terra;A volta ao mundo em 80 dias
Anne Frank|Países Baixos||O diário de Anne Frank`,
'Clássicos do mundo':`George Orwell|Reino Unido||1984;A revolução dos bichos
Aldous Huxley|Reino Unido||Admirável mundo novo
Jane Austen|Reino Unido||Orgulho e preconceito;Razão e sensibilidade;Persuasão;Emma
Emily Brontë|Reino Unido||O morro dos ventos uivantes
Charlotte Brontë|Reino Unido||Jane Eyre
Mary Shelley|Reino Unido||Frankenstein
William Shakespeare|Reino Unido||Romeu e Julieta;Hamlet;Macbeth;Sonho de uma noite de verão;Otelo
Charles Dickens|Reino Unido||Oliver Twist;Um conto de Natal;Grandes esperanças
Virginia Woolf|Reino Unido||Mrs. Dalloway;Orlando;Um teto todo seu;Ao farol
Arthur Conan Doyle|Reino Unido||As aventuras de Sherlock Holmes;Um estudo em vermelho;O cão dos Baskerville
Agatha Christie|Reino Unido||E não sobrou nenhum;Assassinato no Expresso do Oriente;Morte no Nilo;O assassinato de Roger Ackroyd
Robert Louis Stevenson|Reino Unido||O médico e o monstro;A ilha do tesouro
Daniel Defoe|Reino Unido||Robinson Crusoé
J. R. R. Tolkien|Reino Unido||O hobbit;O senhor dos anéis;O Silmarillion
Oscar Wilde|Irlanda||O retrato de Dorian Gray
Bram Stoker|Irlanda||Drácula
Jonathan Swift|Irlanda||As viagens de Gulliver
Victor Hugo|França||Os miseráveis;O corcunda de Notre-Dame
Gustave Flaubert|França||Madame Bovary
Alexandre Dumas|França||O conde de Monte Cristo;Os três mosqueteiros
Albert Camus|França||O estrangeiro;A peste
Voltaire|França||Cândido
Simone de Beauvoir|França||O segundo sexo
Fiódor Dostoiévski|Rússia||Crime e castigo;Os irmãos Karamázov;Noites brancas;O idiota
Liev Tolstói|Rússia||Anna Kariênina;Guerra e paz;A morte de Ivan Ilitch
Vladimir Nabokov|Rússia||Lolita
Franz Kafka|República Tcheca||A metamorfose;O processo;Carta ao pai
Milan Kundera|República Tcheca||A insustentável leveza do ser
Miguel de Cervantes|Espanha||Dom Quixote
Federico García Lorca|Espanha||Bodas de sangue
Dante Alighieri|Itália||A divina comédia
Umberto Eco|Itália||O nome da rosa
Italo Calvino|Itália||As cidades invisíveis;O barão nas árvores;O visconde partido ao meio
Homero|Grécia||Odisseia;Ilíada
Sófocles|Grécia||Édipo rei;Antígona
Johann Wolfgang von Goethe|Alemanha||Os sofrimentos do jovem Werther;Fausto
Hermann Hesse|Alemanha||Sidarta;Demian;O lobo da estepe
Erich Maria Remarque|Alemanha||Nada de novo no front
Friedrich Nietzsche|Alemanha||Assim falou Zaratustra
Harper Lee|Estados Unidos||O sol é para todos
J. D. Salinger|Estados Unidos||O apanhador no campo de centeio
F. Scott Fitzgerald|Estados Unidos||O grande Gatsby
Ernest Hemingway|Estados Unidos||O velho e o mar;Por quem os sinos dobram
Ray Bradbury|Estados Unidos||Fahrenheit 451
John Steinbeck|Estados Unidos||Ratos e homens;As vinhas da ira
Sylvia Plath|Estados Unidos||A redoma de vidro
Edgar Allan Poe|Estados Unidos||O gato preto;Histórias extraordinárias
Herman Melville|Estados Unidos||Moby Dick
Toni Morrison|Estados Unidos||Amada;O olho mais azul
Gabriel García Márquez|Colômbia||Cem anos de solidão;O amor nos tempos do cólera;Crônica de uma morte anunciada;Memória de minhas putas tristes
Jorge Luis Borges|Argentina||Ficções;O Aleph
Julio Cortázar|Argentina||O jogo da amarelinha;Bestiário
Mario Vargas Llosa|Peru||Travessuras da menina má;A cidade e os cachorros
Pablo Neruda|Chile||Vinte poemas de amor e uma canção desesperada
José Saramago|Portugal||Ensaio sobre a cegueira;As intermitências da morte;O evangelho segundo Jesus Cristo;Memorial do convento
Kahlil Gibran|Líbano||O profeta
Sun Tzu|China||A arte da guerra`,
'Mais recentes':`Itamar Vieira Junior|Brasil|BA|Torto arado;Salvar o fogo
Conceição Evaristo|Brasil|MG|Olhos d'água;Ponciá Vicêncio;Becos da memória
Carolina Maria de Jesus|Brasil|MG|Quarto de despejo
Jeferson Tenório|Brasil|RS|O avesso da pele
Carla Madeira|Brasil|MG|Tudo é rio;Véspera;A natureza da mordida
Paulo Coelho|Brasil|RJ|O alquimista;Brida;Veronika decide morrer;Onze minutos
Raphael Montes|Brasil|RJ|Dias perfeitos;Jantar secreto;Suicidas
Djamila Ribeiro|Brasil|SP|Pequeno manual antirracista;Lugar de fala
Ailton Krenak|Brasil|MG|Ideias para adiar o fim do mundo
Paulo Freire|Brasil|PE|Pedagogia do oprimido;Pedagogia da autonomia
Paulo Lins|Brasil|RJ|Cidade de Deus
João Ubaldo Ribeiro|Brasil|BA|Viva o povo brasileiro;Sargento Getúlio
Milton Hatoum|Brasil|AM|Dois irmãos;Relato de um certo Oriente
Ana Maria Gonçalves|Brasil|MG|Um defeito de cor
Caio Fernando Abreu|Brasil|RS|Morangos mofados
Paulo Leminski|Brasil|PR|Toda poesia
Augusto Cury|Brasil|SP|O vendedor de sonhos;Ansiedade
Letícia Wierzchowski|Brasil|RS|A casa das sete mulheres
Socorro Acioli|Brasil|CE|A cabeça do santo;Oração para desaparecer
Aline Bei|Brasil|SP|O peso do pássaro morto
Markus Zusak|Austrália||A menina que roubava livros
Khaled Hosseini|Afeganistão||O caçador de pipas;A cidade do sol;O silêncio das montanhas
John Boyne|Irlanda||O menino do pijama listrado
Marian Keyes|Irlanda||Melancia;Férias!
Sally Rooney|Irlanda||Pessoas normais;Conversas entre amigos
Jojo Moyes|Reino Unido||Como eu era antes de você
Kazuo Ishiguro|Reino Unido||Não me abandone jamais;Os vestígios do dia
Dan Brown|Estados Unidos||O código Da Vinci;Anjos e demônios
Stephen King|Estados Unidos||O iluminado;It: a coisa;Carrie;Misery;O cemitério
George R. R. Martin|Estados Unidos||A guerra dos tronos
Nicholas Sparks|Estados Unidos||Diário de uma paixão;Querido John;Um amor para recordar
Colleen Hoover|Estados Unidos||É assim que acaba;Verity;É assim que começa
Taylor Jenkins Reid|Estados Unidos||Os sete maridos de Evelyn Hugo;Daisy Jones and The Six
E. Lockhart|Estados Unidos||Mentirosos
Sue Monk Kidd|Estados Unidos||A vida secreta das abelhas
Madeline Miller|Estados Unidos||A canção de Aquiles;Circe
Alice Walker|Estados Unidos||A cor púrpura
Octavia E. Butler|Estados Unidos||Kindred: laços de sangue;A parábola do semeador
Mitch Albom|Estados Unidos||A última grande lição;As cinco pessoas que você encontra no céu
Elizabeth Gilbert|Estados Unidos||Comer, rezar, amar
Clarissa Pinkola Estés|Estados Unidos||Mulheres que correm com os lobos
bell hooks|Estados Unidos||Tudo sobre o amor;Ensinando a transgredir
Rupi Kaur|Canadá||Outros jeitos de usar a boca;O que o sol faz com as flores
Margaret Atwood|Canadá||O conto da aia;Vulgo Grace
Yann Martel|Canadá||As aventuras de Pi
Chimamanda Ngozi Adichie|Nigéria||Americanah;Hibisco roxo;Meio sol amarelo;Sejamos todos feministas
Chinua Achebe|Nigéria||O mundo se despedaça
Scholastique Mukasonga|Ruanda||A mulher de pés descalços;Nossa Senhora do Nilo
Trevor Noah|África do Sul||Nascido do crime
Han Kang|Coreia do Sul||A vegetariana;Atos humanos
Haruki Murakami|Japão||Norwegian Wood;Kafka à beira-mar;1Q84
Marjane Satrapi|Irã||Persépolis
Malala Yousafzai|Paquistão||Eu sou Malala
Yuval Noah Harari|Israel||Sapiens;Homo Deus;21 lições para o século 21
Isabel Allende|Chile||A casa dos espíritos;Eva Luna;Paula
Eduardo Galeano|Uruguai||As veias abertas da América Latina;O livro dos abraços
Laura Esquivel|México||Como água para chocolate
Mariana Enriquez|Argentina||As coisas que perdemos no fogo
Elena Ferrante|Itália||A amiga genial;A filha perdida;Dias de abandono
Annie Ernaux|França||O acontecimento;Os anos;O lugar
Muriel Barbery|França||A elegância do ouriço
Carlos Ruiz Zafón|Espanha||A sombra do vento;Marina
Stieg Larsson|Suécia||Os homens que não amavam as mulheres
Fredrik Backman|Suécia||Um homem chamado Ove
Svetlana Aleksiévitch|Bielorrússia||Vozes de Tchernóbil;A guerra não tem rosto de mulher
Viktor Frankl|Áustria||Em busca de sentido`};
const MULHERES=new Set("Clarice Lispector;Rachel de Queiroz;Cecília Meireles;Lygia Fagundes Telles;Maria Firmina dos Reis;Ruth Rocha;Ana Maria Machado;Lygia Bojunga;Maria José Dupré;Lúcia Machado de Almeida;Thalita Rebouças;Paula Pimenta;J. K. Rowling;Frances Hodgson Burnett;Stephenie Meyer;Suzanne Collins;Veronica Roth;Meg Cabot;R. J. Palacio;Eleanor H. Porter;Louisa May Alcott;Lucy Maud Montgomery;Johanna Spyri;Astrid Lindgren;Cornelia Funke;Anne Frank;Jane Austen;Emily Brontë;Charlotte Brontë;Mary Shelley;Virginia Woolf;Agatha Christie;Simone de Beauvoir;Harper Lee;Sylvia Plath;Toni Morrison;Conceição Evaristo;Carolina Maria de Jesus;Carla Madeira;Djamila Ribeiro;Ana Maria Gonçalves;Letícia Wierzchowski;Socorro Acioli;Aline Bei;Marian Keyes;Sally Rooney;Jojo Moyes;Colleen Hoover;Taylor Jenkins Reid;E. Lockhart;Sue Monk Kidd;Madeline Miller;Alice Walker;Octavia E. Butler;Elizabeth Gilbert;Clarissa Pinkola Estés;bell hooks;Rupi Kaur;Margaret Atwood;Chimamanda Ngozi Adichie;Scholastique Mukasonga;Han Kang;Marjane Satrapi;Malala Yousafzai;Isabel Allende;Laura Esquivel;Mariana Enriquez;Elena Ferrante;Annie Ernaux;Muriel Barbery;Svetlana Aleksiévitch".split(';'));
