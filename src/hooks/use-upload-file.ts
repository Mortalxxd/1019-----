import * as React from 'react';
import { toast } from 'sonner';

export type UploadedFile<T = unknown> = {
  key: string;
  appUrl: string;
  name: string;
  size: number;
  type: string;
  url: string;
  serverData?: T;
};

interface UseUploadFileProps {
  onUploadComplete?: (file: UploadedFile) => void;
  onUploadError?: (error: unknown) => void;
}

export function useUploadFile({
  onUploadComplete,
  onUploadError,
}: UseUploadFileProps = {}) {
  const [uploadedFile, setUploadedFile] = React.useState<UploadedFile>();
  const [uploadingFile, setUploadingFile] = React.useState<File>();
  const [progress, setProgress] = React.useState<number>(0);
  const [isUploading, setIsUploading] = React.useState(false);

  async function uploadFile(file: File) {
    setIsUploading(true);
    setUploadingFile(file);

    try {
      const localFile: UploadedFile = {
        appUrl: URL.createObjectURL(file),
        key: `local-${file.name}-${file.size}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file),
      };

      let value = 0;

      while (value < 100) {
        await new Promise((resolve) => setTimeout(resolve, 50));
        value += 4;
        setProgress(Math.min(value, 100));
      }

      setUploadedFile(localFile);
      onUploadComplete?.(localFile);

      return localFile;
    } catch (error) {
      toast.error(getErrorMessage(error));
      onUploadError?.(error);

      return undefined;
    } finally {
      setProgress(0);
      setIsUploading(false);
      setUploadingFile(undefined);
    }
  }

  return {
    isUploading,
    progress,
    uploadedFile,
    uploadFile,
    uploadingFile,
  };
}

export function getErrorMessage(err: unknown) {
  const unknownError = '上传失败，请稍后重试。';

  if (err instanceof Error) return err.message || unknownError;

  return unknownError;
}
