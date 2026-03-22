import { toast } from "sonner";

export async function copyToClipboard(text: string) {
    try {
        await navigator.clipboard.writeText(text);
        toast.success('Текст скопирован');
    } catch (err) {
        toast.error('Ошибка копирования: ' + err);
    }
}