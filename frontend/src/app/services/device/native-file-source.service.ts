import { Injectable } from '@angular/core';
import { Capacitor, registerPlugin } from '@capacitor/core';

interface CameraPhotoResult {
  webPath?: string;
  format?: string;
}

interface CameraPlugin {
  getPhoto(options: {
    quality?: number;
    allowEditing?: boolean;
    resultType: 'uri';
    source: 'prompt' | 'camera' | 'photos';
  }): Promise<CameraPhotoResult>;
}

interface PickedFileResult {
  name?: string;
  mimeType?: string;
  path?: string;
  blob?: Blob;
  data?: string;
}

interface FilePickerPlugin {
  pickFiles(options: {
    types?: string[];
    limit?: number;
    multiple?: boolean;
    readData?: boolean;
  }): Promise<{ files: PickedFileResult[] }>;
}

export interface SelectedUploadFile {
  file: File;
  previewUrl?: string;
  source: 'capacitor' | 'web';
}

const Camera = registerPlugin<CameraPlugin>('Camera');
const FilePicker = registerPlugin<FilePickerPlugin>('FilePicker');

@Injectable({
  providedIn: 'root',
})
export class NativeFileSourceService {
  async pickPhoto(): Promise<SelectedUploadFile | null> {
    if (Capacitor.isNativePlatform()) {
      try {
        const photo = await Camera.getPhoto({
          quality: 90,
          allowEditing: false,
          resultType: 'uri',
          source: 'prompt',
        });

        if (!photo.webPath) {
          return null;
        }

        const format = (photo.format || 'jpeg').toLowerCase();
        const mimeType = this.getPhotoMimeType(format);
        const file = await this.fileFromUrl(photo.webPath, `profile-photo.${format}`, mimeType);

        return {
          file,
          previewUrl: photo.webPath,
          source: 'capacitor',
        };
      } catch (error) {
        if (this.isCancellationError(error)) {
          return null;
        }
      }
    }

    return this.pickWithInput({
      accept: 'image/jpeg,image/png,image/gif,image/webp',
      capture: 'environment',
    });
  }

  async pickCvDocument(): Promise<SelectedUploadFile | null> {
    if (Capacitor.isNativePlatform()) {
      try {
        const result = await FilePicker.pickFiles({
          limit: 1,
          multiple: false,
          readData: false,
          types: [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            '.pdf',
            '.doc',
            '.docx',
          ],
        });

        const pickedFile = result.files?.[0];
        if (!pickedFile) {
          return null;
        }

        const file = await this.toFile(pickedFile, 'resume');
        return {
          file,
          source: 'capacitor',
        };
      } catch (error) {
        if (this.isCancellationError(error)) {
          return null;
        }
      }
    }

    return this.pickWithInput({
      accept: '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
  }

  private async toFile(pickedFile: PickedFileResult, fallbackName: string): Promise<File> {
    if (pickedFile.blob instanceof Blob) {
      return new File([pickedFile.blob], pickedFile.name || fallbackName, {
        type: pickedFile.mimeType || pickedFile.blob.type || 'application/octet-stream',
      });
    }

    if (pickedFile.path) {
      const fileUrl = pickedFile.path.startsWith('http')
        ? pickedFile.path
        : Capacitor.convertFileSrc(pickedFile.path);
      return this.fileFromUrl(fileUrl, pickedFile.name || fallbackName, pickedFile.mimeType);
    }

    if (pickedFile.data) {
      const blob = this.base64ToBlob(pickedFile.data, pickedFile.mimeType || 'application/octet-stream');
      return new File([blob], pickedFile.name || fallbackName, {
        type: pickedFile.mimeType || blob.type,
      });
    }

    throw new Error('Unable to read selected file');
  }

  private async fileFromUrl(url: string, fileName: string, mimeType?: string): Promise<File> {
    const response = await fetch(url);
    const blob = await response.blob();
    return new File([blob], fileName, {
      type: mimeType || blob.type || 'application/octet-stream',
    });
  }

  private pickWithInput(options: { accept: string; capture?: 'environment' | 'user' }): Promise<SelectedUploadFile | null> {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = options.accept;
      input.style.display = 'none';

      if (options.capture) {
        input.setAttribute('capture', options.capture);
      }

      input.onchange = () => {
        const file = input.files?.[0] || null;
        input.remove();

        if (!file) {
          resolve(null);
          return;
        }

        resolve({
          file,
          source: 'web',
        });
      };

      document.body.appendChild(input);
      input.click();
    });
  }

  private base64ToBlob(data: string, mimeType: string): Blob {
    const base64 = data.includes(',') ? data.split(',')[1] : data;
    const bytes = atob(base64);
    const buffer = new Uint8Array(bytes.length);

    for (let index = 0; index < bytes.length; index += 1) {
      buffer[index] = bytes.charCodeAt(index);
    }

    return new Blob([buffer], { type: mimeType });
  }

  private getPhotoMimeType(format: string): string {
    const types: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      heic: 'image/heic',
      heif: 'image/heif',
    };

    return types[format] || 'image/jpeg';
  }

  private isCancellationError(error: unknown): boolean {
    const message = error instanceof Error ? error.message : String(error || '');
    const normalized = message.toLowerCase();
    return normalized.includes('cancel');
  }
}
