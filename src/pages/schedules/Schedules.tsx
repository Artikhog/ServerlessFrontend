import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { schedulesApi, functionsApi } from '@/lib/mockApi';
import type { Schedule } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { CodeEditor } from '@/components/CodeEditor';
import {
  Plus,
  Trash2,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Calendar,
} from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const CRON_PRESETS = [
  { label: 'Каждую минуту', value: '* * * * *' },
  { label: 'Каждые 5 минут', value: '*/5 * * * *' },
  { label: 'Каждый час', value: '0 * * * *' },
  { label: 'Каждый день в 9:00', value: '0 9 * * *' },
  { label: 'Каждый день в полночь', value: '0 0 * * *' },
  { label: 'Каждую неделю (воскресенье)', value: '0 0 * * 0' },
  { label: 'Каждый месяц (1-е число)', value: '0 0 1 * *' },
];

export function Schedules() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [payloadModalOpen, setPayloadModalOpen] = useState(false);
  const [selectedPayload, setSelectedPayload] = useState<string>('{}');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    functionId: '',
    cronExpression: '',
    payload: '{}',
    isActive: true,
  });

  const { data: schedules, isLoading } = useQuery({
    queryKey: ['schedules'],
    queryFn: schedulesApi.getAll,
  });

  const { data: functions } = useQuery({
    queryKey: ['functions'],
    queryFn: functionsApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: schedulesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      toast.success('Расписание создано');
      setIsCreateDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast.error('Ошибка создания расписания');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Schedule> }) =>
      schedulesApi.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
    },
    onError: () => {
      toast.error('Ошибка обновления расписания');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: schedulesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      toast.success('Расписание удалено');
      setDeleteId(null);
    },
    onError: () => {
      toast.error('Ошибка удаления расписания');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      functionId: '',
      cronExpression: '',
      payload: '{}',
      isActive: true,
    });
  };

  const handleCreate = () => {
    createMutation.mutate({
      ...formData,
      payload: JSON.parse(formData.payload),
      functionName: functions?.find((f) => f.id === formData.functionId)?.name || '',
    });
  };

  const toggleSchedule = (schedule: Schedule) => {
    updateMutation.mutate({
      id: schedule.id,
      updates: { isActive: !schedule.isActive },
    });
  };

  const showPayload = (payload: Record<string, unknown>) => {
    setSelectedPayload(JSON.stringify(payload, null, 2));
    setPayloadModalOpen(true);
  };

  const getStatusBadge = (status?: string) => {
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
      default:
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            Не запускалось
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Расписания</h1>
          <p className="text-muted-foreground mt-1">
            Управление триггерами по расписанию (Cron)
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Создать расписание
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {schedules?.map((schedule: Schedule) => (
            <Card key={schedule.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{schedule.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {schedule.functionName}
                    </p>
                  </div>
                  <Switch
                    checked={schedule.isActive}
                    onCheckedChange={() => toggleSchedule(schedule)}
                  />
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <code className="bg-muted px-2 py-0.5 rounded text-xs">
                      {schedule.cronExpression}
                    </code>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Последний запуск:</span>
                    {schedule.lastRunAt ? (
                      <span>
                        {format(new Date(schedule.lastRunAt), 'dd MMM HH:mm', { locale: ru })}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Никогда</span>
                    )}
                  </div>

                  {schedule.lastRunStatus && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Статус:</span>
                      {getStatusBadge(schedule.lastRunStatus)}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/functions/${schedule.functionId}`)}
                    >
                      Function
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => showPayload(schedule.payload)}
                    >
                      Payload
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeleteId(schedule.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Создать расписание</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Название</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="my-schedule"
              />
            </div>

            <div className="space-y-2">
              <Label>Целевая функция</Label>
              <Select
                value={formData.functionId}
                onValueChange={(value) => setFormData({ ...formData, functionId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите функцию" />
                </SelectTrigger>
                <SelectContent>
                  {functions?.map((func) => (
                    <SelectItem key={func.id} value={func.id}>
                      {func.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Расписание (Cron)</Label>
              <Select
                value={formData.cronExpression}
                onValueChange={(value) => setFormData({ ...formData, cronExpression: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите расписание" />
                </SelectTrigger>
                <SelectContent>
                  {CRON_PRESETS.map((preset) => (
                    <SelectItem key={preset.value} value={preset.value}>
                      {preset.label} ({preset.value})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Входные параметры (JSON)</Label>
              <CodeEditor
                value={formData.payload}
                onChange={(value) => setFormData({ ...formData, payload: value })}
                language="json"
                height="150px"
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
              <Label>Активно</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Отмена
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!formData.name || !formData.functionId || !formData.cronExpression}
            >
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payload Modal */}
      <Dialog open={payloadModalOpen} onOpenChange={setPayloadModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Payload</DialogTitle>
          </DialogHeader>
          <div className="bg-black text-green-400 font-mono text-sm p-4 rounded-lg overflow-auto max-h-96">
            <pre>{selectedPayload}</pre>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить расписание?</AlertDialogTitle>
            <AlertDialogDescription>
              Это действие нельзя отменить.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Удалить'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
