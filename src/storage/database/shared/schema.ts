import { pgTable, serial, timestamp, varchar, text, boolean } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

// 系统表（保留，不得删除或修改）
export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 工作流配置表
export const workflowConfigs = pgTable("workflow_configs", {
	id: serial("id").primaryKey(),
	name: varchar("name", { length: 100 }).notNull(),
	apiKey: text("api_key").notNull(),
	workflowId: varchar("workflow_id", { length: 100 }),
	webhookUrl: text("webhook_url"),
	description: text("description"),
	isActive: boolean("is_active").default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 公告历史记录表
export const announcements = pgTable("announcements", {
	id: serial("id").primaryKey(),
	content: text("content").notNull(),
	markdownContent: text("markdown_content").notNull(),
	currentDate: varchar("current_date", { length: 20 }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

// 工作流执行日志表
export const workflowLogs = pgTable("workflow_logs", {
	id: serial("id").primaryKey(),
	inputDate: varchar("input_date", { length: 20 }).notNull(),
	inputConfigId: integer("input_config_id"),
	executionType: varchar("execution_type", { length: 20 }).notNull().default('manual'),
	status: varchar("status", { length: 20 }).notNull().default('pending'),
	inputParams: text("input_params"),
	outputData: text("output_data"),
	errorMessage: text("error_message"),
	executionTimeMs: integer("execution_time_ms"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

// TypeScript 类型导出
export type WorkflowConfig = typeof workflowConfigs.$inferSelect;
export type InsertWorkflowConfig = typeof workflowConfigs.$inferInsert;
export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = typeof announcements.$inferInsert;
export type WorkflowLog = typeof workflowLogs.$inferSelect;
export type InsertWorkflowLog = typeof workflowLogs.$inferInsert;
