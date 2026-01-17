# PourFemme

Sistema de gestao financeira e operacional para esteticistas e saloes de beleza.

## Descricao

PourFemme e uma aplicacao web desenvolvida para auxiliar profissionais de estetica na gestao do seu negocio. Permite o registo de atendimentos, controlo de despesas, gestao de caixa e geracao de relatorios financeiros.

## Screenshots

### Dashboard
![Dashboard](Screenshots/Dashboard.png)

### Atendimentos
![Atendimentos](Screenshots/Atendimentos.png)

### Clientes
![Clientes](Screenshots/Clientes.png)

### Servicos
![Servicos](Screenshots/Servicos.png)

### Despesas
![Despesas](Screenshots/Despesas.png)

### Caixa
![Caixa](Screenshots/Caixa.png)

### Relatorios
![Relatorios](Screenshots/Relatorios.png)

## Funcionalidades

### Gestao de Atendimentos
- Registo de servicos prestados com cliente, valor e metodo de pagamento
- Suporte para pagamentos em dinheiro e MBWay
- Historico completo de transacoes

### Gestao de Clientes
- Cadastro de clientes com informacoes de contacto
- Diferenciacao por genero para aplicacao de precos diferenciados
- Historico de atendimentos por cliente

### Catalogo de Servicos
- Gestao completa de servicos oferecidos
- Precos diferenciados por genero (masculino/feminino)
- Organizacao por categorias

### Controlo de Despesas
- Registo de despesas fixas e variaveis
- Categorias personalizaveis
- Acompanhamento mensal de gastos

### Gestao de Caixa
- Abertura e fecho de caixa diario
- Controlo de valores em dinheiro
- Calculo automatico de discrepancias

### Relatorios e Estatisticas
- Dashboard com visao geral do negocio
- Graficos de receita diaria
- Servicos mais populares
- Exportacao de dados para Excel

### Configuracoes
- Tema claro/escuro
- Area protegida por PIN
- Gestao de dados de demonstracao

## Tecnologias

- **Frontend**: Next.js 16, React 19, TypeScript
- **Estilizacao**: Tailwind CSS, shadcn/ui
- **Base de Dados**: SQLite com Prisma ORM
- **Graficos**: Recharts
- **Validacao**: Zod
- **Testes**: Jest, React Testing Library

## Requisitos

- Node.js 18 ou superior
- npm ou yarn

## Instalacao

1. Clonar o repositorio:
```bash
git clone https://github.com/ricardoguimaraes2021/pourfemme.git
cd pourfemme
```

2. Instalar dependencias:
```bash
npm install
```

3. Configurar variaveis de ambiente:
```bash
cp .env.example .env
```

4. Executar migracoes da base de dados:
```bash
npx prisma migrate dev
```

5. Iniciar o servidor de desenvolvimento:
```bash
npm run dev
```

A aplicacao estara disponivel em `http://localhost:3000`.

## Scripts Disponiveis

| Comando | Descricao |
|---------|-----------|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Compila a aplicacao para producao |
| `npm run start` | Inicia o servidor de producao |
| `npm run lint` | Executa verificacao de codigo |
| `npm run test` | Executa os testes unitarios |
| `./start-server.sh` | Inicia o servidor em segundo plano |
| `./stop-server.sh` | Para o servidor |

## Estrutura do Projeto

```
src/
├── app/                    # Paginas e rotas da aplicacao
│   ├── api/               # Endpoints da API
│   ├── atendimentos/      # Pagina de atendimentos
│   ├── caixa/             # Pagina de gestao de caixa
│   ├── clientes/          # Pagina de clientes
│   ├── configuracoes/     # Pagina de configuracoes
│   ├── despesas/          # Pagina de despesas
│   ├── relatorios/        # Pagina de relatorios
│   └── servicos/          # Pagina de servicos
├── components/            # Componentes reutilizaveis
│   └── ui/               # Componentes de interface
├── lib/                   # Utilitarios e configuracoes
└── __tests__/            # Testes automatizados
```

## API

A aplicacao disponibiliza uma API REST com os seguintes endpoints:

- `GET/POST /api/clients` - Gestao de clientes
- `GET/POST /api/services` - Gestao de servicos
- `GET/POST /api/transactions` - Gestao de transacoes
- `GET/POST /api/expenses` - Gestao de despesas
- `GET/POST /api/expense-categories` - Categorias de despesas
- `GET/POST /api/cash-register` - Gestao de caixa
- `GET /api/stats` - Estatisticas e metricas

## Acesso Movel

Para aceder a aplicacao a partir de dispositivos moveis na mesma rede:

1. Iniciar o servidor com `./start-server.sh`
2. Aceder atraves do IP da maquina (ex: `http://192.168.x.x:3000`)

## Seguranca

- A area de configuracoes esta protegida por PIN
- PIN predefinido: `0000`
- Recomenda-se alterar o PIN em ambiente de producao

## Licenca

Este projeto esta licenciado sob a licenca MIT.

## Autor

Ricardo Guimaraes - 2021
