# 🦖 DinoSQL — Laboratório Paleontológico Phygital & Ensino de Banco de Dados

> **Projeto de Conclusão de Curso (TCC)**  
> **Conceito:** Uma experiência *phygital* (física + digital) lúdica e imersiva onde crianças escavam fósseis reais impressos em 3D, utilizam um smartphone como scanner NFC sem fio e trazem dinossauros à vida em um telão interativo utilizando blocos de lógica relacional baseados em **SQL** (`SELECT`, `JOIN`, `WHERE`).

---

## 🧭 Sumário Executivo

1. [Visão Geral & Proposta de Valor](#-visão-geral--proposta-de-valor)
2. [Direção de Arte & Layout da Interface](#-direção-de-arte--layout-da-interface)
3. [Os 5 Dinossauros & Matriz de Fósseis (15 Peças)](#-os-5-dinossauros--matriz-de-fósseis-15-peças)
4. [Jornada do Usuário & Fluxo de Telas](#-jornada-do-usuário--fluxo-de-telas)
5. [Mapeamento Pedagógico: Da Brincadeira ao SQL Real](#-mapeamento-pedagógico-da-brincadeira-ao-sql-real)
6. [Arquitetura Técnica do Sistema](#-arquitetura-técnica-do-sistema)
7. [Modelagem do Banco de Dados (Supabase)](#-modelagem-do-banco-de-dados-supabase)
8. [Especificação Física & Hardware (Impressão 3D e NFC)](#-especificação-física--hardware-impressão-3d-e-nfc)
9. [Guia de Apresentação para a Banca (O "Fator Uau")](#-guia-de-apresentação-para-a-banca-o-fator-uau)

---

## 🦕 Visão Geral & Proposta de Valor

O **DinoSQL** resolve uma das maiores dores do ensino de tecnologia: **a abstração excessiva do modelo relacional de bancos de dados**. 

Para crianças de todas as idades, pais e avaliadores acadêmicos, a plataforma transforma tabelas, chaves primárias/estrangeiras e junções (`JOINs`) em uma aventura palpável de paleontologia:
- **Para a Criança:** Um jogo mágico de escavação, montagem e descoberta com dinossauros expressivos e carismáticos.
- **Para os Pais e Irmãos:** Uma demonstração prática de lógica, ciência e computação sem telas passivas ou mecânicas viciantes.
- **Para a Banca Examinadora:** Uma aplicação completa com **arquitetura distribuída em tempo real**, **IoT sem fio (Web NFC)**, **computação gráfica 3D** e **educação em banco de dados**.

---

## 🎨 Direção de Arte & Layout da Interface

A identidade do DinoSQL combina o calor emotivo da animação clássica infantil com a ergonomia consagrada das ferramentas de programação visual.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ BARRA SUPERIOR: [DinoSQL Logo]  |  Paleontólogo: [ Nome ]  |  [Modo Hacker]  [Sair 🔄] │
├───────────────────┬───────────────────────────────────┬────────────────────────────────┤
│ PALETA DE BLOCOS  │ ÁREA DE MONTAGEM (WORKSPACE)      │ PALCO VIVO (STAGE 3D)          │
│ (Categorias)      │                                   │                                │
│                   │  ┌─────────────────────────────┐  │   [ Modelo 3D Interativo ]     │
│ 🟣 Buscar (SELECT)│  │ BUSCAR FÓSSEIS DE [🦕 SPINO] │  │     (Gira, Ruge, Animação)     │
│ 🔵 Juntar (JOIN)  │  └──────────────┬──────────────┘  │                                │
│ 🟠 Onde (WHERE)   │                 │                 ├────────────────────────────────┤
│ 🟢 Dinossauros    │  ┌──────────────┴──────────────┐  │ INVENTÁRIO / MOCHILA DE FÓSSEIS│
│                   │  │ JUNTAR [CRÂNIO] COM [CORPO] │  │ (Estilo Sprites do Scratch)    │
│                   │  │        COM [CAUDA]          │  │                                │
│                   │  └─────────────────────────────┘  │  [🦴 Crânio]  [🦴 Corpo]  [🔒 Cauda]│
│                   │                                   │  (Desbloqueados / Silhuetas)   │
│                   │   [ ▶ EXECUTAR RECONSTRUÇÃO ]     │                                │
└───────────────────┴───────────────────────────────────┴────────────────────────────────┘
```

### 1. Estilo Visual (Inspirado em *Em Busca do Vale Encantado*)
* **Atmosfera:** Pré-história calorosa, acolhedora e vibrante. Tons de verde esmeralda, terra fértil, céu azul pastel e rochas douradas.
* **Personagens:** Dinossauros estilizados em 2D/3D com feições amigáveis, olhos expressivos e cores distintas para fácil identificação imediata pelas crianças.
* **Tipografia:** Arredondada, lúdica e de alta legibilidade (ex: *Fredoka*, *Nunito* ou *Poetsen One*).
* **Feedback Sonoro:** Cliques táteis de madeira/pedra ao conectar blocos, rugidos bem-humorados e fanfarras de vitória ao completar a reconstrução.

### 2. Ergonomia Inspirada no Scratch 3.0
* **Barra de Navegação Superior:** Identificação do pequeno paleontólogo conectado, alternador do "Modo Hacker" e botão de reset rápido de sessão.
* **Coluna Esquerda (Paleta de Blocos):** Categorias com cores contrastantes:
  * 🟣 **Buscar (`SELECT`):** Blocos de consulta e recuperação de dados.
  * 🔵 **Juntar (`JOIN`):** Blocos conectores de peças anatômicas.
  * 🟠 **Onde (`WHERE`):** Filtros opcionais (ex: "Apenas fósseis do período Cretáceo").
  * 🟢 **Dinossauros:** Seletores com avatares dos dinos disponíveis.
* **Área Central (Workspace Magnético):** Canvas infinito baseado no **Google Blockly** com encaixes magnéticos que impedem erros de sintaxe.
* **Painel Direito Superior (O Palco 3D):** Viewport WebGL (Three.js) onde o dinossauro é montado e ganha vida ao rodar a query.
* **Painel Direito Inferior (Mochila de Fósseis):** Grade com slots de inventário das peças escaneadas (peças ativas iluminadas em dourado vs. silhuetas cinzentas bloqueadas).

---

## 🦖 Os 5 Dinossauros & Matriz de Fósseis (15 Peças)

Cada dinossauro é dividido em **3 peças anatômicas fundamentais**. Cada peça física possui uma tag NFC com código único:

| # | Dinossauro | Dieta / Habitat | Peça 1: Crânio | Peça 2: Corpo & Patas | Peça 3: Cauda |
|---|---|---|---|---|---|
| **1** | **Triceratops** *(Trike)* | Herbívoro Terrestre | `TRIC_CRANIO` *(Chifres e gola)* | `TRIC_CORPO` *(Patas robustas)* | `TRIC_CAUDA` *(Cauda curta)* |
| **2** | **Spinossauro** *(Spino)* | Piscívoro / Semi-aquático | `SPIN_CRANIO` *(Focinho de crocodilo)* | `SPIN_CORPO` *(Vela dorsal icônica)* | `SPIN_CAUDA` *(Cauda em forma de remo)* |
| **3** | **Pterodátilo** *(Ptero)* | Carnívoro Voador | `PTER_CRANIO` *(Crista aerodinâmica)* | `PTER_CORPO` *(Garras e torso leve)* | `PTER_CAUDA` *(Asas membranosas)* |
| **4** | **Mosassauro** *(Mosa)* | Carnívoro Marinho | `MOSA_CRANIO` *(Mandíbula dupla)* | `MOSA_CORPO` *(Nadadeiras peitorais)* | `MOSA_CAUDA` *(Cauda propulsora hidrodinâmica)* |
| **5** | **Brontossauro** *(Bronto)* | Herbívoro Gigante | `BRON_CRANIO` *(Cabeça arredondada)* | `BRON_CORPO` *(Pescoço longo e torso)* | `BRON_CAUDA` *(Cauda chicote comprida)* |

---

## 🕹️ Jornada do Usuário & Fluxo de Telas

```mermaid
flowchart TD
    A[Tela Inicial: Identificação] -->|Criança digita nome| B[Geração da Sessão no Supabase]
    B --> C[Tela Principal: Scratch Studio]
    C -->|Abre celular / Escaneia QR| D[Celular conectado como Scanner]
    
    subgraph Ciclo de Escavação & Consulta
        D -->|Aproxima do fóssil 3D| E[NFC lido pelo Celular]
        E -->|Web NFC / HTTP Push| F[Supabase Realtime atualiza inventário]
        F -->|Atualiza na hora| C
        C -->|Arrasta bloco SELECT + JOIN| G[Montagem no Blockly]
        G -->|Clica em Executar Reconstrução| H{As 3 peças são do mesmo Dino?}
        H -->|Sim| I[🎉 Efeito 3D: Dino ganha vida + Som + Ficha]
        H -->|Não / Faltam peças| J[⚠️ Mensagem amigável da IA Guia]
    end
    
    C -->|Botão Sair / Próximo Paleontólogo| K[Reset de Sessão: Todos desbloqueado = false]
    K --> A
```

### Passo 1: Tela de Boas-Vindas (Login da Criança)
- Tela limpa com ilustração vibrante do Vale dos Dinossauros.
- Campo amigável: *"Qual é o seu nome, pequeno(a) paleontólogo(a)?"*.
- Botão grande e colorido: **"Iniciar Expedição!"**.
- Ao clicar, o Supabase inicia ou recupera a sessão ativa do estande.

### Passo 2: O Estúdio de Paleontologia (Interface Principal)
- A tela abre com os 5 dinossauros com status `bloqueado` no painel lateral.
- Um QR Code no topo permite conectar o smartphone como scanner remoto daquela sessão.

### Passo 3: Escaneamento com o Smartphone
- A criança pega uma peça fóssil física impressa em 3D.
- Encosta a traseira do celular na peça:
  - O celular **vibra** e emite um bipe de sucesso.
  - O telão instantaneamente projeta uma animação de partícula dourada caindo na **Mochila de Fósseis**, desbloqueando o ícone correspondente.

### Passo 4: Construção da Query Visual (Blockly)
- A criança conecta os blocos na área de trabalho:
  1. Bloco `BUSCAR FÓSSEIS DE` $\rightarrow$ seleciona `[Mosassauro]`.
  2. Bloco `JUNTAR` $\rightarrow$ encaixa os slots `[Crânio]`, `[Corpo]` e `[Cauda]`.
- Ao clicar no botão **"Executar Reconstrução"**:
  - Se todas as 3 peças forem encontradas: as partes flutuam no Palco 3D, encaixam-se com efeito de faíscas mágicas e o dinossauro ruge!
  - Se faltar alguma peça: uma mensagem carinhosa surge: *"Quase lá! Você já tem o Crânio e o Corpo do Mosassauro, mas a Cauda ainda está soterrada na areia!"*.

### Passo 5: O Botão "Sair / Próximo Paleontólogo" (Reset)
- Localizado no canto superior direito com confirmação simples para evitar toques acidentais.
- Ao clicar, uma rotina no Supabase reseta instantaneamente todos os fósseis daquela sessão para `desbloqueado = false`.
- A interface limpa o workspace do Scratch e retorna para a Tela de Boas-Vindas para a próxima criança da fila.

---

## 🧠 Mapeamento Pedagógico: Da Brincadeira ao SQL Real

Para encantar a banca e demonstrar domínio formal de Engenharia de Software e Banco de Dados, o sistema conta com a chave alternadora **"Modo Hacker"**, que traduz a lógica dos blocos para comandos SQL ANSI padronizados:

```sql
-- Exemplo do código gerado pelo botão "Modo Hacker" ao juntar o Spinossauro:
SELECT 
    f1.nome_parte AS cranio,
    f2.nome_parte AS corpo,
    f3.nome_parte AS cauda,
    d.nome_popular,
    d.periodo_geologico
FROM inventario_fossil f1
JOIN inventario_fossil f2 ON f1.dino_id = f2.dino_id
JOIN inventario_fossil f3 ON f1.dino_id = f3.dino_id
JOIN dinossauros d ON d.id = f1.dino_id
WHERE d.codigo = 'SPIN'
  AND f1.tipo_parte = 'CRANIO' AND f1.desbloqueado = TRUE
  AND f2.tipo_parte = 'CORPO'  AND f2.desbloqueado = TRUE
  AND f3.tipo_parte = 'CAUDA'  AND f3.desbloqueado = TRUE;
```

| Elemento no Bloco Visual | Equivalente em SQL | Conceito Teórico de Banco de Dados |
|---|---|---|
| Encostar a peça no celular | `UPDATE inventario SET desbloqueado = TRUE...` | **Atualização Atômica de Estado** |
| Selecionar o dino no bloco | `SELECT ... WHERE dino = 'TRIC'` | **Projeção e Seleção Algébrica ($\sigma, \pi$)** |
| Encaixar peças anatômicas | `JOIN inventario f2 ON f1.dino_id = f2.dino_id` | **Junção Relacional por Chave Estrangeira** |
| Botão "Executar" | Execução da Query com `COUNT(*) = 3` | **Validação de Integridade e Restrição de Cardinalidade** |
| Botão "Sair / Próximo" | `UPDATE inventario SET desbloqueado = FALSE` | **Reset de Transação / Limpeza de Sessão** |

---

## 🏗️ Arquitetura Técnica do Sistema

```
┌─────────────────────────────────┐           ┌──────────────────────────────────┐
│      SMARTPHONE DO VISITANTE    │           │         TELÃO DO ESTANDE         │
│     (Scanner Web sem Instalação)│           │     (Next.js + Blockly + 3D)     │
│                                 │           │                                  │
│  • Web NFC API / Leitor URL     │           │  • Workspace Google Blockly      │
│  • Haptic Feedback (Vibração)   │           │  • Canvas Three.js / R3F (3D)    │
│  • Interface Minimalista Mobile │           │  • Web Audio API (Trilha e Rugido)│
└────────────────┬────────────────┘           └────────────────▲─────────────────┘
                 │                                             │
                 │ POST /api/scan {tag_uid}                    │ Escuta Realtime (WebSocket)
                 ▼                                             │
      ┌────────────────────────────────────────────────────────┴─────────────────┐
      │                        SUPABASE CLOUD / LOCAL                            │
      │                                                                          │
      │  • PostgreSQL Relacional com Row-Level Security (RLS)                   │
      │  • Supabase Realtime Channels (Broadcast de baixa latência < 30ms)        │
      │  • Edge Functions / RPC (Stored Procedures para reset de sessão)        │
      └──────────────────────────────────────────────────────────────────────────┘
```

### Tecnologias Utilizadas
* **Frontend Web:** Next.js 14+ (App Router) com React e TypeScript.
* **Estilização:** Tailwind CSS + Radix UI / Lucide Icons.
* **Linguagem de Blocos:** **Google Blockly** com gerador de código customizado para SQL e temas infantis com cantos arredondados.
* **Renderização 3D:** **Three.js** ou **React Three Fiber (@react-three/fiber)** com suporte a arquivos `.glb` otimizados e shaders de iluminação cartunesca (*toon shading*).
* **Banco de Dados & Realtime:** **Supabase** (PostgreSQL + canais `postgres_changes`).
* **Hardware de Campo:** Smartphone convencional com NFC (Android Chrome ou iOS).

---

## 🗄️ Modelagem do Banco de Dados (Supabase)

Script DDL completo para execução no **Supabase SQL Editor**:

```sql
-- 1. Criação da tabela de Dinossauros
CREATE TABLE dinossauros (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(10) UNIQUE NOT NULL, -- TRIC, SPIN, PTER, MOSA, BRON
    nome_popular VARCHAR(50) NOT NULL,
    nome_cientifico VARCHAR(80) NOT NULL,
    dieta VARCHAR(30) NOT NULL,
    periodo VARCHAR(40) NOT NULL,
    curiosidade TEXT NOT NULL,
    modelo_3d_url TEXT NOT NULL,
    cor_tema VARCHAR(7) DEFAULT '#10B981'
);

-- 2. Criação da tabela de Fósseis (Peças Físicas)
CREATE TABLE partes_fossil (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dino_id UUID REFERENCES dinossauros(id) ON DELETE CASCADE,
    tag_uid VARCHAR(50) UNIQUE NOT NULL, -- Código lido no NFC
    tipo_parte VARCHAR(20) NOT NULL,     -- CRANIO, CORPO, CAUDA
    nome_exibicao VARCHAR(50) NOT NULL,
    icone_url TEXT
);

-- 3. Tabela de Sessão Ativa do Visitante
CREATE TABLE sessoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome_paleontologo VARCHAR(60) NOT NULL,
    iniciada_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ativa BOOLEAN DEFAULT TRUE
);

-- 4. Tabela de Estado do Inventário da Sessão
CREATE TABLE inventario_sessao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sessao_id UUID REFERENCES sessoes(id) ON DELETE CASCADE,
    parte_id UUID REFERENCES partes_fossil(id) ON DELETE CASCADE,
    desbloqueado BOOLEAN DEFAULT FALSE,
    desbloqueado_em TIMESTAMP WITH TIME ZONE,
    UNIQUE(sessao_id, parte_id)
);

-- 5. Função RPC para Resetar a Sessão (Botão "Sair")
CREATE OR REPLACE FUNCTION resetar_sessao_atual(p_sessao_id UUID)
RETURNS VOID AS $$
BEGIN
    -- Marca todos os fósseis da sessão como bloqueados
    UPDATE inventario_sessao
    SET desbloqueado = FALSE, desbloqueado_em = NULL
    WHERE sessao_id = p_sessao_id;
    
    -- Inativa a sessão atual
    UPDATE sessoes
    SET ativa = FALSE
    WHERE id = p_sessao_id;
END;
$$ LANGUAGE plpgsql;

-- 6. Habilitação de Realtime no Supabase
ALTER PUBLICATION supabase_realtime ADD TABLE inventario_sessao;
```

---

## 🦴 Especificação Física & Hardware (Impressão 3D e NFC)

```
       Corte Transversal do Fóssil 3D
       ┌───────────────────────────────┐
       │     SUPERFÍCIE ESCULPIDA      │
       │   (Textura de Osso em PLA)    │
       │                               │
       │     ┌───────────────────┐     │
       │     │ Cavidade Circular │     │
       │     │  Ø 26mm x 1.2mm   │     │
       │     │ [ Tag NFC Adesiva]│     │
       │     └───────────────────┘     │
       │    Tampinha / Resina de Selagem│
       └───────────────────────────────┘
```

1. **Modelagem dos Fósseis:**
   - Peças de 8 cm a 12 cm de comprimento, ergonômicas para mãos infantis.
   - Design com relevos distintivos (ex: crista do Pterodátilo, vela do Spinossauro).
   - Na base plana de cada fóssil, uma cavidade de **26 mm de diâmetro por 1.2 mm de profundidade**.
2. **Tags Eletrônicas:**
   - Adesivos **NTAG213** ou **NTAG215** de 25 mm de diâmetro (13.56 MHz).
   - O sinal de rádio atravessa filamento PLA/PETG perfeitamente.
3. **Gravação das Tags:**
   - Gravadas com URL direta através do aplicativo gratuito *NFC Tools* (Android/iOS):
     `https://dinosql.app/scan?tag=SPIN_CRANIO`

---

## 🏆 Guia de Apresentação para a Banca (O "Fator Uau")

Para arrancar elogios unânimes e nota máxima na avaliação:

1. **O Gancho Inicial (1 minuto):**
   * *"Senhores avaliadores, a maioria dos cursos ensina banco de dados com tabelas cinzentas de funcionários e departamentos que desmotivam os alunos. Nós criamos uma ponte tangível entre a ciência histórica e a computação relacional."*
2. **A Demonstração Viva com a Plateia (3 minutos):**
   * Convide uma criança ou um dos professores para a mesa.
   * Peça para digitar o nome na tela inicial.
   * Entregue o celular e um fóssil (ex: o crânio do Spinossauro).
   * Mostre o momento em que a tag toca o aparelho: a vibração, o som e o desbloqueio imediato no telão via Supabase Realtime sem nenhum cabo conectado.
3. **A Montagem com Blocos (2 minutos):**
   * Conecte o `SELECT` e o `JOIN` na frente de todos.
   * Execute e mostre o modelo 3D surgindo no palco com o rugido.
4. **O Golpe de Mestre: O "Modo Hacker" (1 minuto):**
   * Vire para o professor da banca de Banco de Dados e clique no botão **"Ver Código SQL"**.
   * Destaque as chaves estrangeiras, as cláusulas de junção e a conformidade formal da consulta gerada.
5. **O Reset Fácil:**
   * Clique em **"Sair / Próximo Paleontólogo"** e mostre a tela retornando ao estado inicial em milissegundos, pronta para o próximo visitante.

---

*DinoSQL: Transformando a curiosidade paleontológica em pensamento computacional de ponta.*
