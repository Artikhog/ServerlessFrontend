import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { functionsApi } from '@/lib/mockApi';
import type { FunctionLanguage } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { CodeEditor } from '@/components/CodeEditor';
import { Loader2, Save, Play, X, Upload, FileCode, Coffee, Globe } from 'lucide-react';
import { toast } from 'sonner';

const functionSchema = z.object({
  name: z.string().min(1, 'Название обязательно'),
  description: z.string(),
  language: z.enum(['java', 'python', 'go']),
  code: z.string(),
  memory: z.number().min(128).max(10240),
  storage: z.number().min(0.5).max(10),
  timeout: z.number().min(1).max(900),
});

type FunctionFormData = z.infer<typeof functionSchema>;

const defaultCode: Record<FunctionLanguage, string> = {
  java: `import java.util.Map;
import java.util.HashMap;

public class Handler {
    public Map<String, Object> handle(Map<String, Object> event) {
        Map<String, Object> response = new HashMap<>();
        response.put("statusCode", 200);
        response.put("body", "Hello from Java!");
        return response;
    }
}`,
  python: `def lambda_handler(event, context):
    """
    Handler function
    """
    return {
        'statusCode': 200,
        'body': 'Hello from Python!'
    }`,
  go: `package main

import (
	"context"
	"github.com/aws/aws-lambda-go/lambda"
)

type Event struct {
	Message string \`json:"message"\`
}

type Response struct {
	Status string \`json:"status"\`
	Body   string \`json:"body"\`
}

func HandleRequest(ctx context.Context, event Event) (Response, error) {
	return Response{
		Status: "success",
		Body:   "Hello from Go!",
	}, nil
}

func main() {
	lambda.Start(HandleRequest)
}`,
};

