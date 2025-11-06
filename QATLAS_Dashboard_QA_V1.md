# QATLAS — Dashboard de QA (V1)

*documento funcional fechado para implementação — 14 seções, sem ambiguidade*

> Objetivo: especificar **fluxos, regras de negócio, critérios de aceite, mensagens e estrutura de dados** de um dashboard de gestão de casos de teste com **modo de escrita (Gherkin/Step by Step)** e **geração automática de arquivos `.feature`**.
> Stack-alvo inicial: **HTML/CSS/JS** com **LocalStorage**. Interface leve, responsiva, acessível (WCAG AA), tema claro/escuro e multi-idioma em **nível de interface**.

---

## 1) Visão Geral

* **Usuários-alvo:** estudantes e profissionais de QA.
* **Princípios:** leve, rápido, acessível, **mobile-first**, sem depender de servidor.
* **Escopo desta V1:** CRUD de Projetos, Requerimentos e CTs; filtros e métricas; exportação (PDF, XML, XLSX, JSON, `.feature`); importação inteligente; **modo de escrita** por CT; **renumeração automática** de CTs; tema e idioma controlados **apenas no front** (sem campos de formulário para isso).

---

## 2) Entidades e Esquema de Dados

### 2.1 Projeto

```json
{
  "id": "proj_001",
  "nome": "Meu Projeto",
  "descricao": "Opcional",
  "criadoEm": "2025-11-05T00:00:00-03:00",
  "atualizadoEm": "2025-11-05T00:00:00-03:00",
  "requerimentos": ["rq_001"],
  "casosTeste": ["CT001","CT002"]
}
```

### 2.2 Requerimento

```json
{
  "id": "rq_001",
  "titulo": "Alterar senha",
  "type": "Story",                 // Epic | Story | Task | Bug | Outro
  "status": "Approved",            // Draft | In Progress | In Review | Approved
  "link": "https://exemplo.com/rq",
  "descricao": "Opcional",
  "criadoEm": "...",
  "atualizadoEm": "..."
}
```

### 2.3 Caso de Teste (CT)

```json
{
  "id": "CT001",                   // sempre no formato CT###; renumerado em exclusões
  "suite": "Login",
  "descricao": "Login com credenciais válidas",
  "expected": "Usuário acessa o sistema",
  "actual": "",
  "statusExecucao": "Not Executed",// Not Executed | Passed | Failed | Blocked
  "executed": false,
  "blockedReason": "",
  "requirementId": "rq_001",
  "modoEscrita": "Gherkin",        // Gherkin | StepByStep
  "steps": [                       // ver 5.2 para forma e validação
  ],
  "aptAutomacao": true,            // habilita geração .feature
  "parametrizavel": false,
  "exemplos": [],                  // usado só se parametrizavel=true
  "tags": ["login","happy_path"],
  "criadoEm": "...",
  "atualizadoEm": "..."
}
```

---

## 3) UI/UX — Layout e Componentes

* **Header:**

  * Título do projeto + **cards** com Total, Executados, Passaram, Falharam, Impedidos (autoupdate).
  * **Toggle Tema (☀️/🌙)** e **botão de idioma (🌐)** — **somente interface**, sem campos salvos no Projeto.
  * **Exportar** (abre modal com formatos). **Importar** (abre modal com dropzone).
* **Seção Requerimentos** (tabela com filtros Type/Status).
* **Seção Casos de Teste** (tabela com filtros Suite/Requerimento/Status/Type/Aptos).
* **Responsividade:** tabela "slim" em mobile com rolagem horizontal; ações críticas acessíveis.
* **Logos:** alternar `logo_qatlas_white.png` (tema claro) e `logo_qatlas_dark.png` (tema escuro) junto ao toggle.

---

## 4) Fluxos Principais

### 4.1 Criar Projeto

* **Botão “Criar novo Projeto”** → **Modal** com campos:

  * **Nome do Projeto*** (obrigatório)
  * **Descrição** (opcional)
* **Importante**: **tema e idioma não fazem parte do formulário** do projeto; são preferências de interface e podem ser alteradas a qualquer momento via header.

