# Calculadora de Móveis

PWA para cálculo de medidas de portas, dobradiças e gavetas para móveis.

## Funcionalidades

- Portas embutidas ou sobrepostas;
- folgas, sobreposições, MDF, caneco e distribuição sugerida de dobradiças;
- gavetas com cálculo separado da caixa e da frente;
- abas, cálculo automático e validação de combinações inviáveis;
- persistência local, presets nomeados e exportação/importação JSON;
- status offline e aviso de atualização do PWA;
- exportação das medidas por área de transferência;
- impressão;
- funcionamento offline após o primeiro carregamento;
- instalação como aplicativo em navegadores compatíveis.

## Testes

```bash
node --test tests/calculations.test.mjs
```

## Executar localmente

Sirva a pasta por HTTP (não abra apenas o arquivo por `file://`):

```bash
python -m http.server 8080
```

Acesse `http://localhost:8080`. Para publicar no GitHub Pages, use o workflow incluído em `.github/workflows/pages.yml`.

## Publicação no GitHub Pages

1. Crie um repositório público e envie o conteúdo desta pasta para a branch `main`.
2. No GitHub, abra **Settings > Pages**.
3. Em **Build and deployment > Source**, selecione **GitHub Actions**.
4. Execute ou aguarde o workflow **Deploy GitHub Pages**.
5. O endereço será exibido em **Settings > Pages** (normalmente `https://USUARIO.github.io/REPOSITORIO/`).

HTTPS é necessário para instalação PWA e para o service worker. As medidas exibidas são referências de projeto e devem ser conferidas com as fichas técnicas dos fabricantes e com o projeto real.
