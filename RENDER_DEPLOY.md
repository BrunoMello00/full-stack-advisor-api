# Guia de Deploy no Render

## 🌟 Por que Render?

- ✅ **Totalmente gratuito** para uso básico
- ✅ **Deploy automático** via GitHub
- ✅ **SSL gratuito** (HTTPS)
- ✅ **Sem necessidade de cartão de crédito**
- ✅ **Logs em tempo real**

## 🚀 Passo a Passo Completo

### 1. Preparar Repositório GitHub

Se ainda não fez, envie seu código para o GitHub:

```bash
# Criar repositório no GitHub primeiro (github.com)
git remote add origin https://github.com/SEU-USUARIO/full-stack-advisor-api.git
git branch -M main
git push -u origin main
```

### 2. Configurar no Render

1. **Acesse**: https://render.com
2. **Faça login** com sua conta GitHub
3. **Clique em "New +"** → **"Web Service"**
4. **Conecte seu repositório** GitHub
5. **Configure os settings**:

```yaml
Name: full-stack-advisor-api
Environment: Node
Region: Oregon (US West) - mais próximo
Branch: main
Build Command: npm install
Start Command: npm start
```

6. **Plano**: Selecione **"Free"** (US$0/mês)

### 3. Configurações Avançadas (Opcional)

**Environment Variables** (se necessário):
```
NODE_ENV=production
```

**Auto-Deploy**: ✅ Ativado (deploy automático a cada push)

### 4. Deploy!

Clique em **"Create Web Service"** e aguarde o deploy (3-5 minutos).

## 🔗 URLs Após Deploy

- **Sua API**: `https://full-stack-advisor-api.onrender.com`
- **Health Check**: `https://full-stack-advisor-api.onrender.com/`
- **Dashboard Render**: https://dashboard.render.com

## 🛠️ Comandos Úteis

### Testar Localmente
```bash
npm run dev  # http://localhost:3000
```

### Fazer Mudanças
```bash
git add .
git commit -m "Update API"
git push origin main  # Deploy automático!
```

### Ver Logs no Render
1. Acesse dashboard.render.com
2. Clique no seu service
3. Vá na aba "Logs"

## 🎯 Próximos Passos

1. ✅ Fazer push para GitHub
2. ✅ Configurar no Render
3. ✅ Testar endpoints
4. ✅ Configurar no Watson Orchestrate

## 📋 Checklist de Deploy

- [ ] Código no GitHub
- [ ] Service criado no Render
- [ ] Deploy bem-sucedido
- [ ] Health check funcionando
- [ ] Endpoints testados
- [ ] URL configurada no Watson Orchestrate

## 🆘 Troubleshooting

**Deploy falhando?**
- Verifique se `package.json` tem `"start": "node server.js"`
- Confira se todas as dependências estão no `package.json`
- Veja os logs no dashboard do Render

**API não responde?**
- Confirme se o servidor usa `process.env.PORT`
- Teste localmente primeiro
- Verifique os logs de erro