### 4.2 Requerimentos — CRUD

* **Novo** (modal), **Editar** (inline/modal), **Excluir** (com confirmação especial se houver CTs vinculados: **Desvincular** ou **Excluir também CTs**).
* Filtros por `type` e `status`.

### 4.3 Casos de Teste — CRUD & Execução

* **Novo CT**: ID automático (próximo da sequência).
* **Modo de escrita** (Gherkin/StepByStep) define **comportamento de Steps** (ver Seção 5).
* Execução: `Passed/Failed` só com `executed=true`; `Blocked` exige **motivo**.
* Exclusão de um CT **renumera imediatamente** toda a sequência (ver RN-10).

### 4.4 Exportar / 4.5 Importar

* **Exportar**: PDF, XML, XLSX, JSON, `.feature` (um por CT ou zip por lote).
* **Importar**: CSV/XLSX/XML/JSON/`.feature` com detecção de schema, mapeamento assistido e relatório final.

---

## 5) Modo de Escrita & Editor de Steps (ponto central)

### 5.1 Seleção do Modo

* Coluna **Modo** na tabela (Gherkin | Step by Step).
* Ao mudar o modo:

  * se **não houver** steps → troca direta.
  * se **houver** steps → abrir **modal de conversão** com preview e opção **Cancelar**.

### 5.2 Comportamento do Campo **Steps**

#### A) **Gherkin**

* **Editor estruturado** com **toolbar**: `Background`, `Given`, `When`, `Then`, `And`.
* **UI das linhas:** cada linha é um **chip** com (rótulo de tipo + texto).

  * `+ Adicionar passo` abre menu → escolhe o tipo → insere linha focada.
  * Drag & drop para reordenar; alteração rápida do tipo por dropdown in-line.
* **Validações (ao salvar o CT ou gerar .feature):**

  * Pelo menos **1 `When`** e **1 `Then`**.
  * `Then` não pode aparecer antes de `When`.
  * `Background` (se existir) vem **antes** de qualquer `Scenario` e não contém `Then`.
  * Palavras-chave localizadas conforme idioma da interface (pt/es/en).

#### B) **Step by Step**

* **Lista ordenada** minimalista:

  * Botão **+** adiciona nova linha; Enter cria próxima.
  * Ícones para mover para cima/baixo; checkbox para “é verificação” (transforma em assert).
* **Conversão automática p/ Gherkin** (no preview/geração):

  * Passos de **contexto** (abrir app, navegar, pré-condição) → `Given`.
  * Primeira **ação** (clicar, preencher, enviar) → `When`; ações seguintes → `And`.
  * Passos marcados como **verificação** → `Then`/`And`.
  * Usuário pode **reclassificar** antes de exportar.

---

## 6) Geração de Arquivo `.feature` (boas práticas)

### 6.1 Forma do Arquivo

* **Tags** na linha 1:
  `@projeto:<slug> @suite:<slug> @ct:<id> @req:<id> @reqStatus:<status>`
* **Feature**: `Feature: <Suite> – <Resumo do objetivo da suite>`
* **Background**: uso opcional; compõe apenas passos de contexto.
* **Scenario** (um por CT) ou **Scenario Outline** (se `parametrizavel=true` + `exemplos`):

  ```gherkin
  Scenario: CT001 – Login com credenciais válidas
    Given ...
    When  ...
    Then  ...
  ```

  ```gherkin
  Scenario Outline: CT010 – Login parametrizado
    When usuário "<usuario>" informa senha "<senha>"
    Then deve ver "<resultado>"
    Examples:
      | usuario | senha  | resultado |
      | joao    | 123456 | sucesso   |
  ```

### 6.2 Regras de Qualidade do `.feature`

* Linhas ≤ 120 colunas; normalização de aspas; remoção de HTML/markdown.
* Palavras-chave conforme idioma atual (Dado/Quando/Então… ou Given/When/Then…).
* **Consistência de ordem**: `Given(s)` → `When` → `And(s)` → `Then` → `And(s)`.
* Arquivos nomeados por padrão:

  * Individual: `<CT>_<slugSuite>.feature`
  * Lote por suite: `<Projeto>_<suite>.feature` (zip quando N>1).

