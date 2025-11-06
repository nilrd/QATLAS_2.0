<div align="center">

![QAtlas Logo](public/logo_qatlas_dark.png)

# 🧪 QAtlas Dashboard

### Plataforma Completa de Gestão de Casos de Teste

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18.3.1-61dafb?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0.1-646cff?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.15-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)

[✨ Features](#-features) • [📦 Instalação](#-instalação) • [🎯 Uso](#-uso) • [🏗️ Build](#%EF%B8%8F-build-para-produção) • [👥 Equipe](#-equipe)

</div>

---

## 📖 Sobre o Projeto

**QAtlas** é uma plataforma moderna e intuitiva para gerenciamento completo de casos de teste, desenvolvida para estudantes e profissionais de QA. Com foco em **produtividade**, **acessibilidade** e **facilidade de uso**, o QAtlas oferece uma experiência completa de gestão de testes, desde a criação até a exportação para automação BDD.

### 🎯 Por que QAtlas?

- ⚡ **Rápido e Leve**: SPA construída com React + Vite para performance máxima
- 🎨 **Interface Moderna**: Design responsivo com tema claro/escuro
- 🌍 **Multi-idioma**: Suporte para Português, Inglês e Espanhol
- 💾 **Offline First**: Armazenamento local sem necessidade de servidor
- 🥒 **BDD Ready**: Geração automática de arquivos `.feature` para Gherkin
- 📊 **Métricas em Tempo Real**: Dashboard com análise instantânea de execuções

---

## ✨ Features

### 🔥 Core Features

- 📝 **CRUD Completo**: Gerenciamento de Projetos, Requerimentos e Casos de Teste
- 🎯 **Dois Modos de Escrita**: 
  - **Gherkin**: Para BDD com validação de sintaxe
  - **Step-by-Step**: Para testes manuais detalhados
- 🔄 **Conversão Inteligente**: Transforme passos Step-by-Step em Gherkin automaticamente
- 🏷️ **Sistema de Tags**: Organize e filtre casos de teste com tags customizadas
- 🔗 **Vínculo Req-CT**: Rastreabilidade completa entre requerimentos e testes

### 📤 Exportação e Importação

- 📄 **PDF**: Relatórios profissionais com logo e métricas
- 📊 **XLSX**: Planilhas Excel com múltiplas abas (Casos, Resumo, Requerimentos)
- 🗂️ **XML**: Estrutura hierárquica completa
- 📋 **JSON**: Dados completos para integração
- 🥒 **BDD (.feature)**: Geração automática de arquivos Gherkin
  - Download individual ou ZIP com múltiplos arquivos
  - Validação V-06: apenas CTs aptos para automação
- 📥 **Importação Inteligente**: Suporte a JSON, XLSX, CSV, XML e .feature

### 🎨 Interface e UX

- 🌓 **Tema Claro/Escuro**: Alternância suave entre temas
- 📱 **Totalmente Responsivo**: Mobile-first design
- ♿ **Acessível**: WCAG AA compliance
- 🔍 **Filtros Avançados**: Por Suite, Requerimento, Status, Tipo e Aptos
- 📊 **Dashboard de Métricas**: Cards com Total, Executados, Passaram, Falharam, Impedidos
- ⚡ **Botão Flutuante**: Acesso rápido para criar novos CTs
- 🎭 **Auto-resize**: Campos de texto que expandem automaticamente

### ✅ Validações e Regras de Negócio

- **V-01**: Passed/Failed apenas com `executed=true`
- **V-02**: Blocked exige motivo no campo "Real"
- **V-03**: URLs de requerimentos validadas (HTTP/HTTPS)
- **V-04**: Conversão de modo de escrita com preview
- **V-05**: Validação de sintaxe Gherkin (When → Then)
- **V-06**: .feature apenas para CTs aptos à automação
- **V-07**: Alerta de uso de LocalStorage (>4.7MB)
- **RN-09**: Filenames padronizados: `<Projeto>_Projeto_YYYYMMDD-HHmm`
- **RN-10**: Renumeração automática de CTs ao excluir
- **RN-11**: Contador de passos na tabela de CTs

---

## 🚀 Tecnologias

### Frontend
- **React 18.3.1** - Biblioteca UI
- **TypeScript 5.6.3** - Type safety
- **Vite 6.0.1** - Build tool e dev server
- **Tailwind CSS 3.4.15** - Styling framework

### Bibliotecas
- **jsPDF 2.5.2** - Geração de PDF
- **xlsx 0.18.5** - Manipulação de planilhas Excel
- **jszip 3.10.1** - Compressão de arquivos .feature

### Dev Tools
- **ESLint** - Linting
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS compatibility

---

## � Instalação

### Pré-requisitos

- Node.js >= 18.0.0
- npm ou yarn

### Passos

1. **Clone o repositório**
```bash
git clone https://github.com/nilrd/QATLAS_2.0.git
cd QATLAS_2.0
```

2. **Instale as dependências**
```bash
npm install
```

3. **Inicie o servidor de desenvolvimento**
```bash
npm run dev
```

4. **Acesse no navegador**
```
http://localhost:5173
```

---

## 🎯 Uso

### Criar um Projeto

1. Clique em **"Criar novo Projeto"**
2. Preencha o nome (obrigatório) e descrição (opcional)
3. Clique em **"Salvar"**

### Adicionar Requerimentos

1. Na seção **Requerimentos**, clique em **"+ Novo Requerimento"**
2. Preencha: Título, Tipo, Status, Link e Descrição
3. Use filtros por **Type** e **Status** para organizar

### Criar Casos de Teste

1. Na seção **Casos de Teste**, clique em **"+ Novo CT"** ou no **botão flutuante "+"**
2. Preencha a Suite e clique em **"Criar"**
3. Complete os campos inline na tabela:
   - **Descrição**: O que será testado
   - **Esperado**: Resultado esperado
   - **Real**: Resultado obtido (após execução)
   - **Modo**: Gherkin ou Step-by-Step
   - **Apto**: Marque se pode ser automatizado

### Trabalhar com Passos

#### Modo Gherkin
1. Clique no ícone de **"Editar Passos"** (📝)
2. Adicione passos com palavras-chave: Background, Given, When, Then, And
3. O sistema valida a sintaxe automaticamente

#### Modo Step-by-Step
1. Adicione passos sequenciais
2. Marque checkbox ✓ para passos de verificação
3. Converta para Gherkin quando necessário (preview disponível)

### Gerar Arquivos .feature

1. Clique em **"🥒 Gerar BDD"**
2. Configure opções:
   - Background por Suite
   - Modo Scenario (auto/manual)
   - Tags extras
3. Veja o preview antes de gerar
4. Baixe individual ou ZIP com múltiplos arquivos

### Exportar Dados

1. Clique em **"📥 Exportar"** no header
2. Selecione o formato: PDF, XML, XLSX ou JSON
3. Arquivo será baixado com nome padronizado: `<Projeto>_Projeto_YYYYMMDD-HHmm`

### Importar Dados

1. Clique em **"📤 Importar"**
2. Arraste e solte ou clique para selecionar arquivo (JSON, XLSX, CSV, XML, .feature)
3. Revise o relatório de importação (created/updated/skipped)
4. Dados serão mesclados com o projeto ativo

---

## 🎨 Temas e Idiomas

### Alternar Tema
- Clique no botão **☀️/🌙** no header
- Tema é salvo automaticamente no navegador

### Trocar Idioma
- Clique no botão de bandeira **🌐** no header
- Idiomas disponíveis: 🇧🇷 Português, 🇺🇸 English, 🇪🇸 Español
- Tradução completa da interface e palavras-chave Gherkin

---

## 📊 Estrutura do Projeto

```
qatlas-dashboard/
├── public/
│   ├── favicon_io/          # Favicons
│   ├── flags/               # Bandeiras de idiomas
│   ├── logo_qatlas_dark.png # Logo tema escuro
│   ├── logo_qatlas_white.png# Logo tema claro
│   └── libs/                # Bibliotecas externas (xlsx, jszip)
├── src/
│   ├── components/
│   │   ├── AutoResizeTextarea.tsx
│   │   ├── Dashboard.tsx
│   │   ├── ExportModal.tsx
│   │   ├── FeatureGenerator.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── ImportModal.tsx
│   │   ├── Modal.tsx
│   │   ├── ProjectToolbar.tsx
│   │   ├── RequirementsSection.tsx
│   │   ├── StepsEditor.tsx
│   │   ├── TestCasesSection.tsx
│   │   └── Toast.tsx
│   ├── hooks/
│   │   ├── useProjects.ts
│   │   └── useToast.ts
│   ├── i18n/
│   │   └── index.ts         # Traduções PT/EN/ES
│   ├── types/
│   │   └── index.ts         # Interfaces TypeScript
│   ├── utils/
│   │   ├── export.ts        # PDF, XML, XLSX, JSON
│   │   ├── import.ts        # Parsers de importação
│   │   ├── models.ts        # Lógica de negócio
│   │   └── storage.ts       # LocalStorage helpers
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── QATLAS_Dashboard_QA_V1.md  # Documentação funcional completa
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🏗️ Build para Produção

```bash
# Build otimizado
npm run build

# Preview do build
npm run preview

# Lint do código
npm run lint
```

Os arquivos otimizados estarão em `dist/` prontos para deploy.

### Deploy

O projeto está configurado para deploy automático no **Vercel**:

1. Push para o repositório GitHub
2. Conectar repositório no Vercel
3. Deploy automático em cada commit

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Faça um Fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/NovaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona NovaFeature'`)
4. Push para a branch (`git push origin feature/NovaFeature`)
5. Abra um Pull Request

