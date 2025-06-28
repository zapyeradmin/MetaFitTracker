# PRD: Sistema de Sugestão de Alimentos Equivalentes

- **Documento:** equivalencia_de_alimentos.md
- **Versão:** 1.0
- **Data:** 28 de Junho de 2025
- **Autor:** MetaFit

---

## 1. Visão Geral e Objetivo

### 1.1. Objetivo Principal
Enriquecer a experiência de criação de planos alimentares no MetaFit, oferecendo aos usuários sugestões inteligentes e automáticas de alimentos equivalentes. O objetivo é proporcionar flexibilidade e variedade à dieta sem comprometer as metas nutricionais (calorias e macronutrientes) estabelecidas.

### 1.2. Problema a ser Resolvido
Usuários frequentemente sentem monotonia ao seguir um plano alimentar restrito, o que diminui a adesão a longo prazo. Além disso, a indisponibilidade de um alimento específico pode fazer com que o usuário abandone a dieta do dia.

### 1.3. Solução Proposta
Implementar um sistema que, ao adicionar um alimento a uma refeição, sugere automaticamente de 1 a 2 alternativas da mesma categoria. O sistema deverá calcular a porção exata do alimento substituto para que seu valor nutricional seja o mais próximo possível do alimento original, com base na porção inserida pelo usuário.

---

## 2. Personas e Casos de Uso

### 2.1. Persona
- **Nome:** Juliana, 28 anos.
- **Objetivo:** Perda de peso e reeducação alimentar.
- **Dores:** "Eu sempre desisto das dietas porque enjoo de comer frango grelhado e batata doce todos os dias. Queria ter outras opções fáceis sem estragar meus resultados."

### 2.2. Caso de Uso
1.  **Contexto:** Juliana está montando seu almoço no "Meu Plano Alimentar".
2.  **Ação:** Ela adiciona `120g` de `Frango, peito, sem pele, grelhado`.
3.  **Resultado no Sistema:** Imediatamente abaixo do item "Frango" adicionado, o MetaFit exibe uma nova seção chamada **"Sugestões de Troca"**.
4.  **Sugestões:**
    * "Você pode trocar por: **137g** de **Peixe Tilápia, Filé, Grelhado**"
    * "Ou pode trocar por: **110g** de **Carne Bovina, Patinho, Moido, Sem Óleo**"
5.  **Benefício para Juliana:** Ela percebe que pode variar sua proteína principal sem precisar fazer cálculos complexos, sentindo-se mais motivada e no controle da sua dieta.

---

## 3. Requisitos Funcionais (RF)

| ID | Requisito | Descrição Detalhada |
| :-- | :--- | :--- |
| RF1 | **Gatilho de Sugestão** | O sistema deve disparar a lógica de equivalência sempre que um alimento for adicionado a uma refeição no construtor de planos. |
| RF2 | **Filtragem de Candidatos** | O sistema deve buscar por alimentos candidatos à equivalência que pertençam à **mesma categoria** do alimento original. O próprio alimento original deve ser excluído da lista de candidatos. |
| RF3 | **Cálculo de Porção Equivalente** | Para cada candidato, o sistema deve calcular a nova porção (em gramas) necessária para igualar o macronutriente principal do alimento original. |
| RF4 | **Cálculo de Similaridade** | Após ajustar a porção, o sistema deve calcular um "score de similaridade" que avalia quão próximos os outros macronutrientes e as calorias totais estão do alvo. |
| RF5 | **Seleção e Exibição** | O sistema deve ranquear os candidatos pelo melhor "score" (menor diferença) e exibir os **2 melhores** resultados na interface do usuário. |
| RF6 | **Apresentação na UI** | As sugestões devem ser exibidas de forma clara e concisa na UI, abaixo do alimento adicionado, contendo o nome do alimento equivalente e a porção ajustada. |

---

## 4. A Lógica de Equivalência (O Coração da Feature)

Esta lógica deve ser implementada no backend para garantir performance e consistência.

### 4.1. Definição do Macronutriente Principal por Categoria

A base do cálculo é equiparar o macronutriente mais relevante da categoria.

