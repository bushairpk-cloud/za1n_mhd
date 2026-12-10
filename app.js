const fields = {
  name: document.getElementById("studentName"),
  dob: document.getElementById("dob"),
  blood: document.getElementById("bloodGroup"),
  grade: document.getElementById("grade"),
  institution: document.getElementById("institution"),
  symbol: document.getElementById("symbol")
};

const preview = {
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

Object.values(fields).forEach(field => {
  if (field !== fields.symbol) {
    field.addEventListener("input", updatePreview);
    field.addEventListener("change", updatePreview);
  }
});

fields.symbol.addEventListener("change", () => {
  const file = fields.symbol.files && fields.symbol.files[0];
  if (!file) {
    preview.logo.replaceChildren(Object.assign(document.createElement("span"), { textContent: "LOGO" }));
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

document.getElementById("resetBtn").addEventListener("click", () => {
  document.getElementById("idForm").reset();
  preview.logo.replaceChildren(Object.assign(document.createElement("span"), { textContent: "LOGO" }));
  updatePreview();
});

updatePreview();