export function FunctionForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEditing = !!id;
  const [testInput, setTestInput] = useState('{}');
  const [testResult, setTestResult] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('editor');

  const { data: existingFunction, isLoading: isLoadingFunction } = useQuery({
    queryKey: ['function', id],
    queryFn: () => functionsApi.getById(id!),
    enabled: isEditing,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<FunctionFormData>({
    resolver: zodResolver(functionSchema),
    defaultValues: {
      name: '',
      description: '',
      language: 'python',
      code: defaultCode.python,
      memory: 512,
      storage: 1,
      timeout: 30,
    },
  });

  const language = watch('language');
  const memory = watch('memory');
  const storage = watch('storage');
  const timeout = watch('timeout');

  useEffect(() => {
    if (existingFunction) {
      reset({
        name: existingFunction.name,
        description: existingFunction.description,
        language: existingFunction.language,
        code: existingFunction.code,
        memory: existingFunction.memory,
        storage: existingFunction.storage,
        timeout: existingFunction.timeout,
      });
    }
  }, [existingFunction, reset]);

  // Update code when language changes and code is default
  useEffect(() => {
    if (!isEditing) {
      setValue('code', defaultCode[language]);
    }
  }, [language, isEditing, setValue]);

  const createMutation = useMutation({
    mutationFn: functionsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['functions'] });
      toast.success('Функция создана');
      navigate('/functions');
    },
    onError: () => {
      toast.error('Ошибка создания функции');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: FunctionFormData) => functionsApi.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['functions'] });
      toast.success('Функция обновлена');
      navigate('/functions');
    },
    onError: () => {
      toast.error('Ошибка обновления функции');
    },
  });

  const executeMutation = useMutation({
    mutationFn: (funcId: string) => functionsApi.execute(funcId, JSON.parse(testInput)),
    onSuccess: (result) => {
      setTestResult(JSON.stringify(result, null, 2));
      toast.success('Функция выполнена');
    },
    onError: () => {
      toast.error('Ошибка выполнения функции');
    },
  });

  const onSubmit = (data: FunctionFormData) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleSaveAndRun = async () => {
    const data = watch();
    if (isEditing) {
      await updateMutation.mutateAsync(data);
      executeMutation.mutate(id!);
    } else {
      const newFunc = await createMutation.mutateAsync(data);
      if (newFunc) {
        executeMutation.mutate(newFunc.id);
      }
    }
  };

  const vCPU = (memory / 1792).toFixed(2);

  if (isEditing && isLoadingFunction) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isEditing ? 'Редактирование функции' : 'Создание функции'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isEditing ? 'Измените параметры функции' : 'Создайте новую serverless-функцию'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/functions')}>
            <X className="h-4 w-4 mr-2" />
            Отмена
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {createMutation.isPending || updateMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Сохранить
          </Button>
          <Button
            variant="secondary"
            onClick={handleSaveAndRun}
            disabled={createMutation.isPending || updateMutation.isPending || executeMutation.isPending}
          >
            {executeMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Play className="h-4 w-4 mr-2" />
            )}
            Сохранить и выполнить
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic info */}
          <Card>
            <CardHeader>
              <CardTitle>Основная информация</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Название функции *</Label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="my-function"
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Описание</Label>
                <Textarea
                  id="description"
                  {...register('description')}
                  placeholder="Описание функции..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Runtime */}
          <Card>
            <CardHeader>
              <CardTitle>Среда выполнения</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={language}
                onValueChange={(value) => setValue('language', value as FunctionLanguage)}
                className="grid grid-cols-3 gap-4"
              >
                <div>
                  <RadioGroupItem value="java" id="java" className="peer sr-only" />
                  <Label
                    htmlFor="java"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <Coffee className="mb-3 h-6 w-6 text-orange-600" />
                    <span className="text-sm font-medium">Java 21</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="python" id="python" className="peer sr-only" />
                  <Label
                    htmlFor="python"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <FileCode className="mb-3 h-6 w-6 text-blue-600" />
                    <span className="text-sm font-medium">Python 3.14</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="go" id="go" className="peer sr-only" />
                  <Label
                    htmlFor="go"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <Globe className="mb-3 h-6 w-6 text-cyan-600" />
                    <span className="text-sm font-medium">Go 1.26</span>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Code editor */}
          <Card>
            <CardHeader>
              <CardTitle>Исходный код</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-4">
                  <TabsTrigger value="editor">Редактор кода</TabsTrigger>
                  <TabsTrigger value="upload">Загрузить файл</TabsTrigger>
                </TabsList>
                <TabsContent value="editor">
                  <CodeEditor
                    value={watch('code')}
                    onChange={(value) => setValue('code', value || '')}
                    language={language}
                    height="400px"
                  />
                </TabsContent>
                <TabsContent value="upload">
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-12 text-center hover:bg-accent/50 transition-colors cursor-pointer">
                    <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-sm font-medium">
                      Перетащите файл сюда или нажмите для выбора
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Поддерживаются файлы .java, .py, .go
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Resources */}
          <Card>
            <CardHeader>
              <CardTitle>Ресурсы</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Memory */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Память (MB)</Label>
                  <span className="text-sm font-medium">{memory} MB</span>
                </div>
                <Slider
                  value={[memory]}
                  onValueChange={([value]) => setValue('memory', value)}
                  min={128}
                  max={10240}
                  step={64}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>128 MB</span>
                  <span>10240 MB</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Расчетное количество vCPU: <span className="font-medium text-foreground">{vCPU}</span>
                  <span className="text-xs ml-1">(1 vCPU на 1792 MB)</span>
                </p>
              </div>

              <Separator />

              {/* Storage */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Временное хранилище (GB)</Label>
                  <span className="text-sm font-medium">{storage.toFixed(2)} GB</span>
                </div>
                <Slider
                  value={[storage]}
                  onValueChange={([value]) => setValue('storage', value)}
                  min={0.5}
                  max={10}
                  step={0.01}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0.5 GB</span>
                  <span>10 GB</span>
                </div>
              </div>

              <Separator />

              {/* Timeout */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Таймаут (секунды)</Label>
                  <span className="text-sm font-medium">{timeout} сек</span>
                </div>
                <Slider
                  value={[timeout]}
                  onValueChange={([value]) => setValue('timeout', value)}
                  min={1}
                  max={900}
                  step={1}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>1 сек</span>
                  <span>15 мин (900 сек)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Testing */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Тестирование</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Входные параметры (JSON)</Label>
                <CodeEditor
                  value={testInput}
                  onChange={setTestInput}
                  language="json"
                  height="150px"
                />
              </div>
              <Button
                className="w-full"
                onClick={() => isEditing && executeMutation.mutate(id!)}
                disabled={!isEditing || executeMutation.isPending}
              >
                {executeMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Play className="h-4 w-4 mr-2" />
                )}
                Выполнить
              </Button>

              {testResult && (
                <div className="space-y-2">
                  <Label>Результат</Label>
                  <div className="bg-black text-green-400 font-mono text-sm p-4 rounded-lg overflow-auto max-h-64">
                    <pre>{testResult}</pre>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
