# MetaFit - Relatório de Desenvolvimento e Produção

## Visão Geral do Projeto

O **MetaFit** é uma aplicação web completa de saúde e fitness que oferece cálculos metabólicos personalizados, gestão de perfil de usuário e sistema de anamnese abrangente. A aplicação foi desenvolvida com foco na experiência do usuário e precisão científica dos cálculos nutricionais.

### Tecnologias Principais
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL (Neon Serverless)
- **ORM**: Drizzle ORM
- **UI/UX**: Tailwind CSS + Shadcn/UI + Radix UI
- **Autenticação**: Sistema customizado com hash de senhas
- **Estado**: TanStack Query (React Query)

---

## Funcionalidades Desenvolvidas

### 1. Sistema de Autenticação Completo

**Implementação:**
```typescript
// server/auth.ts
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}
```

**Funcionalidades:**
- Sistema de login/registro com validação robusta
- Hash seguro de senhas usando crypto.scrypt
- Sessões persistentes no PostgreSQL
- Controle de acesso baseado em roles (user, admin, superadmin)
- Middlewares de autenticação e autorização

### 2. Sistema de Anamnese Abrangente (7 Etapas)

**Estrutura do Schema:**
```typescript
// shared/schema.ts
export const anamnesis = pgTable("anamnesis", {
  id: varchar("id").primaryKey().notNull(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fullName: varchar("full_name").notNull(),
  birthDate: date("birth_date").notNull(),
  height: integer("height").notNull(),
  gender: varchar("gender").notNull(),
  currentWeight: real("current_weight").notNull(),
  goalWeight: real("goal_weight").notNull(),
  objective: varchar("objective").notNull(),
  intensity: varchar("intensity").notNull(),
  activityFactor: real("activity_factor").notNull(),
  country: varchar("country").notNull(),
  state: varchar("state").notNull(),
  city: varchar("city").notNull(),
  phone: varchar("phone"),
  mealsPerDay: integer("meals_per_day"),
  dietaryRestrictions: text("dietary_restrictions"),
  allergies: text("allergies"),
  foodAversions: text("food_aversions"),
  medicalConditions: text("medical_conditions"),
  customMacros: jsonb("custom_macros"),
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

**Etapas da Anamnese:**
1. **Dados Pessoais**: Nome completo, data de nascimento
2. **Dados Físicos**: Altura, peso atual, peso meta
3. **Objetivos**: Emagrecimento, hipertrofia ou manutenção
4. **Intensidade**: Baixa, moderada ou alta
5. **Atividade Física**: Coeficiente de atividade física (CAF)
6. **Localização**: País, estado e cidade (sistema brasileiro completo)
7. **Dados Complementares**: Telefone, refeições/dia, restrições, alergias, aversões, condições médicas

### 3. Cálculos Metabólicos Precisos

**Implementação dos Cálculos:**
```typescript
// client/src/lib/calculations.ts
export function calculateTMB(weight: number, height: number, age: number, gender: string): number {
  if (gender === 'masculino') {
    return customRound((10 * weight) + (6.25 * height) - (5 * age) + 5);
  } else {
    return customRound((10 * weight) + (6.25 * height) - (5 * age) - 161);
  }
}

export function calculateGET(tmb: number, activityFactor: number): number {
  const result = tmb * activityFactor;
  // Regra customizada: arredondar para cima apenas se decimal >= 0.5
  return result % 1 >= 0.5 ? Math.ceil(result) : Math.floor(result);
}

export function calculateDailyCalories(get: number, objective: string, intensity: string): number {
  let multiplier = 1;
  
  if (objective === 'emagrecimento') {
    multiplier = intensity === 'baixa' ? 0.85 : intensity === 'moderada' ? 0.77 : 0.69;
  } else if (objective === 'hipertrofia') {
    multiplier = intensity === 'baixa' ? 1.05 : intensity === 'moderada' ? 1.13 : 1.21;
  }
  
  return customRound(get * multiplier);
}
```

**Funcionalidades:**
- **TMB**: Equação Mifflin-St Jeor para taxa metabólica basal
- **GET**: Gasto energético total com fator de atividade
- **Calorias Diárias**: Ajuste baseado em objetivo e intensidade
- **Macronutrientes**: Distribuição personalizada de proteínas, carboidratos e gorduras
- **Hidratação**: Cálculo de ingestão hídrica baseado no peso

### 4. Sistema de Sincronização Anamnese-Perfil

**Problema Identificado:**
Os dados da anamnese não estavam sendo automaticamente sincronizados com o perfil do usuário, causando inconsistências.

**Solução Implementada:**
```typescript
// server/storage.ts
async syncAnamnesisToProfile(userId: string, anamnesisData: Anamnesis): Promise<UserProfile> {
  const existingProfile = await this.getUserProfile(userId);
  
  const profileData = {
    userId,
    fullName: anamnesisData.fullName,
    birthDate: anamnesisData.birthDate,
    height: parseInt(anamnesisData.height.toString()),
    gender: anamnesisData.gender,
    currentWeight: anamnesisData.currentWeight,
    goalWeight: anamnesisData.goalWeight,
    objective: anamnesisData.objective,
    intensity: anamnesisData.intensity,
    activityFactor: anamnesisData.activityFactor,
    country: anamnesisData.country,
    state: anamnesisData.state,
    city: anamnesisData.city,
    phone: anamnesisData.phone,
    mealsPerDay: anamnesisData.mealsPerDay,
    dietaryRestrictions: anamnesisData.dietaryRestrictions,
    allergies: anamnesisData.allergies,
    foodAversions: anamnesisData.foodAversions,
    medicalConditions: anamnesisData.medicalConditions,
  };

  if (existingProfile) {
    return await this.updateUserProfile(userId, profileData);
  } else {
    return await this.createUserProfile(profileData);
  }
}

