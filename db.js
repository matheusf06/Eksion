// db.js
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Erro ao abrir o banco de dados', err.message);
  } else {
    console.log('Conectado ao banco de dados SQLite');
  }
});

db.serialize(() => {
  // 1. Tabela de posts
  db.run(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      corpo TEXT NOT NULL,
      status TEXT DEFAULT 'published',
      imageUrl TEXT,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      views INTEGER DEFAULT 0,
      category TEXT
    )
  `);

  // Adiciona colunas se não existirem (sem recriar a tabela)
  const addColumn = (column, type) => {
    db.run(`ALTER TABLE posts ADD COLUMN ${column} ${type}`, (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        console.error(`Erro ao adicionar coluna '${column}':`, err.message);
      }
    });
  };
  addColumn('views', 'INTEGER DEFAULT 0');
  addColumn('category', 'TEXT');

  // 2. Outras tabelas (users, settings)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      displayName TEXT,
      email TEXT,
      bio TEXT,
      profilePictureUrl TEXT
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `);

  // Insere dados iniciais de usuário e configurações
  const insertUser =
    'INSERT OR IGNORE INTO users (id, username, password, displayName, email) VALUES (?, ?, ?, ?, ?)';
  db.run(insertUser, [
    1,
    'admin',
    '1234',
    'Administrador',
    'admin@exemplo.com',
  ]);
  const insertSetting =
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)';
  db.run(insertSetting, ['siteTitle', 'Meu Blog Incrível']);
  db.run(insertSetting, ['siteTagline', 'Um blog sobre tecnologia e inovação']);
  db.run(insertSetting, ['postsPerPage', '6']);

  console.log('Tabelas "posts", "users" e "settings" garantidas.');

  // --- NOVO: SCRIPT PARA POPULAR POSTS DE TESTE ---
  // Verifica se a tabela de posts está vazia antes de popular
  db.get('SELECT COUNT(id) as count FROM posts', (err, row) => {
    if (err) {
      console.error('Erro ao contar posts:', err.message);
      return;
    }

    // Só insere se não houver nenhum post
    if (row.count === 0) {
      console.log('Tabela de posts vazia. Populando com dados de teste...');
      populatePosts();
    } else {
      console.log('Tabela de posts já contém dados. Nenhuma ação necessária.');
    }
  });
});

