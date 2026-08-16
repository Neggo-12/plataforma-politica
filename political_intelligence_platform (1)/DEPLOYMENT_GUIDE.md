# Guía de Deployment - Plataforma de Inteligencia Política

## 📋 Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Variables de Entorno](#variables-de-entorno)
3. [Configuración de Base de Datos](#configuración-de-base-de-datos)
4. [Optimización de Índices](#optimización-de-índices)
5. [Deployment en Producción](#deployment-en-producción)
6. [Monitoreo y Logs](#monitoreo-y-logs)
7. [Troubleshooting](#troubleshooting)

---

## Requisitos Previos

### Stack Tecnológico

- **Node.js**: v18.0.0 o superior
- **npm/pnpm**: v10.0.0 o superior
- **MySQL**: v8.0 o superior (o TiDB compatible)
- **OpenAI API**: Acceso a GPT-4 o Claude
- **Manus Platform**: Cuenta activa con acceso a APIs

### Dependencias Críticas

```bash
# Core
express@^4.21.2
@trpc/server@^11.6.0
drizzle-orm@^0.44.5
mysql2@^3.15.0

# PDF Processing
pdf-parse@^1.1.1

# AI/LLM
openai@^4.0.0  # O SDK equivalente

# Frontend
react@^19.2.1
@tanstack/react-query@^5.90.2
tailwindcss@^4.1.14
```

---

## Variables de Entorno

### Desarrollo

```bash
# .env.development
NODE_ENV=development

# Database
DATABASE_URL=mysql://user:password@localhost:3306/political_platform

# Manus Platform (automáticas)
BUILT_IN_FORGE_API_URL=https://api.manus.im/v1
BUILT_IN_FORGE_API_KEY=sk_your_key_here
JWT_SECRET=your_jwt_secret_here

# OAuth
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
VITE_APP_ID=your_app_id

# LLM Configuration
LLM_MODEL=gpt-4
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
LLM_TIMEOUT=30000  # 30 segundos

# RAG Configuration
RAG_CHUNK_SIZE=1000
RAG_CHUNK_OVERLAP=200
RAG_TOP_K=5

# Rate Limiting
RATE_LIMIT_WINDOW=900000  # 15 minutos
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=debug
LOG_FILE=./logs/app.log
```

### Producción

```bash
# .env.production
NODE_ENV=production

# Database (usar conexión pooled)
DATABASE_URL=mysql://user:password@prod-db.example.com:3306/political_platform?waitForConnections=true&connectionLimit=10&queueLimit=0

# Manus Platform
BUILT_IN_FORGE_API_URL=https://api.manus.im/v1
BUILT_IN_FORGE_API_KEY=sk_prod_key_here
JWT_SECRET=strong_random_secret_min_32_chars

# OAuth
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
VITE_APP_ID=prod_app_id

# LLM Configuration (más conservador)
LLM_MODEL=gpt-4
LLM_TEMPERATURE=0.5
LLM_MAX_TOKENS=1500
LLM_TIMEOUT=45000  # 45 segundos

# RAG Configuration
RAG_CHUNK_SIZE=1000
RAG_CHUNK_OVERLAP=200
RAG_TOP_K=5

# Rate Limiting (más restrictivo)
RATE_LIMIT_WINDOW=900000  # 15 minutos
RATE_LIMIT_MAX_REQUESTS=50

# Logging
LOG_LEVEL=info
LOG_FILE=/var/log/political-platform/app.log

# Security
CORS_ORIGIN=https://political-platform.example.com
SECURE_COOKIES=true
HTTPS_ONLY=true

# Performance
CACHE_TTL=3600  # 1 hora
CACHE_MAX_SIZE=1000
```

### Validación de Variables

```bash
# Script para validar variables de entorno
#!/bin/bash

required_vars=(
  "NODE_ENV"
  "DATABASE_URL"
  "BUILT_IN_FORGE_API_KEY"
  "JWT_SECRET"
  "VITE_APP_ID"
)

for var in "${required_vars[@]}"; do
  if [ -z "${!var}" ]; then
    echo "ERROR: Variable $var no está definida"
    exit 1
  fi
done

echo "✓ Todas las variables de entorno están configuradas"
```

---

## Configuración de Base de Datos

### Inicialización

```bash
# 1. Crear base de datos
mysql -u root -p -e "CREATE DATABASE political_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Aplicar migraciones
pnpm db:push

# 3. Verificar tablas
pnpm db:studio
```

### Índices para Optimización

```sql
-- Índices para búsqueda rápida de chunks
CREATE INDEX idx_document_chunks_candidate_id ON document_chunks(candidate_id);
CREATE INDEX idx_document_chunks_category ON document_chunks(category);
CREATE INDEX idx_document_chunks_government_plan_id ON document_chunks(government_plan_id);

-- Índices para chat
CREATE INDEX idx_chat_messages_conversation_id ON chat_messages(conversation_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(createdAt);
CREATE INDEX idx_chat_conversations_candidate_id ON chat_conversations(candidateId);

-- Índices para análisis
CREATE INDEX idx_government_plan_analysis_candidate_id ON government_plan_analysis(candidateId);
CREATE INDEX idx_government_plan_analysis_government_plan_id ON government_plan_analysis(governmentPlanId);

-- Índices para búsqueda full-text (opcional)
ALTER TABLE document_chunks ADD FULLTEXT INDEX ft_content (content);
ALTER TABLE chat_messages ADD FULLTEXT INDEX ft_message_content (content);
```

### Backup y Recuperación

```bash
# Backup diario
mysqldump -u user -p political_platform > backup_$(date +%Y%m%d).sql

# Restaurar desde backup
mysql -u user -p political_platform < backup_20260612.sql

# Backup automático con cron
0 2 * * * mysqldump -u user -p political_platform | gzip > /backups/political_$(date +\%Y\%m\%d).sql.gz
```

---

## Optimización de Índices

### Análisis de Queries

```bash
# Habilitar query log
SET GLOBAL general_log = 'ON';
SET GLOBAL log_output = 'TABLE';

# Ver queries lentas
SELECT * FROM mysql.general_log WHERE command_type = 'Query' ORDER BY event_time DESC LIMIT 10;

# Analizar query específica
EXPLAIN SELECT * FROM document_chunks WHERE candidate_id = 'xyz' AND category = 'health';
```

### Optimización de Búsqueda de Chunks

```sql
-- Antes: sin índice (scan completo)
SELECT * FROM document_chunks 
WHERE candidate_id = 'xyz' AND category = 'health'
LIMIT 5;

-- Después: con índice compuesto
CREATE INDEX idx_chunks_candidate_category ON document_chunks(candidate_id, category);

-- Verificar que usa índice
EXPLAIN SELECT * FROM document_chunks 
WHERE candidate_id = 'xyz' AND category = 'health'
LIMIT 5;
-- Debe mostrar "Using index"
```

---

## Deployment en Producción

### Build

```bash
# Instalar dependencias
pnpm install --prod

# Build del proyecto
pnpm build

# Verificar build
ls -la dist/
```

### Deployment con PM2

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Crear archivo de configuración
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'political-platform',
      script: './dist/index.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production'
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G'
    }
  ]
};
EOF

# Iniciar con PM2
pm2 start ecosystem.config.js

# Monitoreo
pm2 monit

# Logs
pm2 logs political-platform

# Configurar autostart
pm2 startup
pm2 save
```

### Deployment con Docker

```dockerfile
# Dockerfile
FROM node:22-alpine

WORKDIR /app

# Instalar dependencias
COPY package*.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --prod

# Copiar código
COPY dist ./dist
COPY drizzle ./drizzle

# Exponer puerto
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Iniciar aplicación
CMD ["node", "dist/index.js"]
```

```bash
# Build imagen
docker build -t political-platform:latest .

# Run contenedor
docker run -d \
  --name political-platform \
  -p 3000:3000 \
  -e DATABASE_URL="mysql://user:pass@db:3306/political_platform" \
  -e BUILT_IN_FORGE_API_KEY="sk_..." \
  --restart unless-stopped \
  political-platform:latest
```

### Deployment con Manus Platform

```bash
# Publicar desde UI
1. Ir a Management UI → Publish
2. Seleccionar checkpoint
3. Configurar variables de entorno
4. Hacer click en "Publish"

# Verificar deployment
curl https://political-platform.manus.space/health
```

---

## Monitoreo y Logs

### Estructura de Logs

```
logs/
├── app.log           # Logs generales de aplicación
├── error.log         # Errores
├── rag.log          # Logs del módulo RAG
├── llm.log          # Logs de llamadas a LLM
└── db.log           # Logs de base de datos
```

### Configuración de Logging

```typescript
// server/_core/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/app.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});
```

### Monitoreo de Performance

```bash
# Monitorear uso de recursos
watch -n 1 'ps aux | grep node'

# Monitorear conexiones a DB
mysql -u user -p -e "SHOW PROCESSLIST;"

# Monitorear LLM API usage
curl -H "Authorization: Bearer $OPENAI_API_KEY" \
  https://api.openai.com/v1/usage
```

---

## Troubleshooting

### Problema: "Cannot find package 'dotenv'"

**Solución:**
```bash
pnpm add dotenv
# O verificar que está en package.json
```

### Problema: Conexión a Base de Datos Rechazada

**Solución:**
```bash
# Verificar credenciales
mysql -u user -p -h host -e "SELECT 1;"

# Verificar firewall
telnet db.example.com 3306

# Verificar DATABASE_URL
echo $DATABASE_URL
```

### Problema: LLM API Timeout

**Solución:**
```bash
# Aumentar timeout
LLM_TIMEOUT=60000  # 60 segundos

# Verificar conectividad
curl -I https://api.openai.com

# Verificar API key
curl -H "Authorization: Bearer $OPENAI_API_KEY" \
  https://api.openai.com/v1/models
```

### Problema: Búsqueda de Chunks Lenta

**Solución:**
```bash
# Verificar índices
SHOW INDEX FROM document_chunks;

# Analizar query
EXPLAIN SELECT * FROM document_chunks WHERE candidate_id = 'xyz';

# Crear índice si falta
CREATE INDEX idx_document_chunks_candidate_id ON document_chunks(candidate_id);
```

### Problema: Rate Limiting Demasiado Restrictivo

**Solución:**
```bash
# Aumentar límite
RATE_LIMIT_MAX_REQUESTS=200

# O implementar rate limiting por usuario
# Ver: server/_core/rateLimit.ts
```

---

## Checklist de Deployment

- [ ] Variables de entorno configuradas
- [ ] Base de datos inicializada
- [ ] Índices creados
- [ ] Build completado sin errores
- [ ] Tests pasando
- [ ] Logs configurados
- [ ] Backups configurados
- [ ] Monitoreo activo
- [ ] SSL/HTTPS habilitado
- [ ] CORS configurado
- [ ] Rate limiting activo
- [ ] Health checks funcionando

---

## Contacto y Soporte

Para problemas o preguntas sobre deployment:
- Documentación: `AI_RAG_DOCUMENTATION.md`
- Issues: GitHub Issues
- Email: support@political-platform.example.com

---

**Versión:** 1.0.0  
**Última actualización:** Junio 2026
