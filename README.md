# Portfólio — Marcos André S. Cardoso

Página de portfólio responsiva, no estilo do modo escuro do GitHub, que lista meus repositórios **ao vivo pela API REST do GitHub**. A lógica é escrita em **TypeScript** com `strict` ativado.

## O que a página faz

- Busca meu perfil e meus repositórios públicos em `api.github.com` (sem forks e sem arquivados).
- Mostra os 6 mais recentes, com linguagem, estrelas, forks e data da última atualização.
- Calcula a distribuição de linguagens e desenha uma barra igual à do GitHub.
- Trata erros, inclusive o limite de consultas da API, com uma mensagem amigável.
- Monta os elementos com `textContent`, sem `innerHTML`, para evitar injeção de HTML.

## Estrutura

```
src/
  github.ts   # cliente da API: tipos (interfaces), requisições e erros
  main.ts     # monta a seção "Repositórios no GitHub" na página
js/           # JavaScript gerado pelo TypeScript (é o que o navegador carrega)
index.html    # estrutura da página
style.css     # estilos (modo escuro no estilo do GitHub)
```

## Como rodar

```bash
npm install
npm run build      # compila src/*.ts para js/
npm run dev        # recompila a cada alteração
npm run typecheck  # só verifica os tipos
```

Depois, abra o `index.html` com um servidor local (por exemplo, a extensão Live Server do VS Code ou `npx serve .`). Como o `js/` compilado vai junto no repositório, o site funciona no GitHub Pages sem etapa de build.

## Tecnologias

TypeScript · HTML · CSS · API REST do GitHub

## Licença

Código sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
