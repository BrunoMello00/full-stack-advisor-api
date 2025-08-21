# Full-Stack Code Advisor API

API para integração do agente Watson Orchestrate "Full-Stack Code Advisor" com ferramentas de desenvolvimento.

## 🚀 Funcionalidades

- **Refatoração de Código**: Melhora qualidade e segurança do código
- **Busca Stack Overflow**: Encontra soluções para problemas específicos
- **Informações NPM**: Dados detalhados sobre pacotes JavaScript
- **Busca GitHub**: Repositórios e exemplos de código
- **Compatibilidade Web**: Verifica suporte de features em navegadores

## 🛠️ Tecnologias

- Node.js 18+
- Express.js
- Axios para requisições HTTP
- Helmet para segurança
- Rate limiting para proteção

## 📋 Endpoints

### GET /
Health check da API

### POST /refactor
Refatora código com melhorias de qualidade e segurança
```json
{
  "language": "javascript",
  "code": "var x = 1; if (x == 1) console.log('hello');"
}
```

### GET /stackoverflow-search?q=query
Busca soluções no Stack Overflow

### GET /npm-package/:packageName
Informações detalhadas de pacotes NPM

### GET /github-search?q=query&language=javascript
Busca repositórios no GitHub

### GET /browser-compatibility/:feature
Verifica compatibilidade de features web

## 🚀 Deploy no Heroku

### Pré-requisitos
- Conta no Heroku
- Heroku CLI instalado
- Git configurado

### Passos para Deploy

1. **Login no Heroku CLI**:
```bash
heroku login
```

2. **Inicializar Git** (se necessário):
```bash
git init
git add .
git commit -m "Initial commit"
```

3. **Criar app no Heroku**:
```bash
heroku create your-app-name
```

4. **Deploy**:
```bash
git push heroku main
```

5. **Verificar logs**:
```bash
heroku logs --tail
```

### Variáveis de Ambiente

Configure se necessário:
```bash
heroku config:set NODE_ENV=production
```

## 🧪 Testando Localmente

1. **Instalar dependências**:
```bash
npm install
```

2. **Executar em modo desenvolvimento**:
```bash
npm run dev
```

3. **Testar endpoints**:
```bash
curl http://localhost:3000/
```

## 📝 Configuração Watson Orchestrate

Use a URL do Heroku como servidor no Watson Orchestrate:
```
https://your-app-name.herokuapp.com
```

## 🔧 Desenvolvimento

- `npm start`: Produção
- `npm run dev`: Desenvolvimento com nodemon
- `npm test`: Testes (configurar conforme necessário)

## 📄 Licença

MIT
