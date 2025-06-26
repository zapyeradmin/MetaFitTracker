import { db } from "../server/db";
import { users } from "../shared/schema";
import { hashPassword } from "../server/auth";
import { eq } from "drizzle-orm";

const SUPERADMIN_EMAIL = "admin@metafit.ai";
const SUPERADMIN_PASSWORD = "MetaFit@2025!";

async function createSuperAdmin() {
  try {
    console.log("🔧 Verificando se Super Admin já existe...");
    
    // Verificar se o super admin já existe
    const existingAdmin = await db
      .select()
      .from(users)
      .where(eq(users.email, SUPERADMIN_EMAIL));

    if (existingAdmin.length > 0) {
      console.log("✅ Super Admin já existe!");
      console.log(`📧 Email: ${SUPERADMIN_EMAIL}`);
      console.log(`🔐 Senha: ${SUPERADMIN_PASSWORD}`);
      return;
    }

    console.log("🔨 Criando Super Admin...");
    
    // Hash da senha
    const hashedPassword = await hashPassword(SUPERADMIN_PASSWORD);
    
    // Criar super admin
    const [superAdmin] = await db
      .insert(users)
      .values({
        id: crypto.randomUUID(),
        email: SUPERADMIN_EMAIL,
        password: hashedPassword,
        firstName: "Super",
        lastName: "Admin",
        role: "superadmin",
      })
      .returning();

    console.log("🎉 Super Admin criado com sucesso!");
    console.log("📋 Credenciais:");
    console.log(`📧 Email: ${SUPERADMIN_EMAIL}`);
    console.log(`🔐 Senha: ${SUPERADMIN_PASSWORD}`);
    console.log(`👤 ID: ${superAdmin.id}`);
    console.log(`🏷️  Role: ${superAdmin.role}`);
    
  } catch (error) {
    console.error("❌ Erro ao criar Super Admin:", error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

createSuperAdmin();