// Função para inserir os posts
function populatePosts() {
  const posts = [
    {
      titulo: 'Desvendando o 5G: A Revolução da Conectividade',
      corpo:
        '<p>A tecnologia 5G promete transformar não apenas como nos comunicamos, mas também setores inteiros da indústria, desde carros autônomos até a telemedicina. <strong>Neste artigo, exploramos o que é o 5G</strong>, suas vantagens e os desafios para sua implementação no Brasil.</p><ul><li>Velocidades ultra-rápidas</li><li>Baixíssima latência</li><li>Maior capacidade de dispositivos conectados</li></ul>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=1',
      views: 1250,
      category: 'Tecnologia',
    },
    {
      titulo: 'As Praias Secretas do Nordeste Brasileiro',
      corpo:
        '<p>Cansado dos destinos tradicionais? Descubra paraísos escondidos no litoral nordestino que oferecem tranquilidade, águas cristalinas e uma experiência autêntica. De Jericoacoara a Maragogi, preparamos um roteiro inesquecível para suas próximas férias.</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=2',
      views: 873,
      category: 'Viagens',
    },
    {
      titulo: 'Receita Fácil de Moqueca Baiana',
      corpo:
        '<p>Aprenda a fazer uma autêntica moqueca baiana para surpreender sua família e amigos. Um prato cheio de sabor, com dendê, leite de coco e pimentões coloridos. <strong>O segredo está no tempero!</strong></p><p>Siga o passo a passo e bom apetite!</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=3',
      views: 2140,
      category: 'Culinária',
    },
    {
      titulo: 'Inteligência Artificial em 2025: O Que Esperar?',
      corpo:
        '<p>A IA continua a evoluir em um ritmo acelerado. Analisamos as principais tendências para os próximos anos, incluindo IA generativa, ética e o impacto no mercado de trabalho. Prepare-se para o futuro.</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=4',
      views: 980,
      category: 'Tecnologia',
    },
    {
      titulo: '5 Hábitos para uma Manhã Mais Produtiva',
      corpo:
        '<p>Comece seu dia com o pé direito! Implementar pequenos hábitos matinais pode transformar sua produtividade e bem-estar. Desde a meditação até o planejamento do dia, veja nossas dicas práticas.</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=5',
      views: 1532,
      category: 'Desenvolvimento Pessoal',
    },
    {
      titulo: 'Review do Novo QuantumBook X (Rascunho)',
      corpo:
        '<p>Testando o novo notebook... desempenho parece promissor, mas a bateria precisa de mais testes.</p>',
      status: 'draft',
      imageUrl: 'https://picsum.photos/800/400?random=6',
      views: 0,
      category: 'Tecnologia',
    },
    {
      titulo: 'Mochilão pela Patagônia: Um Guia Completo',
      corpo:
        '<p>Planejando uma aventura pelo fim do mundo? Nosso guia cobre tudo: melhores épocas para visitar, roteiros de trekking, o que levar na mala e dicas para economizar. Torres del Paine e El Chaltén esperam por você!</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=7',
      views: 765,
      category: 'Viagens',
    },
    {
      titulo: 'O Guia Definitivo do Café Especial',
      corpo:
        '<p>Do grão à xícara, mergulhe no universo dos cafés especiais. Entenda as diferenças entre Arábica e Robusta, os métodos de extração (V60, Aeropress) e como apreciar melhor cada nota de sabor.</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=8',
      views: 1120,
      category: 'Culinária',
    },
    {
      titulo: 'Segurança Digital: Como Proteger Seus Dados Pessoais',
      corpo:
        '<p>Em um mundo conectado, proteger sua privacidade é fundamental. Aprenda a criar senhas fortes, ativar a autenticação de dois fatores e identificar tentativas de phishing.</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=9',
      views: 450,
      category: 'Tecnologia',
    },
    {
      titulo: 'Como Superar a Procrastinação (Ideias)',
      corpo:
        '<p>Rascunho sobre técnicas para vencer a procrastinação. Falar sobre a técnica Pomodoro, a regra dos 2 minutos...</p>',
      status: 'draft',
      imageUrl: '',
      views: 0,
      category: 'Desenvolvimento Pessoal',
    },
    {
      titulo: 'Explorando as Maravilhas do Jalapão',
      corpo:
        '<p>Fervedouros, dunas douradas e cachoeiras de água cristalina. O Jalapão, no coração do Brasil, é um destino de ecoturismo único. Veja nosso roteiro de 5 dias por essa joia do Tocantins.</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=11',
      views: 650,
      category: 'Viagens',
    },
    {
      titulo: 'JavaScript Moderno: Novidades do ES2025',
      corpo:
        '<p>Para os desenvolvedores de plantão: fique por dentro das novas features que estão chegando no JavaScript. Do Pattern Matching ao novo método `Array.prototype.unique()`, veja o que vem por aí.</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=12',
      views: 1800,
      category: 'Tecnologia',
    },
    {
      titulo: 'Pão de Fermentação Natural em Casa',
      corpo:
        '<p>Fazer seu próprio pão de fermentação natural é mais fácil do que parece. Acompanhe nosso guia completo, desde a criação do seu levain (fermento) até a fornada perfeita, com casca crocante e miolo macio.</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=13',
      views: 998,
      category: 'Culinária',
    },
    {
      titulo: 'A Arte de Dar e Receber Feedback',
      corpo:
        '<p>Feedback é uma ferramenta poderosa para o crescimento pessoal e profissional. Aprenda a estruturar um feedback construtivo e a receber críticas de forma aberta e positiva.</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=14',
      views: 320,
      category: 'Desenvolvimento Pessoal',
    },
    {
      titulo: 'O Futuro do Armazenamento em Nuvem',
      corpo:
        '<p>Com a explosão de dados, como guardaremos tudo de forma segura e acessível? Este artigo discute o futuro da tecnologia de cloud storage, incluindo armazenamento descentralizado e novas arquiteturas de dados.</p>',
      status: 'published',
      imageUrl: 'https://picsum.photos/800/400?random=15',
      views: 150,
      category: 'Tecnologia',
    },
  ];

  const stmt = db.prepare(
    'INSERT INTO posts (titulo, corpo, status, imageUrl, views, category) VALUES (?, ?, ?, ?, ?, ?)'
  );

  posts.forEach((post) => {
    stmt.run(
      post.titulo,
      post.corpo,
      post.status,
      post.imageUrl,
      post.views,
      post.category,
      (err) => {
        if (err)
          console.error('Erro ao inserir post:', post.titulo, err.message);
      }
    );
  });

  stmt.finalize((err) => {
    if (!err)
      console.log('Todos os 15 posts de teste foram inseridos com sucesso!');
  });
}

module.exports = db;
