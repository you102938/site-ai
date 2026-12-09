const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyRKFoKmPg44DvZkU6lm7ugDz0vOitehPOY5fwZxIIC7dfctgBgYSL00dk38dabLO-g/exec';
const form = document.querySelector("main form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const emailError = document.getElementById("email-error");
const subjectInput = document.getElementById("subject");
const messageInput = document.getElementById("message");
const messageError = document.getElementById("message-error");
const consentInput = document.getElementById("consent");
const websiteInput = form.querySelector('input[name="website"]');
const submitButton = form.querySelector('button[type="submit"]');
const confirmation = document.getElementById("confirmation");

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

function getEmailError() {
  const email = emailInput.value.trim();

  if (!email) {
    return "メールアドレスを入力してください。";
  }
  if (emailInput.validity.typeMismatch) {
    return "メールアドレスの形で、入力してください（例：name@example.com）";
  }
  return "";
}

function updateEmailError() {
  showFieldError(emailInput, emailError, getEmailError());
}

emailInput.addEventListener("input", updateEmailError);

function getMessageError() {
  const length = messageInput.value.length;

  if (length === 0) {
    return "お問い合わせの内容を入力してください。";
  }
  if (length < 10) {
    return `10文字以上入力してください。（現在${length}文字）`;
  }
  if (length > 500) {
    return "お問い合わせの内容は500文字以内で入力してください。";
  }
  return "";
}

function updateMessageError() {
  showFieldError(messageInput, messageError, getMessageError());
}

messageInput.addEventListener("input", updateMessageError);

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const invalidFields = [];
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const message = messageInput.value;
  const allowedSubjects = [
    "観光・旅行について",
    "掲載情報について",
    "ご意見・ご要望",
    "その他"
  ];
  const subjectIsValid = allowedSubjects.includes(subjectInput.value);

  showFieldError(
    nameInput,
    document.getElementById("name-error"),
    name ? "" : "お名前を入力してください。",
    invalidFields
  );
  showFieldError(
    emailInput,
    emailError,
    getEmailError(),
    invalidFields
  );
  showFieldError(
    subjectInput,
    document.getElementById("subject-error"),
    subjectIsValid ? "" : "ご用件を選択してください。",
    invalidFields
  );
  showFieldError(
    messageInput,
    messageError,
    getMessageError(),
    invalidFields
  );
  showFieldError(
    consentInput,
    document.getElementById("consent-error"),
    consentInput.checked ? "" : "送信前に個人情報の取り扱いへの同意が必要です。",
    invalidFields
  );

  confirmation.hidden = true;
  while (confirmation.firstChild) {
    confirmation.removeChild(confirmation.firstChild);
  }

  if (invalidFields.length > 0) {
    invalidFields[0].focus();
    return;
  }

  const data = {
    name,
    email,
    kind: subjectInput.value,
    message,
    agree: consentInput.checked,
    website: websiteInput.value
  };
  const originalButtonText = submitButton.textContent;
  submitButton.disabled = true;
  submitButton.textContent = "送信しています…";

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    confirmation.textContent = result.ok
      ? "送信しました"
      : result.error;
    confirmation.hidden = false;
  } catch {
    confirmation.textContent = "通信に失敗しました。時間をおいて、もう一度お試しください。";
    confirmation.hidden = false;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = originalButtonText;
  }
});