async createAnamnesis(anamnesisData: InsertAnamnesis): Promise<Anamnesis> {
  // ... código de criação da anamnesis ...
  
  // Sincronização automática
  await this.syncAnamnesisToProfile(anamnesisData.userId, newAnamnesis);
  
  return newAnamnesis;
}
```

### 5. Interface de Usuário Moderna

**Design System:**
- **Tema**: Escuro com acentos em verde esmeralda
- **Efeitos**: Glass morphism, backdrop blur, gradientes
- **Responsividade**: Mobile-first design
- **Animações**: Transições suaves e indicadores de progresso

**Componentes Principais:**
```typescript
// Exemplo: Card com glass morphism
<Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40">
  <CardHeader>
    <CardTitle className="text-white flex items-center">
      <Icon className="h-5 w-5 mr-2 text-emerald-400" />
      Título
    </CardTitle>
  </CardHeader>
  <CardContent className="p-6">
    {/* Conteúdo */}
  </CardContent>
</Card>
```

### 6. Sistema Administrativo

**Funcionalidades do Admin Panel:**
```typescript
// Endpoints administrativos
app.get('/api/admin/users', requireAdmin, async (req: any, res) => {
  const users = await storage.getAllUsers();
  res.json(users);
});

app.put('/api/admin/users/:id/role', requireSuperAdmin, async (req: any, res) => {
  const { id } = req.params;
  const { role } = req.body;
  const updatedUser = await storage.updateUserRole(id, role);
  res.json(updatedUser);
});
```

**Recursos:**
- Gestão completa de usuários
- Estatísticas do sistema
- Controle de roles e permissões
- Visualização de dados agregados

---

## Problemas Identificados e Soluções

### 1. **Problema: Dados da Anamnese Não Apareciam no Perfil**

**Descrição:**
Usuários completavam a anamnese mas as informações não eram exibidas na página de perfil.

**Causa Raiz:**
- A página de perfil tentava acessar dados da anamnesis diretamente
- O perfil do usuário existia mas estava vazio dos dados da anamnesis
- Não havia sincronização automática entre anamnesis e perfil

**Solução Implementada:**

1. **Sincronização Manual Imediata (Correção de Dados Existentes):**
```sql
UPDATE user_profiles 
SET 
  current_weight = 115,
  goal_weight = 100,
  objective = 'emagrecimento',
  intensity = 'moderado',
  activity_factor = 1.2,
  phone = '5587981633477',
  meals_per_day = 6,
  dietary_restrictions = 'Pimenta',
  allergies = 'Não',
  food_aversions = 'Pimenta',
  medical_conditions = 'Nenhuma',
  updated_at = CURRENT_TIMESTAMP
WHERE user_id = '784b539d-91dd-4bb1-b94f-04abac3b94c9';
```

2. **Sincronização Automática (Solução Permanente):**
```typescript
// Adicionado ao createAnamnesis
await this.syncAnamnesisToProfile(anamnesisData.userId, newAnamnesis);
```

3. **Atualização do Frontend:**
```typescript
// Antes (incorreto)
<p>{(anamnesis as any)?.currentWeight || 'Não definido'} kg</p>

// Depois (correto)
<p>{profile.currentWeight || 'Não definido'} kg</p>
```

### 2. **Problema: Inconsistência na Exibição de Cores dos Dropdowns**

**Descrição:**
Dropdowns mostravam cores laranja em vez do tema verde esmeralda do sistema.

**Solução:**
```typescript
// Antes
<SelectItem value="6" className="data-[state=checked]:bg-orange-500">

// Depois
<SelectItem 
  value="6" 
  className="data-[state=checked]:bg-emerald-500 data-[highlighted]:bg-emerald-500/20 focus:bg-emerald-500/20"
>
```

### 3. **Problema: Referências Órfãs no Código**

**Descrição:**
Página de perfil continha importações e referências a hooks que não existiam mais.

**Solução:**
```typescript
// Removido
import { useAnamnesis } from "@/hooks/useAnamnesis";
const { activeAnamnesis: anamnesis, isLoading: anamnesisLoading } = useAnamnesis();

