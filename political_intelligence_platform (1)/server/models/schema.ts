import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, json, boolean, longtext } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "data_editor", "master_admin"]).default("user").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tabla de auditoría para registrar todas las acciones de data_editors
 * Cumple con requisitos de transparencia y gobernanza de datos
 */
export const auditLogs = mysqlTable("audit_logs", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("user_id").notNull(),
  actionType: mysqlEnum("action_type", ["CREATE", "UPDATE", "DELETE", "VIEW"]).notNull(),
  entityType: mysqlEnum("entity_type", ["candidate", "party", "promise", "investigation", "user"]).notNull(),
  entityId: varchar("entity_id", { length: 36 }).notNull(),
  dataBeforeJson: text("data_before_json"),
  dataAfterJson: text("data_after_json"),
  sourceJustification: text("source_justification").notNull(),
  sourceUrl: varchar("source_url", { length: 2048 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

// ============================================================================
// TABLAS PARA PLATAFORMA DE INTELIGENCIA POLÍTICA
// ============================================================================

export const parties = mysqlTable("parties", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  acronym: varchar("acronym", { length: 10 }),
  color: varchar("color", { length: 7 }),
  description: text("description"),
  foundedYear: int("founded_year"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Party = typeof parties.$inferSelect;
export type InsertParty = typeof parties.$inferInsert;

export const positions = mysqlTable("positions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  level: mysqlEnum("level", ["national", "regional", "municipal"]).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Position = typeof positions.$inferSelect;
export type InsertPosition = typeof positions.$inferInsert;

export const regions = mysqlTable("regions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  level: mysqlEnum("level", ["city", "department", "state"]).notNull(),
  country: varchar("country", { length: 100 }).default("Colombia").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Region = typeof regions.$inferSelect;
export type InsertRegion = typeof regions.$inferInsert;

export const candidates = mysqlTable("candidates", {
  id: varchar("id", { length: 36 }).primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  birthDate: varchar("birth_date", { length: 10 }),
  photoUrl: varchar("photo_url", { length: 500 }),
  bio: text("bio"),
  partyId: varchar("party_id", { length: 36 }).notNull(),
  positionId: varchar("position_id", { length: 36 }).notNull(),
  regionId: varchar("region_id", { length: 36 }).notNull(),
  politicalExperienceYears: int("political_experience_years").default(0),
  previousPositions: json("previous_positions"),
  educationLevel: mysqlEnum("education_level", ["primary", "secondary", "bachelor", "master", "phd"]),
  educationDetails: json("education_details"),
  email: varchar("email", { length: 255 }),
  website: varchar("website", { length: 500 }),
  socialMedia: json("social_media"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Candidate = typeof candidates.$inferSelect;
export type InsertCandidate = typeof candidates.$inferInsert;

// ============================================================================
// TABLAS PARA MÓDULO RAG Y PLANES DE GOBIERNO
// ============================================================================

export const governmentPlans = mysqlTable("government_plans", {
  id: varchar("id", { length: 36 }).primaryKey(),
  candidateId: varchar("candidate_id", { length: 36 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  fileUrl: varchar("file_url", { length: 500 }),
  fileKey: varchar("file_key", { length: 500 }),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type GovernmentPlan = typeof governmentPlans.$inferSelect;
export type InsertGovernmentPlan = typeof governmentPlans.$inferInsert;

export const documentChunks = mysqlTable("document_chunks", {
  id: varchar("id", { length: 36 }).primaryKey(),
  governmentPlanId: varchar("government_plan_id", { length: 36 }).notNull(),
  candidateId: varchar("candidate_id", { length: 36 }).notNull(),
  chunkIndex: int("chunk_index").notNull(),
  content: longtext("content").notNull(),
  category: mysqlEnum("category", ["economy", "health", "education", "security", "infrastructure", "environment", "social", "other"]),
  embeddingId: varchar("embedding_id", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type DocumentChunk = typeof documentChunks.$inferSelect;
export type InsertDocumentChunk = typeof documentChunks.$inferInsert;

export const governmentPlanAnalysis = mysqlTable("government_plan_analysis", {
  id: varchar("id", { length: 36 }).primaryKey(),
  governmentPlanId: varchar("government_plan_id", { length: 36 }).notNull(),
  candidateId: varchar("candidate_id", { length: 36 }).notNull(),
  summary: text("summary"),
  economyAnalysis: text("economy_analysis"),
  healthAnalysis: text("health_analysis"),
  educationAnalysis: text("education_analysis"),
  securityAnalysis: text("security_analysis"),
  infrastructureAnalysis: text("infrastructure_analysis"),
  environmentAnalysis: text("environment_analysis"),
  socialAnalysis: text("social_analysis"),
  viability: decimal("viability", { precision: 3, scale: 1 }),
  complexity: decimal("complexity", { precision: 3, scale: 1 }),
  keyHighlights: json("key_highlights"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type GovernmentPlanAnalysis = typeof governmentPlanAnalysis.$inferSelect;
export type InsertGovernmentPlanAnalysis = typeof governmentPlanAnalysis.$inferInsert;

// ============================================================================
// TABLAS PARA PROMESAS Y RESULTADOS
// ============================================================================

export const promises = mysqlTable("promises", {
  id: varchar("id", { length: 36 }).primaryKey(),
  candidateId: varchar("candidate_id", { length: 36 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  category: mysqlEnum("category", ["economy", "health", "education", "security", "infrastructure", "environment", "social", "other"]).notNull(),
  announcedDate: varchar("announced_date", { length: 10 }).notNull(),
  targetDate: varchar("target_date", { length: 10 }),
  sourceUrl: varchar("source_url", { length: 500 }),
  sourceName: varchar("source_name", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Promise = typeof promises.$inferSelect;
export type InsertPromise = typeof promises.$inferInsert;

export const promiseResults = mysqlTable("promise_results", {
  id: varchar("id", { length: 36 }).primaryKey(),
  promiseId: varchar("promise_id", { length: 36 }).notNull(),
  status: mysqlEnum("status", ["fulfilled", "partially_fulfilled", "not_fulfilled", "in_progress", "abandoned"]).notNull(),
  completionPercentage: int("completion_percentage").default(0),
  description: text("description"),
  evidenceUrl: varchar("evidence_url", { length: 500 }),
  evidenceSource: varchar("evidence_source", { length: 255 }),
  evaluationDate: varchar("evaluation_date", { length: 10 }).notNull(),
  verifiedBy: varchar("verified_by", { length: 255 }),
  verificationNotes: text("verification_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PromiseResult = typeof promiseResults.$inferSelect;
export type InsertPromiseResult = typeof promiseResults.$inferInsert;

// ============================================================================
// TABLAS PARA CHAT Y CONVERSACIONES
// ============================================================================

export const chatConversations = mysqlTable("chat_conversations", {
  id: varchar("id", { length: 36 }).primaryKey(),
  candidateId: varchar("candidate_id", { length: 36 }).notNull(),
  userId: int("user_id"),
  sessionId: varchar("session_id", { length: 100 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ChatConversation = typeof chatConversations.$inferSelect;
export type InsertChatConversation = typeof chatConversations.$inferInsert;

export const chatMessages = mysqlTable("chat_messages", {
  id: varchar("id", { length: 36 }).primaryKey(),
  conversationId: varchar("conversation_id", { length: 36 }).notNull(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  sourceChunks: json("source_chunks"),
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

// ============================================================================
// TABLAS PARA SISTEMA DE SCORING Y GAMIFICACIÓN
// ============================================================================

export const candidateScores = mysqlTable("candidate_scores", {
  id: varchar("id", { length: 36 }).primaryKey(),
  candidateId: varchar("candidate_id", { length: 36 }).notNull().unique(),
  experienceIndex: decimal("experience_index", { precision: 5, scale: 2 }).default("0"),
  complianceIndex: decimal("compliance_index", { precision: 5, scale: 2 }).default("0"),
  integrityIndex: decimal("integrity_index", { precision: 5, scale: 2 }).default("0"),
  overallScore: decimal("overall_score", { precision: 5, scale: 2 }).default("0"),
  calculatedAt: timestamp("calculated_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type CandidateScore = typeof candidateScores.$inferSelect;
export type InsertCandidateScore = typeof candidateScores.$inferInsert;

export const investigations = mysqlTable("investigations", {
  id: varchar("id", { length: 36 }).primaryKey(),
  candidateId: varchar("candidate_id", { length: 36 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["open", "closed", "dismissed", "convicted"]).notNull(),
  sourceUrl: varchar("source_url", { length: 500 }),
  sourceName: varchar("source_name", { length: 255 }),
  officialGazetteUrl: varchar("official_gazette_url", { length: 500 }),
  isVerified: boolean("is_verified").default(false),
  verificationStatus: mysqlEnum("verification_status", ["verified", "unverified", "pending"]).default("pending"),
  startDate: varchar("start_date", { length: 10 }),
  endDate: varchar("end_date", { length: 10 }),
  verdict: text("verdict"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Investigation = typeof investigations.$inferSelect;
export type InsertInvestigation = typeof investigations.$inferInsert;

export const electoralQuestionnaires = mysqlTable("electoral_questionnaires", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("user_id"),
  sessionId: varchar("session_id", { length: 100 }).notNull(),
  answers: json("answers").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ElectoralQuestionnaire = typeof electoralQuestionnaires.$inferSelect;
export type InsertElectoralQuestionnaire = typeof electoralQuestionnaires.$inferInsert;

export const electoralCompatibility = mysqlTable("electoral_compatibility", {
  id: varchar("id", { length: 36 }).primaryKey(),
  questionnaireId: varchar("questionnaire_id", { length: 36 }).notNull(),
  candidateId: varchar("candidate_id", { length: 36 }).notNull(),
  compatibilityScore: decimal("compatibility_score", { precision: 5, scale: 2 }),
  matchPercentage: decimal("match_percentage", { precision: 5, scale: 2 }),
  ranking: int("ranking"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ElectoralCompatibility = typeof electoralCompatibility.$inferSelect;
export type InsertElectoralCompatibility = typeof electoralCompatibility.$inferInsert;

export const chatResponseCache = mysqlTable("chat_response_cache", {
  id: varchar("id", { length: 36 }).primaryKey(),
  candidateId: varchar("candidate_id", { length: 36 }).notNull(),
  questionHash: varchar("question_hash", { length: 64 }).notNull(),
  question: text("question").notNull(),
  response: text("response").notNull(),
  sourceChunks: json("source_chunks"),
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  hits: int("hits").default(1),
  ttlExpires: timestamp("ttl_expires"),
  lastUsed: timestamp("last_used").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ChatResponseCache = typeof chatResponseCache.$inferSelect;
export type InsertChatResponseCache = typeof chatResponseCache.$inferInsert;

// TODO: add feature queries here as your schema grows.