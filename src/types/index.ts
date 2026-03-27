// User types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Function types
export type FunctionLanguage = 'java' | 'python' | 'go';

export interface Function {
  id: string;
  name: string;
  description: string;
  language: FunctionLanguage;
  link: string;
  code: string;
  memory: number;
  storage: number;
  timeout: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface FunctionInput {
  name: string;
  description: string;
  language: FunctionLanguage;
  code: string;
  memory: number;
  storage: number;
  timeout: number;
}

// Execution types
export type ExecutionStatus = 'success' | 'error' | 'running';

export interface FunctionExecution {
  id: string;
  correlationId: string;
  functionId: string;
  functionName: string;
  status: ExecutionStatus;
  startedAt: string;
  completedAt?: string;
  duration?: number;
  memoryUsed?: number;
  initiator: string;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  logs?: string[];
  error?: string;
}

// Trace types for waterfall view
export interface TraceSpan {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  status: ExecutionStatus;
  parentId?: string;
  metadata?: Record<string, unknown>;
}

export interface ExecutionTrace {
  correlationId: string;
  spans: TraceSpan[];
  totalDuration: number;
}

// Schedule types
export interface Schedule {
  id: string;
  name: string;
  functionId: string;
  functionName: string;
  cronExpression: string;
  payload: Record<string, unknown>;
  isActive: boolean;
  lastRunAt?: string;
  lastRunStatus?: ExecutionStatus;
  createdAt: string;
  createdBy: string;
}

// API Key types
export interface ApiKey {
  id: string;
  name: string;
  key: string;
  createdAt: string;
  lastUsedAt?: string;
}

// Notification settings
export interface NotificationSettings {
  emailOnError: boolean;
  emailOnSuccess: boolean;
  dailyDigest: boolean;
}

// Dashboard stats
export interface DashboardStats {
  totalFunctions: number;
  successfulExecutions: number;
  failedExecutions: number;
  runningExecutions: number;
}

// Function version
export interface FunctionVersion {
  version: number;
  functionId: string;
  changedBy: string;
  changedAt: string;
  changes: string;
  code: string;
}