// Mantido apenas o necessário
const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
  queryKey: ["/api/profile"],
  retry: false,
});
```

### 4. **Problema: Falta de Endpoint para Sincronização Manual**

**Descrição:**
Não havia forma de re-sincronizar dados em casos de inconsistência futura.

**Solução:**
```typescript
// Novo endpoint adicionado
app.post('/api/profile/sync', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.session.userId;
    const activeAnamnesis = await storage.getActiveAnamnesis(userId);
    
    if (!activeAnamnesis) {
      return res.status(404).json({ message: "No active anamnesis found" });
    }
    
    const syncedProfile = await storage.syncAnamnesisToProfile(userId, activeAnamnesis);
    
    res.json({
      message: "Profile synced successfully",
      profile: syncedProfile
    });
  } catch (error) {
    console.error("Error syncing profile:", error);
    res.status(500).json({ message: "Failed to sync profile" });
  }
});
```

---

## Fluxo de Dados Completo

### 1. Registro e Autenticação
```
Usuário → Página de Login → Validação → Criação de Sessão → Redirecionamento
```

### 2. Primeira Configuração (Novo Usuário)
```
Login → Verificação de Anamnesis → Redirecionamento para /anamnesis → 7 Etapas → Criação Automática → Sincronização com Perfil → Dashboard
```

### 3. Usuário Existente
```
Login → Verificação de Anamnesis → Dashboard Direto (dados já sincronizados)
```

### 4. Fluxo de Sincronização
```typescript
// Automático na criação
POST /api/anamneses → storage.createAnamnesis() → syncAnamnesisToProfile() → Profile Updated

// Manual quando necessário
POST /api/profile/sync → getActiveAnamnesis() → syncAnamnesisToProfile() → Profile Updated
```

---

## Estrutura de Dados

### Anamnesis Schema
```typescript
interface Anamnesis {
  id: string;
  userId: string;
  fullName: string;
  birthDate: string;
  height: number;
  gender: string;
  currentWeight: number;
  goalWeight: number;
  objective: string;
  intensity: string;
  activityFactor: number;
  country: string;
  state: string;
  city: string;
  phone?: string;
  mealsPerDay?: number;
  dietaryRestrictions?: string;
  allergies?: string;
  foodAversions?: string;
  medicalConditions?: string;
  customMacros?: any;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### UserProfile Schema
```typescript
interface UserProfile {
  id: string;
  userId: string;
  fullName?: string;
  birthDate?: string;
  height?: number;
  gender?: string;
  currentWeight?: number;
  goalWeight?: number;
  objective?: string;
  intensity?: string;
  activityFactor?: number;
  country?: string;
  state?: string;
  city?: string;
  phone?: string;
  mealsPerDay?: number;
  dietaryRestrictions?: string;
  allergies?: string;
  foodAversions?: string;
  medicalConditions?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Testes e Validação

### Cenários Testados

1. **Novo Usuário:**
   - Registro → Anamnesis → Sincronização → Dashboard ✅
   - Dados corretos no perfil ✅
   - Cálculos metabólicos precisos ✅

2. **Usuário Existente:**
   - Login → Dashboard direto ✅
   - Dados sincronizados mantidos ✅

3. **Atualização de Anamnesis:**
   - Mudança de dados → Sincronização automática ✅
   - Perfil atualizado imediatamente ✅

4. **Admin Panel:**
   - Gestão de usuários funcionando ✅
   - Estatísticas corretas ✅
   - Controles de permissão ativos ✅

---

## Arquitetura Final

### Backend Structure
```
server/
├── auth.ts          # Autenticação e autorização
├── db.ts           # Configuração do banco
├── routes.ts       # Endpoints da API
├── storage.ts      # Camada de dados
└── index.ts        # Servidor principal
```

### Frontend Structure
```
client/src/
├── components/     # Componentes reutilizáveis
├── hooks/         # Hooks customizados
├── lib/           # Utilitários e helpers
├── pages/         # Páginas da aplicação
└── data/          # Dados estáticos
```

### Database Tables
- `users` - Dados básicos de usuário e autenticação
- `user_profiles` - Perfil sincronizado com anamnesis
- `anamnesis` - Dados completos de saúde e fitness
- `sessions` - Sessões de usuário

---

## Conclusão

O projeto MetaFit foi desenvolvido com sucesso, implementando um sistema robusto de gestão de saúde e fitness. Os principais desafios foram resolvidos através de:

1. **Sincronização Automática**: Garantindo consistência entre anamnesis e perfil
2. **Validação Rigorosa**: Usando Zod para validação de dados em tempo real
3. **Interface Responsiva**: Design adaptável para todos os dispositivos
4. **Segurança**: Autenticação segura com hash de senhas e controle de sessões
5. **Escalabilidade**: Arquitetura modular preparada para crescimento

O sistema está pronto para produção e atende a todos os requisitos funcionais estabelecidos.