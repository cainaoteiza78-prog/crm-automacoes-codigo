# Sales Edge — recorte técnico do código original

Recorte estático do CRM comercial. Explica parte dos contratos de domínio e componentes de apresentação; não é aplicação instalável, demonstração ou código integral. Arquivos selecionados do código original fixado para leitura isolada, não de uma reconstrução da interface. Seis comentários documentais foram neutralizados sem alterar a lógica.

## Arquitetura e navegação

- Contratos src/types: entidades de leads, reuniões, pagamentos, usuários, funil e sprints; tipos representam forma e estados, não registros reais.
- Funções src/lib: competências mensais, descrição monetária por extenso, seleção de datas, confirmação de reuniões, duração contratual, recebíveis, normalização de permissões e tratamento de URLs. A ausência de dados e fluxo do servidor impede validar o comportamento integrado.
- Componentes src/components: calendário, seletores, modal, cabeçalho, indicadores e gráficos. Recebem propriedades e callbacks; nenhum serviço real foi consultado nesta revisão.

## Limites

Não estão incluídos rotas de aplicação e API, autenticação real, adaptadores de persistência, integrações, scripts, configurações de build, registros, dados fiscais/comerciais, mídia, dependências, histórico ou credenciais. Algumas importações não têm implementação neste recorte. O recorte não foi compilado, executado nem testado em produção. A leitura não certifica segurança, autorização, resultados, direitos de terceiros ou licença do projeto. Texto preparado com auxílio de IA e aguardando revisão do proprietário.

O material é uma seleção documental; as demais superfícies do original não estão incluídas.
