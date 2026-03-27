import type {
  User,
  Function,
  FunctionInput,
  FunctionExecution,
  ExecutionTrace,
  Schedule,
  ApiKey,
  DashboardStats,
  FunctionVersion,
} from '@/types';

// Mock current user
const currentUser: User = {
  id: '1',
  name: 'Александр Петров',
  email: 'alexander@example.com',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
};

// Mock functions
let mockFunctions: Function[] = [
  {
    id: '1',
    name: 'process-payment',
    link: "http://example.com/functions/process-payment",
    description: 'Обработка платежей через внешний шлюз',
    language: 'java',
    code: `import java.util.Map;

public class PaymentProcessor {
    public Map<String, Object> handle(Map<String, Object> event) {
        String orderId = (String) event.get("orderId");
        Double amount = (Double) event.get("amount");
        
        // Process payment logic
        Map<String, Object> result = Map.of(
            "status", "success",
            "orderId", orderId,
            "amount", amount,
            "transactionId", "txn_" + System.currentTimeMillis()
        );
        
        return result;
    }
}`,
    memory: 512,
    storage: 1,
    timeout: 30,
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-03-20T14:22:00Z',
    createdBy: 'Александр Петров',
  },
  {
    id: '2',
    name: 'send-email-notification',
    link: "http://example.com/functions/send-email-notification",
    description: 'Отправка email уведомлений пользователям',
    language: 'python',
    code: `import json
import smtplib
from email.mime.text import MIMEText

def lambda_handler(event, context):
    to_email = event.get('to')
    subject = event.get('subject')
    body = event.get('body')
    
    # Send email logic
    print(f"Sending email to {to_email}")
    
    return {
        'statusCode': 200,
        'body': json.dumps({
            'message': 'Email sent successfully',
            'messageId': f'msg_{context.aws_request_id}'
        })
    }`,
    memory: 256,
    storage: 0.5,
    timeout: 60,
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-03-18T11:45:00Z',
    createdBy: 'Александр Петров',
  },
  {
    id: '3',
    name: 'image-resizer',
    link: "http://example.com/functions/image-resizer",
    description: 'Изменение размера изображений при загрузке',
    language: 'go',
    code: `package main

import (
	"context"
	"fmt"
	"github.com/aws/aws-lambda-go/lambda"
)

type Event struct {
	Bucket string \`json:"bucket"\`
	Key    string \`json:"key"\`
	Width  int    \`json:"width"\`
	Height int    \`json:"height"\`
}

type Response struct {
	Status string \`json:"status"\`
	URL    string \`json:"url"\`
}

func HandleRequest(ctx context.Context, event Event) (Response, error) {
	fmt.Printf("Processing image: s3://%s/%s\\n", event.Bucket, event.Key)
	
	return Response{
		Status: "success",
		URL:    fmt.Sprintf("https://cdn.example.com/resized/%s", event.Key),
	}, nil
}

func main() {
	lambda.Start(HandleRequest)
}`,
    memory: 1024,
    storage: 2,
    timeout: 120,
    createdAt: '2024-02-10T16:20:00Z',
    updatedAt: '2024-03-15T08:30:00Z',
    createdBy: 'Александр Петров',
  },
  {
    id: '4',
    name: 'data-processor',
    link: "http://example.com/functions/data-processor",
    description: 'Обработка и валидация данных из CSV',
    language: 'python',
    code: `import pandas as pd
import json

def lambda_handler(event, context):
    bucket = event['Records'][0]['s3']['bucket']['name']
    key = event['Records'][0]['s3']['object']['key']
    
    # Read and process CSV
    print(f"Processing file: s3://{bucket}/{key}")
    
    # Mock processing
    processed_rows = 1500
    errors = 3
    
    return {
        'statusCode': 200,
        'body': json.dumps({
            'processed': processed_rows,
            'errors': errors,
            'success_rate': 99.8
        })
    }`,
    memory: 2048,
    storage: 5,
    timeout: 300,
    createdAt: '2024-03-01T13:45:00Z',
    updatedAt: '2024-03-21T09:15:00Z',
    createdBy: 'Александр Петров',
  },
];

