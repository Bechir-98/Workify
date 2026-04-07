import { environment } from '../../environments/environment';

const uploadsBaseUrl = environment.apiUrl.replace(/\/api$/, '');

export function resolveAssetUrl(path?: string | null): string {
  if (!path) {
    return '';
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  if (path.startsWith('/')) {
    return `${uploadsBaseUrl}${path}`;
  }

  return `${uploadsBaseUrl}/${path}`;
}

export function buildAvatarUrl(seed?: string): string {
  if (!seed) {
    return '';
  }

  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
}
