import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { dashboardApi, functionsApi } from '@/lib/mockApi';
import type { FunctionExecution } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TraceModal } from '@/components/TraceModal';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Code2,
  Play,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Activity,
  Zap,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';

export function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedCorrelationId, setSelectedCorrelationId] = useState<string | null>(null);
  const [isTraceModalOpen, setIsTraceModalOpen] = useState(false);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: dashboardApi.getStats,
  });

  const { data: recentExecutions, isLoading: executionsLoading } = useQuery({
    queryKey: ['recentExecutions'],
    queryFn: () => dashboardApi.getRecentExecutions(5),
  });

  const { data: functions, isLoading: functionsLoading } = useQuery({
    queryKey: ['functions'],
    queryFn: functionsApi.getAll,
  });

  const handleExecuteFunction = async (id: string) => {
    try {
      await functionsApi.execute(id);
      toast.success('Функция запущена');
    } catch {
      toast.error('Ошибка запуска функции');
    }
  };

  const openTraceModal = (correlationId: string) => {
    setSelectedCorrelationId(correlationId);
    setIsTraceModalOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return (
          <Badge variant="default" className="bg-green-500/10 text-green-600 hover:bg-green-500/20">
            <CheckCircle className="h-3 w-3 mr-1" />
            Успешно
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="default" className="bg-red-500/10 text-red-600 hover:bg-red-500/20">
            <XCircle className="h-3 w-3 mr-1" />
            Ошибка
          </Badge>
        );
      case 'running':
        return (
          <Badge variant="default" className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20">
            <Clock className="h-3 w-3 mr-1" />
            Выполняется
          </Badge>
        );
      default:
        return null;
    }
  };

  const getLanguageIcon = (language: string) => {
    switch (language) {
      case 'java':
        return <span className="text-xs font-medium text-orange-600">Java</span>;
      case 'python':
        return <span className="text-xs font-medium text-blue-600">Python</span>;
      case 'go':
        return <span className="text-xs font-medium text-cyan-600">Go</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Добро пожаловать, {user?.name?.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground mt-1">
          Обзор ваших serverless-функций и активности
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Всего функций</CardTitle>
            <Code2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats?.totalFunctions}
            </div>
            <p className="text-xs text-muted-foreground">Активных функций</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Успешных вызовов</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats?.successfulExecutions}
            </div>
            <p className="text-xs text-muted-foreground">За сегодня</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ошибок</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats?.failedExecutions}
            </div>
            <p className="text-xs text-muted-foreground">За сегодня</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Выполняется</CardTitle>
            <Activity className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats?.runningExecutions}
            </div>
            <p className="text-xs text-muted-foreground">Активных вызовов</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent executions table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Последние вызовы
          </CardTitle>
        </CardHeader>
        <CardContent>
          {executionsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Correlation ID</TableHead>
                  <TableHead>Функция</TableHead>
                  <TableHead>Время запуска</TableHead>
                  <TableHead>Длительность</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead>Инициатор</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentExecutions?.map((execution: FunctionExecution) => (
                  <TableRow key={execution.id}>
                    <TableCell>
                      <button
                        onClick={() => openTraceModal(execution.correlationId)}
                        className="text-primary hover:underline font-mono text-sm"
                      >
                        {execution.correlationId}
                      </button>
                    </TableCell>
                    <TableCell className="font-medium">{execution.functionName}</TableCell>
                    <TableCell>
                      {format(new Date(execution.startedAt), 'dd MMM HH:mm:ss', { locale: ru })}
                    </TableCell>
                    <TableCell>{(execution.duration ?? 1000 / 1000).toFixed(2)} с</TableCell>
                    <TableCell>{getStatusBadge(execution.status)}</TableCell>
                    <TableCell>{execution.initiator}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Functions list */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Code2 className="h-5 w-5" />
            Ваши функции
          </CardTitle>
          <Button onClick={() => navigate('/functions/create')} size="sm">
            Создать функцию
          </Button>
        </CardHeader>
        <CardContent>
          {functionsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {functions?.slice(0, 6).map((func) => (
                <Card key={func.id} className="border hover:border-primary/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{func.name}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                          {func.description}
                        </p>
                      </div>
                      {getLanguageIcon(func.language)}
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-xs text-muted-foreground">{func.memory} MB</span>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleExecuteFunction(func.id)}
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => navigate(`/functions/${func.id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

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
