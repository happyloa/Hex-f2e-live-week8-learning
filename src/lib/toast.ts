let timer: ReturnType<typeof setTimeout>;

interface Action {
  label: string;
  run: () => void;
}

const hide = () => delete document.getElementById("toast")?.dataset.show;

/** 畫面下方的提示。可以附一個動作，例如「復原」，這時會停留久一點。 */
export function showToast(message: string, action?: Action) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  const text = document.createElement("span");
  text.textContent = message;
  toast.replaceChildren(text);
  if (action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "toast-action";
    button.textContent = action.label;
    button.addEventListener("click", () => {
      hide();
      action.run();
    });
    toast.append(button);
  }
  const button = toast.querySelector("button");
  toast.dataset.show = "";
  const wait = () => {
    clearTimeout(timer);
    timer = setTimeout(hide, action ? 6000 : 2600);
  };
  // 滑鼠停在上面或用鍵盤移到按鈕時先不收起來。
  toast.onpointerenter = () => clearTimeout(timer);
  toast.onpointerleave = wait;
  button?.addEventListener("focus", () => clearTimeout(timer));
  button?.addEventListener("blur", wait);
  wait();
}

const FLASH = "learning-flash";

/** 換頁後才顯示的提示，例如登入成功。 */
export function flash(message: string) {
  try {
    sessionStorage.setItem(FLASH, message);
  } catch {
    // 存不進去就不顯示，不影響操作。
  }
}

export function showFlash() {
  try {
    const message = sessionStorage.getItem(FLASH);
    if (!message) return;
    sessionStorage.removeItem(FLASH);
    showToast(message);
  } catch {
    // 讀不到 sessionStorage 時略過。
  }
}
