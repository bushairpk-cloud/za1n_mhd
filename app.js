const fields = {
  name: document.getElementById("studentName"),
  dob: document.getElementById("dob"),
  blood: document.getElementById("bloodGroup"),
  grade: document.getElementById("grade"),
  institution: document.getElementById("institution"),
  symbol: document.getElementById("symbol"),
  cardColor: document.getElementById("cardColor"),
  accentColor: document.getElementById("accentColor"),
  textColor: document.getElementById("textColor")
};

const preview = {
  card: document.getElementById("idCard"),
  name: document.getElementById("previewName"),
  dob: document.getElementById("previewDob"),
  blood: document.getElementById("previewBlood"),
  grade: document.getElementById("previewGrade"),
  institution: document.getElementById("previewInstitution"),
  logo: document.getElementById("logoBox")
};

function showValue(element, value, fallback) {
  element.textContent = value.trim() || fallback;
}

function updatePreview() {
  showValue(preview.name, fields.name.value, "YOUR NAME");
  showValue(preview.institution, fields.institution.value.toUpperCase(), "INSTITUTION NAME");
  showValue(preview.blood, fields.blood.value, "—");
  showValue(preview.grade, fields.grade.value, "—");
  if (fields.dob.value) {
    const [year, month, day] = fields.dob.value.split("-");
    preview.dob.textContent = `${day}/${month}/${year}`;
  } else {
    preview.dob.textContent = "—";
  }
}

function updateCardColors() {
  preview.card.style.setProperty("--card-bg", fields.cardColor.value);
  preview.card.style.setProperty("--card-accent", fields.accentColor.value);
  preview.card.style.setProperty("--card-text", fields.textColor.value);
}

Object.values(fields).forEach(field => {
  if (field.type !== "file" && field.type !== "color") {
    field.addEventListener("input", updatePreview);
    field.addEventListener("change", updatePreview);
  }
});
[fields.cardColor, fields.accentColor, fields.textColor].forEach(input => {
  input.addEventListener("input", updateCardColors);
});

fields.symbol.addEventListener("change", () => {
  const file = fields.symbol.files && fields.symbol.files[0];
  if (!file) {
    const placeholder = document.createElement("span");
    placeholder.textContent = "LOGO";
    preview.logo.replaceChildren(placeholder);
    return;
  }
  if (!file.type.startsWith("image/")) {
    alert("Please choose an image file for the institution symbol.");
    fields.symbol.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = document.createElement("img");
    img.src = reader.result;
    img.alt = "Institution symbol";
    preview.logo.replaceChildren(img);
  };
  reader.readAsDataURL(file);
});

document.getElementById("printBtn").addEventListener("click", () => window.print());

document.getElementById("resetColors").addEventListener("click", () => {
  fields.cardColor.value = "#14213d";
  fields.accentColor.value = "#00eaff";
  fields.textColor.value = "#f4fbff";
  updateCardColors();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  document.getElementById("idForm").reset();
  const placeholder = document.createElement("span");
  placeholder.textContent = "LOGO";
  preview.logo.replaceChildren(placeholder);
  updatePreview();
  updateCardColors();
});

updatePreview();
updateCardColors();
