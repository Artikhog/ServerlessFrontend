import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { functionsApi, executionsApi, versionsApi } from '@/lib/mockApi';
import type { FunctionExecution } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TraceModal } from '@/components/TraceModal';
import { CodeEditor } from '@/components/CodeEditor';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ArrowLeft,
  Pencil,
  Play,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  GitCommit,
  Calendar,
  MemoryStick,
  Timer,
  HardDrive,
  Copy,
  LoaderCircle,
} from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { toast } from 'sonner';

// Mock chart data
const mockInvocationData = [
  { time: '00:00', invocations: 12, errors: 1 },
  { time: '04:00', invocations: 8, errors: 0 },
  { time: '08:00', invocations: 45, errors: 2 },
  { time: '12:00', invocations: 78, errors: 3 },
  { time: '16:00', invocations: 65, errors: 1 },
  { time: '20:00', invocations: 34, errors: 0 },
  { time: '23:59', invocations: 15, errors: 1 },
];

const mockDurationData = [
  { time: '00:00', p50: 120, p90: 250, p99: 400 },
  { time: '04:00', p50: 100, p90: 200, p99: 350 },
  { time: '08:00', p50: 150, p90: 300, p99: 500 },
  { time: '12:00', p50: 180, p90: 350, p99: 600 },
  { time: '16:00', p50: 160, p90: 320, p99: 550 },
  { time: '20:00', p50: 130, p90: 280, p99: 450 },
  { time: '23:59', p50: 110, p90: 240, p99: 380 },
];