// Mock executions
let mockExecutions: FunctionExecution[] = [
  {
    id: '1',
    correlationId: 'corr_abc123',
    functionId: '1',
    functionName: 'process-payment',
    status: 'success',
    startedAt: '2024-03-23T10:30:00Z',
    completedAt: '2024-03-23T10:30:02Z',
    duration: 2450,
    memoryUsed: 128,
    initiator: 'API Gateway',
    output: { status: 'success', transactionId: 'txn_1711189800000' },
    logs: ['INFO: Starting payment processing', 'INFO: Payment processed successfully'],
  },
  {
    id: '2',
    correlationId: 'corr_def456',
    functionId: '2',
    functionName: 'send-email-notification',
    status: 'success',
    startedAt: '2024-03-23T10:28:00Z',
    completedAt: '2024-03-23T10:28:01Z',
    duration: 890,
    memoryUsed: 64,
    initiator: 'Schedule',
    output: { message: 'Email sent successfully' },
    logs: ['INFO: Sending email to user@example.com', 'INFO: Email sent'],
  },
  {
    id: '3',
    correlationId: 'corr_ghi789',
    functionId: '3',
    functionName: 'image-resizer',
    status: 'error',
    startedAt: '2024-03-23T10:25:00Z',
    completedAt: '2024-03-23T10:25:05Z',
    duration: 5120,
    memoryUsed: 512,
    initiator: 'S3 Trigger',
    error: 'Image format not supported',
    logs: ['INFO: Processing image', 'ERROR: Unsupported image format: .bmp'],
  },
  {
    id: '4',
    correlationId: 'corr_jkl012',
    functionId: '1',
    functionName: 'process-payment',
    status: 'running',
    startedAt: '2024-03-23T10:32:00Z',
    initiator: 'API Gateway',
    logs: ['INFO: Starting payment processing'],
  },
  {
    id: '5',
    correlationId: 'corr_mno345',
    functionId: '4',
    functionName: 'data-processor',
    status: 'success',
    startedAt: '2024-03-23T10:20:00Z',
    completedAt: '2024-03-23T10:24:30Z',
    duration: 270000,
    memoryUsed: 1024,
    initiator: 'Manual',
    output: { processed: 15000, errors: 2, success_rate: 99.98 },
    logs: ['INFO: Starting data processing', 'INFO: Processed 15000 rows', 'INFO: Completed'],
  },
];

// Mock schedules
let mockSchedules: Schedule[] = [
  {
    id: '1',
    name: 'daily-report',
    functionId: '2',
    functionName: 'send-email-notification',
    cronExpression: '0 9 * * *',
    payload: { to: 'admin@example.com', subject: 'Daily Report', body: 'Here is your daily report' },
    isActive: true,
    lastRunAt: '2024-03-23T09:00:00Z',
    lastRunStatus: 'success',
    createdAt: '2024-02-01T00:00:00Z',
    createdBy: 'Александр Петров',
  },
  {
    id: '2',
    name: 'cleanup-temp-files',
    functionId: '3',
    functionName: 'image-resizer',
    cronExpression: '0 2 * * 0',
    payload: { action: 'cleanup', olderThan: 7 },
    isActive: true,
    lastRunAt: '2024-03-17T02:00:00Z',
    lastRunStatus: 'success',
    createdAt: '2024-02-15T00:00:00Z',
    createdBy: 'Александр Петров',
  },
  {
    id: '3',
    name: 'hourly-sync',
    functionId: '4',
    functionName: 'data-processor',
    cronExpression: '0 * * * *',
    payload: { sync: true },
    isActive: false,
    lastRunAt: '2024-03-22T15:00:00Z',
    lastRunStatus: 'error',
    createdAt: '2024-03-01T00:00:00Z',
    createdBy: 'Александр Петров',
  },
];

// Mock API keys
let mockApiKeys: ApiKey[] = [
  {
    id: '1',
    name: 'Production API Key',
    key: 'sl_prod_abc123xyz789',
    createdAt: '2024-01-15T00:00:00Z',
    lastUsedAt: '2024-03-23T10:30:00Z',
  },
  {
    id: '2',
    name: 'Development API Key',
    key: 'sl_dev_def456uvw012',
    createdAt: '2024-02-01T00:00:00Z',
    lastUsedAt: '2024-03-22T16:45:00Z',
  },
];