### 6.3 Fluxo do Usuário (Gerar)

1. Seleciona 1..N CTs **aptos** → **Gerar BDD**.
2. **Modal Preview**: mostra texto final, permite reclassificar passos (no caso StepByStep).
3. Opções: **Background por Suite**, **Scenario vs Outline**, **Tags padrão**.
4. **Baixar** (`.feature` únicos ou zip).

---

## 7) Requerimentos — Modal “Novo Requerimento”

**Campos**: Título*, Type*, Status (default Draft), Link (URL http/https), Descrição.
**Mensagens**:

* “Informe um título (mín. 4).”
* “Selecione um tipo.”
* “Informe uma URL válida iniciando com http(s).”
* “Máx. 2.000 caracteres.”

**Critérios de Aceite (CA-RQ)**

* **CA-RQ-01**: Título e Type válidos → cria, fecha modal, lista no topo.
* **CA-RQ-02**: Link inválido impede salvar e exibe mensagem.
* **CA-RQ-03**: Novo requerimento aparece no seletor de CT imediatamente.
* **CA-RQ-04**: Cancelar não persiste nada.
* **CA-RQ-05**: `criadoEm`/`atualizadoEm` corretos.

---

## 8) Exportações

### 8.1 PDF

* Cabeçalho com **logo** conforme tema, nome do projeto e data/hora.
* Resumo por status + tabela (CT, Suite, Expected, Actual, Status, Req).

### 8.2 XML

```xml
<project name="QATLAS">
  <requirement id="RQ01" type="Story" status="Approved">
    <testcase id="CT001" suite="Login" status="Passed" mode="Gherkin" aptAutomation="true">
      <description>Login com credenciais válidas</description>
      <expected>Usuário acessa o sistema</expected>
      <actual></actual>
    </testcase>
  </requirement>
  </project>
```

### 8.3 XLSX (SheetJS)

* **Aba Casos**: ID, Suite, Descrição, Expected, Actual, Status, Executado, Impedido, Motivo, Requerimento, Type Req, Status Req, Link, **Modo**, **Apto**, **Tags**.
* **Aba Resumo**: totais e timestamp.
* **Aba Requerimentos**: ID, Título, Tipo, Status, Link, Descrição.
* **Cores automáticas**: Verde=Passed, Vermelho=Failed, Amarelo=Blocked, Cinza=Not Executed.

### 8.4 JSON

* Dump do projeto (schema desta V1), útil para backup/restauração.

---

## 9) Validações & Verificações (antes de salvar/exportar)

