import { nanoid } from "nanoid";
import mysql from "mysql2/promise";

const COLOMBIAN_PARTIES = [
  {
    name: "Pacto Histórico",
    acronym: "PH",
    color: "#E74C3C",
    description: "Coalición política de izquierda progresista",
    foundedYear: 2021,
  },
  {
    name: "Centro Democrático",
    acronym: "CD",
    color: "#3498DB",
    description: "Partido político conservador de derecha",
    foundedYear: 2013,
  },
  {
    name: "Partido Liberal Colombiano",
    acronym: "PLC",
    color: "#E74C3C",
    description: "Partido político liberal tradicional",
    foundedYear: 1848,
  },
  {
    name: "Partido Conservador Colombiano",
    acronym: "PCC",
    color: "#2E86AB",
    description: "Partido político conservador tradicional",
    foundedYear: 1849,
  },
  {
    name: "Alianza Verde",
    acronym: "AV",
    color: "#27AE60",
    description: "Partido político ambiental y progresista",
    foundedYear: 2010,
  },
  {
    name: "Cambio Radical",
    acronym: "CR",
    color: "#F39C12",
    description: "Partido político de centro-derecha",
    foundedYear: 1998,
  },
  {
    name: "Partido de la U",
    acronym: "PdU",
    color: "#8E44AD",
    description: "Partido político de centro",
    foundedYear: 2002,
  },
  {
    name: "Nuevo Liberalismo",
    acronym: "NL",
    color: "#C0392B",
    description: "Partido político liberal",
    foundedYear: 1979,
  },
  {
    name: "Dignidad y Compromiso",
    acronym: "DyC",
    color: "#16A085",
    description: "Movimiento político social",
    foundedYear: 2018,
  },
];

async function seedParties() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "political_intelligence",
    });

    console.log("✓ Conectado a la base de datos");

    // Limpiar partidos existentes (solo de prueba)
    await connection.execute("DELETE FROM parties WHERE name LIKE '%Test%' OR name LIKE '%Demo%'");
    console.log("✓ Partidos de prueba eliminados");

    // Insertar partidos colombianos
    for (const party of COLOMBIAN_PARTIES) {
      const id = nanoid(36);
      await connection.execute(
        "INSERT INTO parties (id, name, acronym, color, description, founded_year) VALUES (?, ?, ?, ?, ?, ?)",
        [id, party.name, party.acronym, party.color, party.description, party.foundedYear]
      );
      console.log(`✓ Insertado: ${party.name}`);
    }

    console.log("\n✅ Seeding completado exitosamente");
    console.log(`Total de partidos: ${COLOMBIAN_PARTIES.length}`);

    await connection.end();
  } catch (error) {
    console.error("❌ Error durante el seeding:", error);
    process.exit(1);
  }
}

seedParties();