export function FunctionDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedCorrelationId, setSelectedCorrelationId] = useState<string | null>(null);
  const [isTraceModalOpen, setIsTraceModalOpen] = useState(false);

  const { data: func, isLoading: isLoadingFunction } = useQuery({
    queryKey: ['function', id],
    queryFn: () => functionsApi.getById(id!),
    enabled: !!id,
  });

  const { data: executions, isLoading: isLoadingExecutions } = useQuery({
    queryKey: ['functionExecutions', id],
    queryFn: () => executionsApi.getByFunctionId(id!),
    enabled: !!id,
  });

  const { data: versions, isLoading: isLoadingVersions } = useQuery({
    queryKey: ['functionVersions', id],
    queryFn: () => versionsApi.getByFunctionId(id!),
    enabled: !!id,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return (
          <Badge variant="default" className="bg-green-500/10 text-green-600">
            <CheckCircle className="h-3 w-3 mr-1" />
            Успешно
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="default" className="bg-red-500/10 text-red-600">
            <XCircle className="h-3 w-3 mr-1" />
            Ошибка
          </Badge>
        );
      case 'running':
        return (
          <Badge variant="default" className="bg-yellow-500/10 text-yellow-600">
            <Clock className="h-3 w-3 mr-1" />
            Выполняется
          </Badge>
        );
      default:
        return null;
    }
  };

  const handleCopyOutput = async (output: string) => {
    await navigator.clipboard.writeText(output);
    toast.success("Результат вызова скопирован в буффер обмена")
  }

  const getLanguageBadge = (language: string) => {
    switch (language) {
      case 'java':
        return <Badge variant="secondary">Java 21</Badge>;
      case 'python':
        return <Badge variant="secondary">Python 3.14</Badge>;
      case 'go':
        return <Badge variant="secondary">Go 1.26</Badge>;
      default:
        return null;
    }
  };

  const openTraceModal = (correlationId: string) => {
    setSelectedCorrelationId(correlationId);
    setIsTraceModalOpen(true);
  };

  if (isLoadingFunction) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!func) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Функция не найдена</p>
        <Button onClick={() => navigate('/functions')} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Назад к списку
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/functions')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{func.name}</h1>
              {getLanguageBadge(func.language)}
            </div>
            <p className="text-muted-foreground mt-1">{func.description}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(`/functions/${id}/edit`)}>
            <Pencil className="h-4 w-4 mr-2" />
            Редактировать
          </Button>
          <Button>
            <Play className="h-4 w-4 mr-2" />
            Выполнить
          </Button>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Память</CardTitle>
            <MemoryStick className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{func.memory} MB</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Хранилище</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{func.storage} GB</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Таймаут</CardTitle>
            <Timer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{func.timeout} сек</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Создана</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">
              {format(new Date(func.createdAt), 'dd MMM yyyy', { locale: ru })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="monitoring" className="space-y-6">
        <TabsList>
          <TabsTrigger value="monitoring">Мониторинг</TabsTrigger>
          <TabsTrigger value="executions">История вызовов</TabsTrigger>
          <TabsTrigger value="code">Код</TabsTrigger>
          <TabsTrigger value="versions">История изменений</TabsTrigger>
        </TabsList>

        {/* Monitoring tab */}
        <TabsContent value="monitoring" className="space-y-6">
          {/* Invocations chart */}
          <Card>
            <CardHeader>
              <CardTitle>Вызовы и ошибки</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockInvocationData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="invocations" fill="#22c55e" name="Вызовы" />
                    <Bar dataKey="errors" fill="#ef4444" name="Ошибки" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Duration chart */}
          <Card>
            <CardHeader>
              <CardTitle>Длительность выполнения</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockDurationData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="p50" stroke="#22c55e" name="p50" />
                    <Line type="monotone" dataKey="p90" stroke="#3b82f6" name="p90" />
                    <Line type="monotone" dataKey="p99" stroke="#f59e0b" name="p99" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Executions tab */}
        <TabsContent value="executions">
          <Card>
            <CardHeader>
              <CardTitle>История вызовов</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingExecutions ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Correlation ID</TableHead>
                      <TableHead>Время запуска</TableHead>
                      <TableHead>Длительность</TableHead>
                      <TableHead>Статус</TableHead>
                      <TableHead>Инициатор</TableHead>
                      <TableHead>Результат вызова</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {executions?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          Нет записей
                        </TableCell>
                      </TableRow>
                    ) : (
                      executions?.map((execution: FunctionExecution) => (
                        <TableRow key={execution.id}>
                          <TableCell>
                            <button
                              onClick={() => openTraceModal(execution.correlationId)}
                              className="text-primary hover:underline font-mono text-sm"
                            >
                              {execution.correlationId}
                            </button>
                          </TableCell>
                          <TableCell>
                            {format(new Date(execution.startedAt), 'dd MMM HH:mm:ss', { locale: ru })}
                          </TableCell>
                          <TableCell>{execution.duration ? <>{(execution.duration / 1000).toFixed(2)} c</>:
                            <LoaderCircle className="animate-spin animate-infinite" />}</TableCell>
                          <TableCell>{getStatusBadge(execution.status)}</TableCell>
                          <TableCell>{execution.initiator}</TableCell>
                          <TableCell className="flex gap-1 items-center">
                            {
                              execution.output ? <>
                                <div className="truncate max-w-20" title={JSON.stringify(execution.output)}>{JSON.stringify(execution.output)}</div>
                                <Button variant="outline" size="icon-sm" onClick={() => handleCopyOutput(JSON.stringify(execution.output))}><Copy /></Button>
                              </> :
                                <LoaderCircle className="animate-spin animate-infinite" />
                            }
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Code tab */}
        <TabsContent value="code">
          <Card>
            <CardHeader>
              <CardTitle>Исходный код</CardTitle>
            </CardHeader>
            <CardContent>
              <CodeEditor
                value={func.code}
                onChange={() => { }}
                language={func.language}
                height="500px"
                readOnly
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Versions tab */}
        <TabsContent value="versions">
          <Card>
            <CardHeader>
              <CardTitle>История изменений</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingVersions ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="space-y-6">
                  {versions?.length === 0 ? (
                    <p className="text-center py-8 text-muted-foreground">Нет версий</p>
                  ) : (
                    versions?.map((version, index) => (
                      <div key={version.version} className="relative">
                        {index !== versions.length - 1 && (
                          <div className="absolute left-4 top-8 bottom-0 w-px bg-border" />
                        )}
                        <div className="flex gap-4">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                            <GitCommit className="h-4 w-4" />
                          </div>
                          <div className="flex-1 pb-6">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">v{version.version}</span>
                              <Badge variant="outline">{version.changedBy}</Badge>
                              <span className="text-sm text-muted-foreground">
                                {format(new Date(version.changedAt), 'dd MMM yyyy HH:mm', { locale: ru })}
                              </span>
                            </div>
                            <p className="text-sm mt-1">{version.changes}</p>
                            <Button variant="link" size="sm" className="px-0 mt-1">
                              Развернуть
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Trace Modal */}
      <TraceModal
        correlationId={selectedCorrelationId}
        isOpen={isTraceModalOpen}
        onClose={() => {
          setIsTraceModalOpen(false);
          setSelectedCorrelationId(null);
        }}
      />
    </div>
  );
}
