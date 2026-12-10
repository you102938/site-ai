const ENDPOINT = "https://script.google.com/macros/s/AKfycbyRKFoKmPg44DvZkU6lm7ugDz0vOitehPOY5fwZxIIC7dfctgBgYSL00dk38dabLO-g/exec";
const form = document.querySelector("main form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const emailError = document.getElementById("email-error");
const subjectInput = document.getElementById("subject");
const messageInput = document.getElementById("message");
const messageError = document.getElementById("message-error");
const consentInput = document.getElementById("consent");
const websiteInput = document.getElementById("website");
const submitButton = form.querySelector('button[type="submit"]');
const confirmation = document.getElementById("confirmation");
const allowedSubjects = [
  "観光・旅行について",
  "掲載情報について",
  "ご意見・ご要望",
  "その他"
];
let isSubmitting = false;

function showFieldError(field, errorElement, message, invalidFields) {
  errorElement.textContent = message;

  if (message) {
    field.setAttribute("aria-invalid", "true");
    if (invalidFields) {
      invalidFields.push(field);
    }
  } else {
    field.removeAttribute("aria-invalid");
  }
}

function getNameError() {
  const name = nameInput.value.trim();
  if (!name) {
    return "お名前を入力してください。";
  }
  if (name.length > 100) {
    return "お名前は100文字以内で入力してください。";
  }
  return "";
}

function getEmailError() {
  const email = emailInput.value.trim();
  if (!email) {
    return "メールアドレスを入力してください。";
  }
  if (email.length > 254 || emailInput.validity.typeMismatch) {
    return "メールアドレスの形で入力してください（例：name@example.com）";
  }
  return "";
}

function getMessageError() {
  const length = messageInput.value.length;
  if (length === 0) {
    return "お問い合わせ内容を入力してください。";
  }
  if (length < 10) {
    return `10文字以上入力してください。（現在${length}文字）`;
  }
  if (length > 500) {
    return "お問い合わせ内容は500文字以内で入力してください。";
  }
  return "";
}

function clearConfirmation() {
  confirmation.hidden = true;
  confirmation.textContent = "";
  confirmation.classList.remove("success", "error");
}

function showConfirmation(message, type) {
  confirmation.textContent = message;
  confirmation.className = type;
  confirmation.hidden = false;
}

function updateNameError() {
  showFieldError(nameInput, document.getElementById("name-error"), getNameError());
}

function updateEmailError() {
  showFieldError(emailInput, emailError, getEmailError());
}

function updateSubjectError() {
  const message = allowedSubjects.includes(subjectInput.value)
    ? ""
    : "ご用件を選択してください。";
  showFieldError(subjectInput, document.getElementById("subject-error"), message);
}

function updateMessageError() {
  showFieldError(messageInput, messageError, getMessageError());
}

function updateConsentError() {
  showFieldError(
    consentInput,
    document.getElementById("consent-error"),
    consentInput.checked ? "" : "送信前に個人情報の取り扱いへの同意が必要です。"
  );
}

nameInput.addEventListener("input", () => {
  clearConfirmation();
  updateNameError();
});
emailInput.addEventListener("input", () => {
  clearConfirmation();
  updateEmailError();
});
subjectInput.addEventListener("change", () => {
  clearConfirmation();
  updateSubjectError();
});
messageInput.addEventListener("input", () => {
  clearConfirmation();
  updateMessageError();
});
consentInput.addEventListener("change", () => {
  clearConfirmation();
  updateConsentError();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isSubmitting) {
    return;
  }

  const invalidFields = [];
  showFieldError(nameInput, document.getElementById("name-error"), getNameError(), invalidFields);
  showFieldError(emailInput, emailError, getEmailError(), invalidFields);
  showFieldError(
    subjectInput,
    document.getElementById("subject-error"),
    allowedSubjects.includes(subjectInput.value) ? "" : "ご用件を選択してください。",
    invalidFields
  );
  showFieldError(messageInput, messageError, getMessageError(), invalidFields);
  showFieldError(
    consentInput,
    document.getElementById("consent-error"),
    consentInput.checked ? "" : "送信前に個人情報の取り扱いへの同意が必要です。",
    invalidFields
  );
  clearConfirmation();

  if (invalidFields.length > 0) {
    invalidFields[0].focus();
    return;
  }

  if (websiteInput.value.trim()) {
    showConfirmation("送信できませんでした。画面を再読み込みして、もう一度お試しください。", "error");
    return;
  }

  const data = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    kind: subjectInput.value,
    message: messageInput.value.trim(),
    agree: consentInput.checked,
    website: websiteInput.value
  };

  const originalButtonText = submitButton.textContent;
  isSubmitting = true;
  submitButton.disabled = true;
  submitButton.textContent = "送信しています…";

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(data),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error("HTTP_ERROR");
    }

    const result = await response.json();
    if (!result.ok) {
      throw new Error(result.error || "送信エラー");
    }

    form.reset();
    form.querySelectorAll("[aria-invalid]").forEach((field) => {
      field.removeAttribute("aria-invalid");
    });
    form.querySelectorAll(".field-error").forEach((error) => {
      error.textContent = "";
    });
    showConfirmation("送信しました。お問い合わせありがとうございます。", "success");

    submitButton.textContent = "送信済み";
    window.setTimeout(() => {
      isSubmitting = false;
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }, 5000);
  } catch (error) {
    if (error && error.name === "AbortError") {
      showConfirmation("通信がタイムアウトしました。時間をおいて、もう一度お試しください。", "error");
    } else {
      showConfirmation("送信に失敗しました。通信環境を確認して、もう一度お試しください。", "error");
    }
    isSubmitting = false;
    submitButton.disabled = false;
    submitButton.textContent = originalButtonText;
  } finally {
    window.clearTimeout(timeoutId);
  }
});