* **V-01** `Passed/Failed` requer `executed=true`.
* **V-02** `Blocked` requer `blockedReason`.
* **V-03** Link de Requerimento deve ser `http|https`.
* **V-04** Gherkin: precisa de **ao menos** um `When` e um `Then` e ordem válida.
* **V-05** StepByStep: permitir salvar livre, mas alertar no **preview** se não houver passo marcado como verificação.
* **V-06** `.feature` só para CTs com **aptAutomacao=true`; listar ignorados.
* **V-07** Consumo de LocalStorage: avisar ao ultrapassar limite estimado.

---

## 10) Regras de Negócio (RN)

* **RN-01** IDs de CT seguem **sequência compacta** (`CT001`, `CT002`, …).
* **RN-02** Ao **excluir** um CT, todos os demais **são renumerados sequencialmente** (ex.: excluir `CT003` em `CT001..CT004` → vira `CT001, CT002, CT003`).
* **RN-03** `statusExecucao` depende de `executed`.
* **RN-04** `Blocked` exige motivo.
* **RN-05** Modo de escrita altera **componente de steps** (Seção 5).
* **RN-06** `aptAutomacao=true` habilita **Gerar BDD**.
* **RN-07** Filtros combináveis (suite, requerimento, status, type, aptos).
* **RN-08** Autosave a cada edição; `atualizadoEm` sempre atualizado.
* **RN-09** Exportar via modal único de formatos; nome padrão `<Projeto>_<Escopo>_YYYYMMDD[-HHmm].ext`.
* **RN-10** Renumeração não altera **ordem lógica** definida pela criação; apenas reatribui IDs numéricos.
* **RN-11** Tema/Idioma **não** são propriedades do Projeto; são preferências de interface.
* **RN-12** Acessibilidade: foco visível, labels, teclas de atalho para Add/Save/Export.

---

## 11) Critérios de Aceite (módulos principais)

### 11.1 Projeto

* **CA-PR-01**: Botão **Criar novo Projeto** abre modal com Nome/Descrição; salvar cria e redireciona.
* **CA-PR-02**: Nenhum campo sobre tema/idioma aparece neste modal.
* **CA-PR-03**: Excluir projeto pede confirmação e remove dados do LocalStorage.

### 11.2 Casos de Teste

* **CA-CT-01**: `Passed/Failed` bloqueado se `executed=false`.
* **CA-CT-02**: `Blocked` sem motivo impede salvar/exportar.
* **CA-CT-03**: Mudança de **Modo** abre modal de conversão quando houver steps.
* **CA-CT-04**: Exclusão renumera IDs imediatamente e atualiza a UI/exports.
* **CA-CT-05**: Cards de métricas atualizam em tempo real.

### 11.3 `.feature`

* **CA-GF-01**: Gerar de 1..N CTs baixa arquivos válidos conforme idioma atual.
* **CA-GF-02**: StepByStep apresenta **preview conversão** com reclassificação antes do download.
* **CA-GF-03**: Quando `parametrizavel=true` + `exemplos`, gera **Scenario Outline** com **Examples**.
* **CA-GF-04**: Tags incluem ao menos `@ct`, `@suite`, `@projeto`.
* **CA-GF-05**: Validação Gherkin falha com mensagem clara se a ordem de passos for inválida.

---

## 12) Mensagens (i18n keys → exemplo PT)

* `saved.auto`: **Salvo automaticamente.**
* `deleted.ok`: **Excluído com sucesso.**
* `confirm.delete`: **Tem certeza? Esta ação não pode ser desfeita.**
* `confirm.req.unlink`: **Desvincular CTs ou excluir também os CTs?**
* `exec.required`: **Marque “Executado” para definir Passou/Falhou.**
* `block.reason.required`: **Informe o motivo do impedimento.**
* `feature.preview`: **Pré-visualização do arquivo .feature**
* `import.report`: **Importação: {created} criados, {updated} atualizados, {skipped} pulados.**
* `storage.full`: **Espaço local insuficiente. Exporte/limpe dados.**

---

## 13) Acessibilidade, Performance e Responsividade

* **A11y:** contraste AA; navegação por teclado completa; `aria-label` em ícones; foco visível.
* **Performance:** paginação/virtualização a cada 200 CTs; debounce 300ms em filtros; persistência batelada.
* **Responsividade:** 360–420px com rolagem horizontal na tabela; botões principais sempre acessíveis.

---

## 14) Exemplos

### 14.1 Exemplo `.feature` (PT)

```gherkin
@projeto:qatlas @suite:login @ct:CT001 @req:RQ01 @reqStatus:Approved
Feature: Login – Acesso ao sistema

Background:
  Given o aplicativo está aberto

Scenario: CT001 – Login com credenciais válidas
  Given o usuário está na tela de login
  When informa usuário "joao" e senha "123456"
  And clica em "Entrar"
  Then deve ver a tela inicial
```

### 14.2 Renumeração de CTs (após exclusão)

* Antes: **CT001, CT002, CT003, CT004**
* Exclui **CT003** → Imediato: **CT001, CT002, CT003** (o antigo CT004 passa a ser CT003).
* Todos os vínculos (filtros, exportações, `.feature`) usam IDs **já renumerados**.

---

## Créditos

QAtlas - Idealizado e Desenvolvido por [Larissa](https://www.linkedin.com/in/larissa-rocha-10673027b/) e [Nilson](https://www.linkedin.com/in/nilsondasilvabrites/) para facilitar a vida do QA. Made with ❤️ | Open Source |