- **Categorias "Proteínas", "Carnes", "Laticínios", "Ovos":** O macro principal é a **Proteína**.
- **Categorias "Carboidratos", "Cereais", "Grãos", "Raízes", "Frutas":** O macro principal é o **Carboidrato**.
- **Categorias "Gorduras e Óleos", "Oleaginosas", "Sementes":** O macro principal é a **Gordura**.
- **Outras Categorias ("Verduras", "Bebidas", etc.):** O macro principal são as **Calorias**.

### 4.2. Algoritmo Detalhado (Passo a Passo)

`// Pseudocódigo da lógica a ser implementada no backend`

```typescript
function getEquivalentFoods(originalFoodId: number, originalQuantity: number): SuggestedFood[] {
  // Passo 1: Obter dados do alimento original e calcular os valores alvo
  const originalFood = db.foods.findById(originalFoodId);
  const targetCalories = (originalFood.calories / 100) * originalQuantity;
  const targetProteins = (originalFood.proteins / 100) * originalQuantity;
  const targetCarbs = (originalFood.carbohydrates / 100) * originalQuantity;
  const targetFats = (originalFood.fats / 100) * originalQuantity;

  // Passo 2: Filtrar candidatos
  const candidates = db.foods.findByCategory(originalFood.category)
                         .filter(food => food.id !== originalFoodId);

  const scoredCandidates = [];

  for (const candidate of candidates) {
    // Passo 3: Calcular a porção equivalente
    let newPortion = 100;
    const primaryMacro = getPrimaryMacroForCategory(originalFood.category);
    let targetMacroValue;
    let candidateMacroValuePer100g;

    // Define os valores alvo e do candidato com base no macro principal
    if (primaryMacro === 'proteins' && candidate.proteins > 0) {
      targetMacroValue = targetProteins;
      candidateMacroValuePer100g = candidate.proteins;
    } else if (primaryMacro === 'carbohydrates' && candidate.carbohydrates > 0) {
      targetMacroValue = targetCarbs;
      candidateMacroValuePer100g = candidate.carbohydrates;
    } else if (primaryMacro === 'fats' && candidate.fats > 0) {
        targetMacroValue = targetFats;
        candidateMacroValuePer100g = candidate.fats;
    } else { // Fallback para calorias
        targetMacroValue = targetCalories;
        candidateMacroValuePer100g = candidate.calories;
    }
    
    // Calcula a nova porção para equiparar o macro principal
    if (candidateMacroValuePer100g > 0) {
        newPortion = (targetMacroValue / candidateMacroValuePer100g) * 100;
    }

    // Passo 4: Calcular o "Score de Similaridade"
    const newCalories = (candidate.calories / 100) * newPortion;
    const newProteins = (candidate.proteins / 100) * newPortion;
    const newCarbs = (candidate.carbohydrates / 100) * newPortion;
    const newFats = (candidate.fats / 100) * newPortion;

    // Calcula a diferença percentual ponderada (menor é melhor)
    const diffCalories = Math.abs(newCalories - targetCalories) / targetCalories;
    const diffProteins = Math.abs(newProteins - targetProteins) / targetProteins;
    const diffCarbs = Math.abs(newCarbs - targetCarbs) / targetCarbs;
    const diffFats = Math.abs(newFats - targetFats) / targetFats;
    
    // Pesos: Calorias são muito importantes, e os outros macros também.
    // O macro principal terá diff próxima de zero, então não precisa de peso alto.
    const score = (diffCalories * 0.4) + (diffProteins * 0.2) + (diffCarbs * 0.2) + (diffFats * 0.2);

    scoredCandidates.push({
      food: candidate,
      calculatedPortion: Math.round(newPortion),
      score: isNaN(score) ? Infinity : score, // Evita NaN se o alvo for 0
    });
  }

  // Passo 5: Selecionar e retornar os melhores
  return scoredCandidates
    .sort((a, b) => a.score - b.score) // Ordena pelo menor score
    .slice(0, 2); // Pega os 2 melhores
}

## 5. Implementação Técnica

### 5.1. Backend (Node.js/Express)

Nova Rota em 'server/routes.ts'

// ... imports

app.post("/api/foods/equivalents", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const { foodId, quantity } = req.body;

    if (!foodId || !quantity) {
      return res.status(400).json({ message: "foodId e quantity são obrigatórios." });
    }

    // A lógica do `getEquivalentFoods` seria chamada aqui,
    // provavelmente dentro de um método em `server/storage.ts`
    const equivalents = await storage.getEquivalentFoods(foodId, quantity);

    res.json(equivalents);
  } catch (error) {
    console.error("Erro ao buscar equivalentes:", error);
    res.status(500).json({ message: "Falha ao buscar alimentos equivalentes." });
  }
});

### 5.2. Frontend (React)

Modificação em 'client/src/pages/MealPlans.tsx' (ou componente filho)

### 5.2.1. Estado para armazenar as sugestões:

// No componente que gerencia a adição de alimentos
const [equivalents, setEquivalents] = useState<Record<string, any[]>>({}); // Armazena por um ID único do item da refeição

### 5.2.2. Função para buscar equivalentes após adicionar um alimento:

const handleAddFoodToMeal = async (mealIndex, food, quantity) => {
  // ... lógica existente para adicionar o alimento ao plano ...
  const foodItemId = `${mealIndex}-${food.id}-${Date.now()}`; // Cria um ID único

  // Chama a nova API
  const response = await fetch('/api/foods/equivalents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', /*...auth headers*/ },
    body: JSON.stringify({ foodId: food.id, quantity: quantity })
  });
  const suggestions = await response.json();

  // Armazena as sugestões no estado, associadas ao ID do item
  setEquivalents(prev => ({ ...prev, [foodItemId]: suggestions }));
};

### 5.2.3. Renderização das sugestões na UI:

// Dentro do `map` que renderiza os alimentos da refeição
<div>
  {/*... Exibição do alimento adicionado ...*/}

  {/* Seção de Equivalências */}
  {equivalents[foodItemId] && equivalents[foodItemId].length > 0 && (
    <div className="mt-3 ml-4 p-3 bg-slate-800/50 border-l-2 border-emerald-500 rounded-r-lg">
      <h5 className="text-xs font-bold text-emerald-300 tracking-wider">SUGESTÕES DE TROCA</h5>
      <ul className="mt-2 space-y-1">
        {equivalents[foodItemId].map((eq, index) => (
          <li key={index} className="text-sm text-slate-300">
            <span className="font-semibold text-white">{`${eq.calculatedPortion}g`}</span> de {eq.food.name}
          </li>
        ))}
      </ul>
    </div>
  )}
</div>

## 6. Design da Interface (UI/UX)

* Layout: A seção de sugestões deve ser visualmente aninhada ou conectada ao alimento original.

* Estilo: Usar um fundo sutilmente diferente (bg-slate-800/50), com uma borda de destaque (border-emerald-500) para chamar a atenção sem ser intrusivo.

* Tipografia: Um título claro ("SUGESTÕES DE TROCA") e texto legível, destacando a nova porção.

* Ícone: Considerar adicionar um ícone de "troca" ou "reciclagem" (<Repeat /> do Lucide) ao lado do título da seção.

## 7. Critérios de Aceitação

* [ ] Ao adicionar um alimento, a API /api/foods/equivalents é chamada.

* [ ] A API retorna um array com até 2 alimentos equivalentes.

* [ ] Os alimentos retornados são da mesma categoria do original.

* [ ] Cada alimento retornado possui uma calculatedPortion ajustada.

* [ ] As sugestões são exibidas corretamente na UI, abaixo do item correspondente.

* [ ] Se não houver equivalentes válidos, nada é exibido.

* [ ] O cálculo funciona corretamente para diferentes categorias (proteínas, carboidratos, etc.).

* [ ] A funcionalidade é responsiva e funciona bem em dispositivos móveis.

## 8. Próximos Passos (Melhorias Futuras)

* Botão "Substituir": Adicionar um botão ao lado de cada sugestão que, ao ser clicado, substitui o alimento original pelo equivalente com a porção já ajustada.

* Preferências do Usuário: Permitir que o usuário personalize a busca por equivalentes (ex: "preferir opções veganas", "evitar alimentos de alto custo").

* Equivalência Cruzada: Explorar a possibilidade de sugerir equivalentes de categorias diferentes, mas com perfis nutricionais similares (ex: 1 scoop de Whey Protein como equivalente a 100g de Frango).