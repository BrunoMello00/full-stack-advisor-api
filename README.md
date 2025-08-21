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

## 🚀 Deploy no Render

### Pré-requisitos
- Conta no Render (gratuita)
- Repositório Git (GitHub/GitLab)

### Passos para Deploy

1. **Conecte seu repositório ao GitHub**:
```bash
git remote add origin https://github.com/seu-usuario/full-stack-advisor-api.git
git branch -M main
git push -u origin main
```

2. **Acesse o Render Dashboard**:
   - Vá para https://render.com
   - Faça login com GitHub

3. **Criar Web Service**:
   - Clique em "New +"
   - Selecione "Web Service"
   - Conecte seu repositório
   - Configure:
     - **Name**: full-stack-advisor-api
     - **Environment**: Node
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Plan**: Free

4. **Deploy automático**:
   O Render fará deploy automaticamente a cada push!

### Variáveis de Ambiente

Configure se necessário no painel do Render:
```
NODE_ENV=production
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

Use a URL do Render como servidor no Watson Orchestrate:
```
https://your-app-name.onrender.com
```

## 🔧 Desenvolvimento

- `npm start`: Produção
- `npm run dev`: Desenvolvimento com nodemon
- `npm test`: Testes (configurar conforme necessário)

## 📄 Licença

MIT
