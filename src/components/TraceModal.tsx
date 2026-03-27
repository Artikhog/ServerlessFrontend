import { useQuery } from '@tanstack/react-query';
import { executionsApi } from '@/lib/mockApi';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface TraceModalProps {
  correlationId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TraceModal({ correlationId, isOpen, onClose }: TraceModalProps) {
  const { data: trace, isLoading } = useQuery({
    queryKey: ['trace', correlationId],
    queryFn: () => executionsApi.getTrace(correlationId!),
    enabled: !!correlationId && isOpen,
  });

  const { data: execution } = useQuery({
    queryKey: ['execution', correlationId],
    queryFn: () => executionsApi.getByCorrelationId(correlationId!),
    enabled: !!correlationId && isOpen,
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'running':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return (
          <Badge variant="default" className="bg-green-500/10 text-green-600 hover:bg-green-500/20">
            Успешно
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="default" className="bg-red-500/10 text-red-600 hover:bg-red-500/20">
            Ошибка
          </Badge>
        );
      case 'running':
        return (
          <Badge variant="default" className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20">
            Выполняется
          </Badge>
        );
      default:
        return null;
    }
  };

  // Calculate bar position and width
  const getBarStyle = (startTime: number, duration: number, totalDuration: number) => {
    const leftPercent = (startTime / totalDuration) * 100;
    const widthPercent = (duration / totalDuration) * 100;
    return {
      left: `${leftPercent}%`,
      width: `${Math.max(widthPercent, 1)}%`,
    };
  };

  // Generate color based on status and depth
  const getBarColor = (status: string, depth: number) => {
    const baseOpacity = 1 - depth * 0.2;
    if (status === 'error') {
      return `rgba(239, 68, 68, ${baseOpacity})`;
    }
    if (status === 'running') {
      return `rgba(234, 179, 8, ${baseOpacity})`;
    }
    return `rgba(34, 197, 94, ${baseOpacity})`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Трассировка выполнения
            {execution && getStatusBadge(execution.status)}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : execution && trace ? (
          <div className="space-y-6 overflow-auto">
            {/* Execution info */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Correlation ID:</span>
                <code className="ml-2 bg-muted px-2 py-0.5 rounded">{execution.correlationId}</code>
              </div>
              <div>
                <span className="text-muted-foreground">Функция:</span>
                <span className="ml-2 font-medium">{execution.functionName}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Время запуска:</span>
                <span className="ml-2">
                  {format(new Date(execution.startedAt), 'dd MMM yyyy, HH:mm:ss', { locale: ru })}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Длительность:</span>
                <span className="ml-2 font-medium">{(execution.duration ?? 1000 / 1000).toFixed(2)} с</span>
              </div>
              <div>
                <span className="text-muted-foreground">Инициатор:</span>
                <span className="ml-2">{execution.initiator}</span>
              </div>
              {execution.memoryUsed && (
                <div>
                  <span className="text-muted-foreground">Память:</span>
                  <span className="ml-2">{execution.memoryUsed} MB</span>
                </div>
              )}
            </div>

            {/* Waterfall chart */}
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-muted px-4 py-2 text-sm font-medium border-b">
                Waterfall View
              </div>
              <div className="p-4">
                {/* Timeline header */}
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>0 ms</span>
                  <span>{Math.round(trace.totalDuration / 4)} ms</span>
                  <span>{Math.round(trace.totalDuration / 2)} ms</span>
                  <span>{Math.round(trace.totalDuration * 0.75)} ms</span>
                  <span>{Math.round(trace.totalDuration)} ms</span>
                </div>

                {/* Timeline grid */}
                <div className="relative h-6 mb-4">
                  {[0, 25, 50, 75].map((percent) => (
                    <div
                      key={percent}
                      className="absolute top-0 bottom-0 border-l border-dashed border-border"
                      style={{ left: `${percent}%` }}
                    />
                  ))}
                </div>

                {/* Spans */}
                <div className="space-y-2">
                  {trace.spans.map((span) => {
                    const depth = span.parentId ? 1 : 0;
                    const barStyle = getBarStyle(span.startTime, span.duration ?? 1000, trace.totalDuration);
                    
                    return (
                      <div key={span.id} className="flex items-center gap-4">
                        <div
                          className={cn(
                            'w-48 text-sm truncate',
                            depth > 0 && 'pl-6 text-muted-foreground'
                          )}
                          title={span.name}
                        >
                          <div className="flex items-center gap-2">
                            {getStatusIcon(span.status)}
                            <span className="truncate">{span.name}</span>
                          </div>
                        </div>
                        <div className="flex-1 relative h-8 bg-muted/50 rounded overflow-hidden">
                          <div
                            className="absolute top-1.5 bottom-1.5 rounded transition-all"
                            style={{
                              ...barStyle,
                              backgroundColor: getBarColor(span.status, depth),
                            }}
                            title={`${span.name}: ${span.duration}ms`}
                          />
                        </div>
                        <div className="w-20 text-right text-sm text-muted-foreground">
                          {span.duration} ms
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Logs */}
            {execution.logs && execution.logs.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-muted px-4 py-2 text-sm font-medium border-b">
                  Логи
                </div>
                <div className="p-4 bg-black text-green-400 font-mono text-sm max-h-48 overflow-auto">
                  {execution.logs.map((log, index) => (
                    <div key={index} className="py-0.5">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Error */}
            {execution.error && (
              <div className="border border-red-200 rounded-lg overflow-hidden bg-red-50 dark:bg-red-950/20">
                <div className="bg-red-100 dark:bg-red-900/30 px-4 py-2 text-sm font-medium border-b border-red-200">
                  Ошибка
                </div>
                <div className="p-4 text-red-600 dark:text-red-400 text-sm">
                  {execution.error}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
