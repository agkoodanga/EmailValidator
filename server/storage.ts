import { 
  type Project, 
  type InsertProject,
  type ValidationResult,
  type InsertValidationResult,
  type ApiKey,
  type InsertApiKey,
  type EmailValidationResponse,
  type WebSearchResult,
  type ProcessingProgress
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Projects
  getProject(id: string): Promise<Project | undefined>;
  getAllProjects(): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  // Validation Results
  getValidationResult(id: string): Promise<ValidationResult | undefined>;
  getValidationResultsByProject(projectId: string): Promise<ValidationResult[]>;
  createValidationResult(result: InsertValidationResult): Promise<ValidationResult>;

  // API Keys
  getApiKey(): Promise<ApiKey | undefined>;
  saveApiKey(apiKey: InsertApiKey): Promise<ApiKey>;
}

export class MemStorage implements IStorage {
  private projects: Map<string, Project>;
  private validationResults: Map<string, ValidationResult>;
  private apiKeys: Map<string, ApiKey>;

  constructor() {
    this.projects = new Map();
    this.validationResults = new Map();
    this.apiKeys = new Map();
  }

  // Projects
  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async getAllProjects(): Promise<Project[]> {
    return Array.from(this.projects.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = {
      ...insertProject,
      id,
      createdAt: new Date(),
      totalEmails: insertProject.totalEmails ?? 0,
      validEmails: insertProject.validEmails ?? 0,
      successRate: insertProject.successRate ?? '0%',
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;

    const updatedProject = { ...project, ...updates };
    this.projects.set(id, updatedProject);
    return updatedProject;
  }

  async deleteProject(id: string): Promise<boolean> {
    return this.projects.delete(id);
  }

  // Validation Results
  async getValidationResult(id: string): Promise<ValidationResult | undefined> {
    return this.validationResults.get(id);
  }

  async getValidationResultsByProject(projectId: string): Promise<ValidationResult[]> {
    return Array.from(this.validationResults.values()).filter(
      result => result.projectId === projectId
    );
  }

  async createValidationResult(insertResult: InsertValidationResult): Promise<ValidationResult> {
    const id = randomUUID();
    const result: ValidationResult = {
      ...insertResult,
      id,
      createdAt: new Date(),
      details: insertResult.details ?? null,
      companyInfo: insertResult.companyInfo ?? null,
      projectId: insertResult.projectId ?? null,
    };
    this.validationResults.set(id, result);
    return result;
  }

  // API Keys
  async getApiKey(): Promise<ApiKey | undefined> {
    const keys = Array.from(this.apiKeys.values());
    return keys.length > 0 ? keys[0] : undefined;
  }

  async saveApiKey(insertApiKey: InsertApiKey): Promise<ApiKey> {
    const id = randomUUID();
    const apiKey: ApiKey = {
      ...insertApiKey,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    // Clear existing keys and save the new one
    this.apiKeys.clear();
    this.apiKeys.set(id, apiKey);
    return apiKey;
  }
}

export const storage = new MemStorage();