// Mock function versions
const mockVersions: Record<string, FunctionVersion[]> = {
  '1': [
    {
      version: 3,
      functionId: '1',
      changedBy: 'Александр Петров',
      changedAt: '2024-03-20T14:22:00Z',
      changes: 'Добавлена валидация входных параметров',
      code: '// v3 code',
    },
    {
      version: 2,
      functionId: '1',
      changedBy: 'Александр Петров',
      changedAt: '2024-02-10T11:00:00Z',
      changes: 'Увеличен таймаут до 30 секунд',
      code: '// v2 code',
    },
    {
      version: 1,
      functionId: '1',
      changedBy: 'Александр Петров',
      changedAt: '2024-01-15T10:30:00Z',
      changes: 'Initial version',
      code: '// v1 code',
    },
  ],
};

// Simulate network delay
const delay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Auth API
export const authApi = {
  login: async (email: string, password: string): Promise<User> => {
    await delay(800);
    if (email === 'alexander@example.com' && password === 'password') {
      return currentUser;
    }
    throw new Error('Invalid credentials');
  },

  register: async (name: string, email: string, _password: string): Promise<User> => {
    await delay(800);
    return {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
    };
  },

  getCurrentUser: async (): Promise<User | null> => {
    await delay(300);
    return currentUser;
  },
};

// Functions API
const BASE_APP_URL = "http://example.com/functions/"

export const functionsApi = {
  getAll: async (): Promise<Function[]> => {
    await delay(500);
    return [...mockFunctions];
  },

  getById: async (id: string): Promise<Function | null> => {
    await delay(300);
    return mockFunctions.find(f => f.id === id) || null;
  },

  create: async (input: FunctionInput): Promise<Function> => {
    await delay(600);
    const newFunction: Function = {
      id: Math.random().toString(36).substr(2, 9),
      ...input,
      link: BASE_APP_URL + input.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: currentUser.name,
    };
    mockFunctions.push(newFunction);
    return newFunction;
  },

  update: async (id: string, input: Partial<FunctionInput>): Promise<Function> => {
    await delay(600);
    const index = mockFunctions.findIndex(f => f.id === id);
    if (index === -1) throw new Error('Function not found');

    mockFunctions[index] = {
      ...mockFunctions[index],
      ...input,
      updatedAt: new Date().toISOString(),
    };
    return mockFunctions[index];
  },

  delete: async (id: string): Promise<void> => {
    await delay(400);
    mockFunctions = mockFunctions.filter(f => f.id !== id);
  },

  execute: async (id: string, input?: Record<string, unknown>): Promise<FunctionExecution> => {
    await delay(1500);
    const func = mockFunctions.find(f => f.id === id);
    if (!func) throw new Error('Function not found');

    const execution: FunctionExecution = {
      id: Math.random().toString(36).substr(2, 9),
      correlationId: `corr_${Math.random().toString(36).substr(2, 9)}`,
      functionId: id,
      functionName: func.name,
      status: Math.random() > 0.2 ? 'success' : 'error',
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      duration: Math.floor(Math.random() * 5000) + 500,
      memoryUsed: Math.floor(Math.random() * func.memory),
      initiator: 'Manual',
      input,
      output: { result: 'success' },
      logs: ['INFO: Function started', 'INFO: Function completed'],
    };
    mockExecutions.unshift(execution);
    return execution;
  },
};

