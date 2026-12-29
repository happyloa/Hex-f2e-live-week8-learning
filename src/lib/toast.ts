let timer: ReturnType<typeof setTimeout>;

export function showToast(message: string) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.dataset.show = "";
  clearTimeout(timer);
  timer = setTimeout(() => delete toast.dataset.show, 2600);
}
