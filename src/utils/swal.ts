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

  // API Response'a göre alert göster
  showApiResponse: (
    response: {
      success?: boolean;
      status?: boolean;
      title?: string | null;
      message?: string | null;
      type?: string | null;
    },
    defaultTitle?: string,
    defaultMessage?: string
  ) => {
    const isSuccess = response.success ?? response.status ?? false;
    const title = response.title || defaultTitle || (isSuccess ? 'Başarılı' : 'Hata');
    const message = response.message || defaultMessage || (isSuccess ? 'İşlem başarıyla tamamlandı' : 'Bir hata oluştu');
    const type = response.type as 'success' | 'error' | 'warning' | 'info' | null | undefined;

    // Status'a göre type belirle
    let alertType: 'success' | 'error' | 'warning' | 'info' = isSuccess ? 'success' : 'error';
    
    // Eğer type belirtilmişse ve geçerli bir type ise onu kullan
    if (type && ['success', 'error', 'warning', 'info'].includes(type)) {
      alertType = type as 'success' | 'error' | 'warning' | 'info';
    }

    // Type'a göre doğru alert fonksiyonunu çağır
    switch (alertType) {
      case 'success':
        return swal.success(title, message);
      case 'error':
        return swal.error(title, message);
      case 'warning':
        return swal.warning(title, message);
      case 'info':
        return swal.info(title, message);
      default:
        return swal.success(title, message);
    }
  },
};

export default swal;

