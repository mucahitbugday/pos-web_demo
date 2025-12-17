import Swal from 'sweetalert2';

// Dark theme için özel stil
const swalTheme = {
  background: 'var(--card-bg)',
  color: 'var(--text-primary)',
  confirmButtonColor: 'var(--primary)',
  cancelButtonColor: 'var(--danger)',
};

// SweetAlert2 wrapper fonksiyonları
export const swal = {
  // Başarı mesajı
  success: (title: string, message?: string) => {
    return Swal.fire({
      ...swalTheme,
      icon: 'success',
      title,
      text: message,
      confirmButtonText: 'Tamam',
      confirmButtonColor: 'var(--success)',
    });
  },

  // Hata mesajı
  error: (title: string, message?: string) => {
    return Swal.fire({
      ...swalTheme,
      icon: 'error',
      title,
      text: message,
      confirmButtonText: 'Tamam',
      confirmButtonColor: 'var(--danger)',
    });
  },

  // Uyarı mesajı
  warning: (title: string, message?: string) => {
    return Swal.fire({
      ...swalTheme,
      icon: 'warning',
      title,
      text: message,
      confirmButtonText: 'Tamam',
      confirmButtonColor: 'var(--warning)',
    });
  },

  // Bilgi mesajı
  info: (title: string, message?: string) => {
    return Swal.fire({
      ...swalTheme,
      icon: 'info',
      title,
      text: message,
      confirmButtonText: 'Tamam',
      confirmButtonColor: 'var(--info)',
    });
  },

  // Onay dialogu
  confirm: (title: string, message?: string, confirmText = 'Evet', cancelText = 'Hayır') => {
    return Swal.fire({
      ...swalTheme,
      icon: 'question',
      title,
      text: message,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      confirmButtonColor: 'var(--primary)',
      cancelButtonColor: 'var(--danger)',
      reverseButtons: true,
    });
  },

  // Silme onayı
  deleteConfirm: (title: string, message?: string) => {
    return Swal.fire({
      ...swalTheme,
      icon: 'warning',
      title,
      text: message || 'Bu işlem geri alınamaz!',
      showCancelButton: true,
      confirmButtonText: 'Sil',
      cancelButtonText: 'İptal',
      confirmButtonColor: 'var(--danger)',
      cancelButtonColor: 'var(--text-secondary)',
      reverseButtons: true,
    });
  },

  // Loading
  loading: (title = 'Yükleniyor...') => {
    return Swal.fire({
      ...swalTheme,
      title,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });
  },

  // Toast (küçük bildirim)
  toast: (message: string, icon: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    return Swal.fire({
      ...swalTheme,
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      icon,
      title: message,
    });
  },
};

export default swal;

