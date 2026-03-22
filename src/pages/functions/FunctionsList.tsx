import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { functionsApi } from '@/lib/mockApi';
import type { Function } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Loader2,
  Coffee,
  FileCode,
  Globe,
  Link,
} from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';

export function FunctionsList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: functions, isLoading } = useQuery({
    queryKey: ['functions'],
    queryFn: functionsApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: functionsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['functions'] });
      toast.success('Функция удалена');
      setDeleteId(null);
    },
    onError: () => {
      toast.error('Ошибка удаления функции');
    },
  });

  const copyToClipboard = (link: string) => {
    navigator.clipboard.writeText(link);
    toast.success('Ссылка скопирована');
  }

  const filteredFunctions = functions?.filter(
    (func) =>
      func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      func.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getLanguageBadge = (language: string) => {
    switch (language) {
      case 'java':
        return (
          <Badge variant="secondary" className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
            <Coffee className="h-3 w-3 mr-1" />
            Java 21
          </Badge>
        );
      case 'python':
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
            <FileCode className="h-3 w-3 mr-1" />
            Python 3.14
          </Badge>
        );
      case 'go':
        return (
          <Badge variant="secondary" className="bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400">
            <Globe className="h-3 w-3 mr-1" />
            Go 1.26
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Функции</h1>
          <p className="text-muted-foreground mt-1">
            Управление serverless-функциями
          </p>
        </div>
        <Button onClick={() => navigate('/functions/create')}>
          <Plus className="h-4 w-4 mr-2" />
          Создать функцию
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Поиск функций..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Название</TableHead>
                  <TableHead>Язык</TableHead>
                  <TableHead>Память</TableHead>
                  <TableHead>Таймаут</TableHead>
                  <TableHead>Создана</TableHead>
                  <TableHead>Ссылка</TableHead>
                  <TableHead className="text-left">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFunctions?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Функции не найдены
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFunctions?.map((func: Function) => (
                    <TableRow key={func.id} className="cursor-pointer" onClick={() => navigate(`/functions/${func.id}`)}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{func.name}</div>
                          <div className="text-sm text-muted-foreground line-clamp-1">
                            {func.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getLanguageBadge(func.language)}</TableCell>
                      <TableCell>{func.memory} MB</TableCell>
                      <TableCell>{func.timeout} сек</TableCell>
                      <TableCell>
                        {format(new Date(func.createdAt), 'dd MMM yyyy', { locale: ru })}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(func.link);
                          }}
                        >
                          <Link className="h-4 w-4" />
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-start gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/functions/${func.id}/edit`);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteId(func.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить функцию?</AlertDialogTitle>
            <AlertDialogDescription>
              Это действие нельзя отменить. Функция будет удалена навсегда.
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