// Executions API
export const executionsApi = {
  getAll: async (limit: number = 50): Promise<FunctionExecution[]> => {
    await delay(400);
    return mockExecutions.slice(0, limit);
  },

  getByFunctionId: async (functionId: string): Promise<FunctionExecution[]> => {
    await delay(400);
    return mockExecutions.filter(e => e.functionId === functionId);
  },

  getByCorrelationId: async (correlationId: string): Promise<FunctionExecution | null> => {
    await delay(300);
    return mockExecutions.find(e => e.correlationId === correlationId) || null;
  },

  getTrace: async (correlationId: string): Promise<ExecutionTrace> => {
    await delay(600);
    const execution = mockExecutions.find(e => e.correlationId === correlationId);
    if (!execution) throw new Error('Execution not found');

    return {
      correlationId,
      spans: [
        {
          id: '1',
          name: 'Function Invocation',
          startTime: 0,
          endTime: execution.duration,
          duration: execution.duration,
          status: execution.status,
        },
        {
          id: '2',
          name: 'Initialization',
          startTime: 0,
          endTime: Math.min(100, execution.duration ?? 1000 * 0.1),
          duration: Math.min(100, execution.duration ?? 1000 * 0.1),
          status: 'success',
          parentId: '1',
        },
        {
          id: '3',
          name: 'Execution',
          startTime: Math.min(100, execution.duration ?? 1000 * 0.1),
          endTime: execution.duration ?? 1000 * 0.9,
          duration: execution.duration ?? 1000 * 0.8,
          status: execution.status,
          parentId: '1',
        },
        {
          id: '4',
          name: 'Cleanup',
          startTime: execution.duration ?? 1000 * 0.9,
          endTime: execution.duration,
          duration: execution.duration ?? 1000 * 0.1,
          status: 'success',
          parentId: '1',
        },
      ],
      totalDuration: execution.duration ?? 2000,
    };
  },
};

// Schedules API
export const schedulesApi = {
  getAll: async (): Promise<Schedule[]> => {
    await delay(400);
    return [...mockSchedules];
  },

  create: async (schedule: Omit<Schedule, 'id' | 'createdAt' | 'createdBy'>): Promise<Schedule> => {
    await delay(600);
    const newSchedule: Schedule = {
      id: Math.random().toString(36).substr(2, 9),
      ...schedule,
      createdAt: new Date().toISOString(),
      createdBy: currentUser.name,
    };
    mockSchedules.push(newSchedule);
    return newSchedule;
  },

  update: async (id: string, updates: Partial<Schedule>): Promise<Schedule> => {
    await delay(500);
    const index = mockSchedules.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Schedule not found');

    mockSchedules[index] = { ...mockSchedules[index], ...updates };
    return mockSchedules[index];
  },

  delete: async (id: string): Promise<void> => {
    await delay(400);
    mockSchedules = mockSchedules.filter(s => s.id !== id);
  },
};

// API Keys API
export const apiKeysApi = {
  getAll: async (): Promise<ApiKey[]> => {
    await delay(300);
    return [...mockApiKeys];
  },

  create: async (name: string): Promise<ApiKey> => {
    await delay(500);
    const newKey: ApiKey = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      key: `sl_${Math.random().toString(36).substr(2, 16)}`,
      createdAt: new Date().toISOString(),
    };
    mockApiKeys.push(newKey);
    return newKey;
  },

  delete: async (id: string): Promise<void> => {
    await delay(300);
    mockApiKeys = mockApiKeys.filter(k => k.id !== id);
  },
};

// Dashboard API
export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    await delay(400);
    return {
      totalFunctions: mockFunctions.length,
      successfulExecutions: mockExecutions.filter(e => e.status === 'success').length,
      failedExecutions: mockExecutions.filter(e => e.status === 'error').length,
      runningExecutions: mockExecutions.filter(e => e.status === 'running').length,
    };
  },

  getRecentExecutions: async (limit: number = 10): Promise<FunctionExecution[]> => {
    await delay(400);
    return mockExecutions.slice(0, limit);
  },
};

// Versions API
export const versionsApi = {
  getByFunctionId: async (functionId: string): Promise<FunctionVersion[]> => {
    await delay(400);
    return mockVersions[functionId] || [];
  },
};

// User API
export const userApi = {
  updateProfile: async (updates: Partial<User>): Promise<User> => {
    await delay(500);
    return { ...currentUser, ...updates };
  },

  updateNotifications: async (_settings: { emailOnError: boolean; emailOnSuccess: boolean; dailyDigest: boolean }): Promise<void> => {
    await delay(300);
    // Mock update
  },
};