---

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 👥 Equipe

<table>
  <tr>
    <td align="center">
      <a href="https://www.linkedin.com/in/larissa-rocha-10673027b/">
        <img src="https://via.placeholder.com/100" width="100px;" alt="Larissa"/><br />
        <sub><b>Larissa Rocha</b></sub>
      </a><br />
      <sub>💡 Idealizadora do Projeto</sub>
    </td>
    <td align="center">
      <a href="https://www.linkedin.com/in/nilsondasilvabrites/">
        <img src="https://via.placeholder.com/100" width="100px;" alt="Nilson"/><br />
        <sub><b>Nilson da Silva Brites</b></sub>
      </a><br />
      <sub>💻 Desenvolvedor Full Stack</sub>
    </td>
  </tr>
</table>

> **Conecte-se conosco no LinkedIn para acompanhar nossos projetos!**

---

## 🙏 Agradecimentos

- Comunidade de QA brasileira
- Contribuidores open source
- Todos que testaram e deram feedback durante o desenvolvimento

---

<div align="center">

**⭐ Se este projeto foi útil, considere dar uma estrela no GitHub!**

Feito com ❤️ e muitos testes por [Larissa Rocha](https://www.linkedin.com/in/larissa-rocha-10673027b/) e [Nilson da Silva Brites](https://www.linkedin.com/in/nilsondasilvabrites/)

[![GitHub](https://img.shields.io/badge/GitHub-QAtlas-181717?logo=github)](https://github.com/nilrd/QATLAS_2.0)

</div>
