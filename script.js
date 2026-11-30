const form = document.querySelector("#contact-form");
const messageField = document.querySelector("#message");
const messageCounter = document.querySelector("#message-counter");
const submitButton = document.querySelector("#submit-button");
const buttonText = submitButton.querySelector(".button-text");
const buttonLoader = submitButton.querySelector(".button-loader");
const statusBox = document.querySelector("#form-status");
const cooldownSeconds = 30;
let cooldownInterval = null;

function showStatus(message, type) {
  statusBox.textContent = message;
  statusBox.className = `form-status is-visible is-${type}`;
}

function setLoading(isLoading) {
  submitButton.disabled = isLoading;
  buttonText.hidden = isLoading;
  buttonLoader.hidden = !isLoading;
  if (isLoading) {
    submitButton.disabled = true;
  }
}

function startCooldown() {
  let secondsLeft = cooldownSeconds;
  submitButton.disabled = true;
  buttonText.hidden = false;
  buttonLoader.hidden = true;
  buttonText.textContent = `Повторная отправка через ${secondsLeft} сек.`;

  if (cooldownInterval) clearInterval(cooldownInterval);
  cooldownInterval = setInterval(() => {
    secondsLeft -= 1;
    if (secondsLeft <= 0) {
      clearInterval(cooldownInterval);
      cooldownInterval = null;
      submitButton.disabled = false;
      buttonText.textContent = "Отправить сообщение";
      return;
    }
    buttonText.textContent = `Повторная отправка через ${secondsLeft} сек.`;
  }, 1000);
}

messageField.addEventListener("input", () => {
  messageCounter.textContent = `${messageField.value.length} / 1500`;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusBox.className = "form-status";
  statusBox.textContent = "";

  if (!form.checkValidity()) {
    form.reportValidity();
    showStatus("Проверьте обязательные поля и формат введённых данных.", "error");
    return;
  }

  const formData = new FormData(form);
  
  // ДОБАВЛЕН .trim() ко всем текстовым полям, чтобы убрать невидимые пробелы
  const payload = {
    name: formData.get("name")?.trim(),
    email: formData.get("email")?.trim(),
    phone: formData.get("phone")?.trim() || "",
    topic: formData.get("topic"),
    groupNumber: formData.get("groupNumber")?.trim(),
    message: formData.get("message")?.trim(),
    website: formData.get("website")?.trim() || "",
    consent: formData.get("consent") === "on"
  };

  setLoading(true);

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.error || "Сервис временно недоступен.");
    }

    form.reset();
    // После сброса формы возвращаем заранее указанную группу.
    form.elements.groupNumber.value = "4-МД-5";
    messageCounter.textContent = "0 / 1500";
    showStatus(result.message || "Сообщение успешно отправлено.", "success");
    startCooldown();
  } catch (error) {
    showStatus(error.message || "Не удалось отправить сообщение.", "error");
  } finally {
    if (!cooldownInterval) setLoading(false);
  }
});
